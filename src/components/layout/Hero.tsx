"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";

// ∞ lemniscate (Lissajous figure-8)
// x = cx + rx·sin(t)
// y = cy + ry/2·sin(2t)
function lemPos(t: number, cx: number, cy: number, rx: number, ry: number) {
  return {
    x: cx + rx * Math.sin(t),
    y: cy + (ry / 2) * Math.sin(2 * t),
  };
}

type Phase = 0 | 1 | 2 | 3 | 4;

interface HeroProps {
  tagline?: string;
  subtext?: string;
}

export function Hero({
  tagline = "テクノロジーで、人間らしさを守る。",
  subtext = "家族の縁を、暮らしの記憶を、大切な人との物語を。\nENISHI-LABは、人が人らしくある時間を取り戻すためのプロダクトを作ります。",
}: HeroProps) {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const tlRef        = useRef<gsap.core.Timeline | null>(null);
  const rafRef       = useRef<number>(0);
  const liveRef      = useRef(true);  // false = user skipped (gates setPhase callbacks)
  const rafActiveRef = useRef(true);  // false = stop draw loop (separate from liveRef)
  const [mounted, setMounted] = useState(false);
  const [phase,   setPhase]   = useState<Phase>(0);

  function skip() {
    liveRef.current    = false;
    rafActiveRef.current = false;
    cancelAnimationFrame(rafRef.current);
    tlRef.current?.kill();
    // Wipe canvas so the dark overlay disappears immediately
    const cv = canvasRef.current;
    if (cv) cv.getContext("2d")?.clearRect(0, 0, cv.width, cv.height);
    setPhase(4);
  }

  useEffect(() => {
    setMounted(true);
    // Reset on every mount (React Strict Mode double-invokes effects;
    // cleanup sets these to false, so reset before starting a new cycle)
    liveRef.current      = true;
    rafActiveRef.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase(4);
      return;
    }

    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;

    function resize() {
      const w = cv!.offsetWidth;
      const h = cv!.offsetHeight;
      cv!.width  = w * dpr;
      cv!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    // ── Animation state (mutated by GSAP) ──
    const st = {
      orbAlpha:    0,   // orb + trail opacity
      t:           0,   // parametric position on ∞ path
      conv:        0,   // 0 = on path, 1 = converged to center
      centerGlow:  0,   // logo convergence bloom
      bgAlpha:     1,   // 1 = dark, 0 = transparent (white bg shows through)
    };

    // Spatial brightness grid for ∞ glow (both orbs share the grid,
    // rendered in their own colors via separate arrays)
    const SEGS   = 260;
    const bright1 = new Float32Array(SEGS); // Blue orb trail
    const bright2 = new Float32Array(SEGS); // Teal orb trail
    let prevT = 0;

    // ── GSAP Timeline ──
    const tl = gsap.timeline({ paused: false });
    tlRef.current = tl;

    // 0 – 0.4s  orbs materialise
    tl.to(st, { orbAlpha: 1, duration: 0.4, ease: "power2.out" });

    // 0.4 – 1.4s  slow ∞ trace (≈ 2 loops total)
    tl.to(st, { t: Math.PI * 4, duration: 1.0, ease: "none" }, 0.4);

    // 1.4 – 2.4s  accelerate (≈ 7 more loops, trail fills ∞ clearly)
    tl.to(st, { t: Math.PI * 18, duration: 1.0, ease: "power2.in" }, 1.4);

    // 2.4 – 3.2s  converge to center
    tl.to(st, { t: Math.PI * 22, conv: 1, centerGlow: 1, duration: 0.8, ease: "power3.inOut" }, 2.4);

    // 3.2 – 3.6s  bg fades, canvas goes transparent
    tl.to(st, { bgAlpha: 0, duration: 0.4, ease: "power1.inOut" }, 3.2);

    // Content phases (called inside timeline so tl.kill() cancels them)
    tl.call(() => { if (liveRef.current) setPhase(1); }, [], 3.65);
    tl.call(() => { if (liveRef.current) setPhase(2); }, [], 4.05);
    tl.call(() => { if (liveRef.current) setPhase(3); }, [], 4.35);
    tl.call(() => { if (liveRef.current) setPhase(4); }, [], 4.75);
    // Stop RAF and clear canvas — do NOT touch liveRef here,
    // as setPhase(2/3/4) callbacks fire after 4.0s and check liveRef.
    tl.call(() => {
      rafActiveRef.current = false;
      cancelAnimationFrame(rafRef.current);
      const c = canvasRef.current;
      if (c) c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    }, [], 4.0);

    // ── Draw loop ──
    function draw() {
      const W  = cv!.offsetWidth;
      const H  = cv!.offsetHeight;
      if (W === 0 || H === 0) { rafRef.current = requestAnimationFrame(draw); return; }

      const cx = W / 2;
      const cy = H * 0.43;                         // slightly above centre
      const rx = Math.min(W * 0.24, 185);           // ∞ horizontal radius
      const ry = Math.min(H * 0.16, 80);            // ∞ vertical radius
      const conv = st.conv;

      // ── Orb positions ──
      const raw1 = lemPos(st.t, cx, cy, rx, ry);
      const raw2 = lemPos(st.t + Math.PI, cx, cy, rx, ry);
      // Lerp to centre during convergence
      const p1 = { x: raw1.x + (cx - raw1.x) * conv, y: raw1.y + (cy - raw1.y) * conv };
      const p2 = { x: raw2.x + (cx - raw2.x) * conv, y: raw2.y + (cy - raw2.y) * conv };

      // ── Update spatial brightness (interpolate between frames) ──
      const deltaT = st.t - prevT;
      if (conv < 0.98 && Math.abs(deltaT) > 1e-4) {
        const steps = Math.max(1, Math.ceil(Math.abs(deltaT) / (2 * Math.PI / SEGS) * 3));
        for (let s = 0; s <= steps; s++) {
          const ti = prevT + deltaT * (s / steps);
          const n1 = ((ti           % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          const n2 = ((ti + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
          const i1 = Math.floor((n1 / (2 * Math.PI)) * SEGS) % SEGS;
          const i2 = Math.floor((n2 / (2 * Math.PI)) * SEGS) % SEGS;
          bright1[i1] = Math.min(1, bright1[i1] + 0.55);
          bright2[i2] = Math.min(1, bright2[i2] + 0.55);
        }
      }
      prevT = st.t;

      // Decay (tune for how long ∞ stays lit)
      const decay = 0.88;
      for (let i = 0; i < SEGS; i++) {
        bright1[i] *= decay;
        bright2[i] *= decay;
      }

      // ── Render ──
      ctx!.clearRect(0, 0, W, H);

      // Dark background overlay
      if (st.bgAlpha > 0.002) {
        ctx!.fillStyle = `rgba(3, 5, 16, ${st.bgAlpha})`;
        ctx!.fillRect(0, 0, W, H);
      }

      const oa = st.orbAlpha;
      if (oa < 0.01) { rafRef.current = requestAnimationFrame(draw); return; }

      // Ambient palette glow
      if (st.bgAlpha > 0.02) {
        const pr = Math.min(W, H) * 0.42;
        const pg = ctx!.createRadialGradient(cx, cy, 0, cx, cy, pr);
        pg.addColorStop(0,   `rgba(25, 45, 95,  ${0.38 * oa * st.bgAlpha})`);
        pg.addColorStop(0.5, `rgba(10, 18, 48,  ${0.15 * oa * st.bgAlpha})`);
        pg.addColorStop(1,   "rgba(0,0,0,0)");
        ctx!.fillStyle = pg;
        ctx!.fillRect(0, 0, W, H);
      }

      // ── Draw ∞ glow from spatial brightness ──
      for (let i = 0; i < SEGS; i++) {
        const b1 = bright1[i] * oa * Math.min(1, st.bgAlpha + 0.05);
        const b2 = bright2[i] * oa * Math.min(1, st.bgAlpha + 0.05);
        if (b1 < 0.015 && b2 < 0.015) continue;

        const segT = (i / SEGS) * 2 * Math.PI;
        const sp   = lemPos(segT, cx, cy, rx, ry);
        // Segment position also lerps to centre during convergence
        const sx = sp.x + (cx - sp.x) * conv;
        const sy = sp.y + (cy - sp.y) * conv;

        if (b1 > 0.015) {
          // Outer glow
          ctx!.beginPath();
          ctx!.arc(sx, sy, 11 * b1, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(50, 110, 255, ${b1 * 0.11})`;
          ctx!.fill();
          // Core dot
          ctx!.beginPath();
          ctx!.arc(sx, sy, Math.max(0.8, 3.5 * b1), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(110, 165, 255, ${b1 * 0.9})`;
          ctx!.fill();
        }
        if (b2 > 0.015) {
          ctx!.beginPath();
          ctx!.arc(sx, sy, 11 * b2, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(0, 185, 165, ${b2 * 0.11})`;
          ctx!.fill();
          ctx!.beginPath();
          ctx!.arc(sx, sy, Math.max(0.8, 3.5 * b2), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(55, 220, 200, ${b2 * 0.9})`;
          ctx!.fill();
        }
      }

      // ── Convergence bloom (logo forming at centre) ──
      if (st.centerGlow > 0.01) {
        const cg  = st.centerGlow * oa;
        const cgr = 72 * cg;
        const cgg = ctx!.createRadialGradient(cx, cy, 0, cx, cy, cgr);
        cgg.addColorStop(0,   `rgba(200, 235, 255, ${cg * 0.95})`);
        cgg.addColorStop(0.2, `rgba(90,  170, 255, ${cg * 0.60})`);
        cgg.addColorStop(0.5, `rgba(0,   200, 180, ${cg * 0.30})`);
        cgg.addColorStop(1,   "rgba(0,0,0,0)");
        ctx!.fillStyle = cgg;
        ctx!.fillRect(0, 0, W, H);
      }

      // ── Moving orbs ──
      function drawOrb(p: { x: number; y: number }, r: number, g: number, b: number) {
        // Outer soft glow
        const og = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, 28);
        og.addColorStop(0,   `rgba(${r},${g},${b}, ${oa * 0.22})`);
        og.addColorStop(1,   `rgba(${r},${g},${b}, 0)`);
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, 28, 0, Math.PI * 2);
        ctx!.fillStyle = og;
        ctx!.fill();
        // Core orb
        const ig = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, 12);
        ig.addColorStop(0,    `rgba(240, 250, 255, ${oa})`);
        ig.addColorStop(0.28, `rgba(${r},${g},${b}, ${oa * 0.9})`);
        ig.addColorStop(0.7,  `rgba(${r},${g},${b}, ${oa * 0.35})`);
        ig.addColorStop(1,    `rgba(${r},${g},${b}, 0)`);
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, 12, 0, Math.PI * 2);
        ctx!.fillStyle = ig;
        ctx!.fill();
      }

      drawOrb(p1, 70,  130, 255); // Blue
      drawOrb(p2,  0,  210, 182); // Teal

      if (rafActiveRef.current) {
        rafRef.current = requestAnimationFrame(draw);
      }
    }

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      liveRef.current     = false;
      rafActiveRef.current = false;
      cancelAnimationFrame(rafRef.current);
      tl.kill();
      window.removeEventListener("resize", resize);
    };
  }, []);

  const from = (p: Phase) => phase >= p;

  return (
    <section
      className="hero"
      aria-label="ヒーローセクション"
    >
      {/* GSAP Canvas — draws dark overlay + ∞ animation */}
      <canvas
        ref={canvasRef}
        className="hero__canvas"
        aria-hidden="true"
      />

      {/* Skip button — hydration-safe */}
      {mounted && phase < 4 && (
        <button
          type="button"
          className="hero__skip"
          onClick={skip}
          aria-label="アニメーションをスキップ"
        >
          スキップ →
        </button>
      )}

      {/* ── Content ── */}
      <div className="hero__content container">

        {/* Phase 1: icon */}
        <div className="hero__icon-wrap">
          <Image
            src="/logo-icon.png"
            alt=""
            width={112}
            height={112}
            className="hero__logo-img"
            priority
            style={{
              opacity:    from(1) ? 1 : 0,
              transform:  from(1) ? "scale(1)"    : "scale(0.94)",
              filter:     from(1) ? "blur(0px)"   : "blur(6px)",
              transition: from(1)
                ? "opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1), filter 0.7s cubic-bezier(0.22,1,0.36,1)"
                : "none",
            }}
          />
        </div>

        {/* Phase 2: wordmark */}
        <div className="hero__wordmark-wrap">
          <Image
            src="/logo.png"
            alt="ENISHI-LAB"
            width={1983}
            height={793}
            className="hero__logo"
            priority
            style={{
              width:      "auto",
              height:     "auto",
              opacity:    from(2) ? 1 : 0,
              transform:  from(2) ? "translateY(0)" : "translateY(8px)",
              transition: from(2)
                ? "opacity 0.55s ease-out, transform 0.55s ease-out"
                : "none",
            }}
          />
        </div>

        {/* Phase 3: tagline + subtext */}
        <p
          className="hero__tagline"
          style={{
            marginBottom: "var(--space-4)",
            opacity:      from(3) ? 1 : 0,
            transform:    from(3) ? "translateY(0)" : "translateY(10px)",
            transition:   from(3) ? "opacity 0.55s ease-out, transform 0.55s ease-out" : "none",
          }}
        >
          {tagline}
        </p>
        <p
          className="hero__subtext"
          style={{
            marginBottom: "var(--space-10)",
            opacity:      from(3) ? 1 : 0,
            transform:    from(3) ? "translateY(0)" : "translateY(10px)",
            transition:   from(3) ? "opacity 0.55s 0.08s ease-out, transform 0.55s 0.08s ease-out" : "none",
          }}
        >
          {subtext}
        </p>

        {/* Phase 4: CTA */}
        <div
          className="hero__cta-row"
          style={{
            opacity:    from(4) ? 1 : 0,
            transform:  from(4) ? "translateY(0)" : "translateY(10px)",
            transition: from(4) ? "opacity 0.55s ease-out, transform 0.55s ease-out" : "none",
          }}
        >
          <Link href="/products" className="btn btn--primary btn--lg">
            プロダクトを見る
          </Link>
          <Link href="/about" className="btn btn--secondary btn--lg">
            私たちについて
          </Link>
        </div>

      </div>
    </section>
  );
}
