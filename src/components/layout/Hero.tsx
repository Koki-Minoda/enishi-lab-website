"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";

// Lemniscate (∞ path): x = cx + rx·sin(t), y = cy + (ry/2)·sin(2t)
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
  const liveRef      = useRef(true);
  const rafActiveRef = useRef(true);
  const [mounted, setMounted] = useState(false);
  const [phase,   setPhase]   = useState<Phase>(0);

  function skip() {
    liveRef.current      = false;
    rafActiveRef.current = false;
    cancelAnimationFrame(rafRef.current);
    tlRef.current?.kill();
    const cv = canvasRef.current;
    if (cv) cv.getContext("2d")?.clearRect(0, 0, cv.width, cv.height);
    setPhase(4);
  }

  useEffect(() => {
    setMounted(true);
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

    const st = {
      orbAlpha:  0,            // orb + trail opacity
      t:         Math.PI / 2, // starts at right endpoint of ∞
      conv:      0,            // 0 = on path, 1 = converged to center
      arcAlpha:  0,            // outer logo arcs
      bgAlpha:   1,            // 1 = dark overlay, 0 = transparent
    };

    const SEGS    = 260;
    const bright1 = new Float32Array(SEGS); // blue orb trail
    const bright2 = new Float32Array(SEGS); // teal orb trail
    let prevT = Math.PI / 2;

    const tl = gsap.timeline({ paused: false });
    tlRef.current = tl;

    // 0.0 – 0.5s   dark bg, ambient glow only (nothing moves)

    // 0.5 – 1.5s   orbs materialise at ∞ left/right endpoints
    tl.to(st, { orbAlpha: 1, duration: 1.0, ease: "power2.out" }, 0.5);

    // 1.5 – 3.5s   slow ∞ trace – short trail, 2 laps
    tl.to(st, { t: Math.PI * 4.5, duration: 2.0, ease: "none" }, 1.5);

    // 3.5 – 5.0s   accelerate – ∞ clearly fills
    tl.to(st, { t: Math.PI * 20, duration: 1.5, ease: "power2.inOut" }, 3.5);

    // 5.0 – 5.7s   decelerate, outer logo arcs appear, begin converge
    tl.to(st, { t: Math.PI * 24, arcAlpha: 1, conv: 0.55, duration: 0.7, ease: "power2.out" }, 5.0);

    // 5.7 – 6.4s   full convergence
    tl.to(st, { conv: 1, duration: 0.7, ease: "power3.inOut" }, 5.7);

    // 6.4 – 7.4s   background fades black → white
    tl.to(st, { bgAlpha: 0, duration: 1.0, ease: "power1.inOut" }, 6.4);

    // 7.4s  stop RAF + clear canvas, hand off to DOM
    tl.call(() => {
      rafActiveRef.current = false;
      cancelAnimationFrame(rafRef.current);
      const c = canvasRef.current;
      if (c) c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    }, [], 7.4);

    // DOM content phases
    tl.call(() => { if (liveRef.current) setPhase(1); }, [], 7.4);
    tl.call(() => { if (liveRef.current) setPhase(2); }, [], 7.8);
    tl.call(() => { if (liveRef.current) setPhase(3); }, [], 8.1);
    tl.call(() => { if (liveRef.current) setPhase(4); }, [], 8.5);

    // ── Draw loop ──────────────────────────────────────────────────
    function draw() {
      const W = cv!.offsetWidth;
      const H = cv!.offsetHeight;
      if (W === 0 || H === 0) {
        if (rafActiveRef.current) rafRef.current = requestAnimationFrame(draw);
        return;
      }

      const cx = W / 2;
      const cy = H * 0.40;

      // ∞ path proportions – near-circular loops to match logo rings
      const rx = Math.min(W * 0.16, 130);
      const ry = rx * 0.90;   // slightly circular loops to match logo rings

      const conv = st.conv;

      // Orb positions
      const raw1 = lemPos(st.t, cx, cy, rx, ry);
      const raw2 = lemPos(st.t + Math.PI, cx, cy, rx, ry);
      const p1 = { x: raw1.x + (cx - raw1.x) * conv, y: raw1.y + (cy - raw1.y) * conv };
      const p2 = { x: raw2.x + (cx - raw2.x) * conv, y: raw2.y + (cy - raw2.y) * conv };

      // ── Spatial brightness (afterimage ∞ trail) ──
      const deltaT = st.t - prevT;
      if (conv < 0.95 && Math.abs(deltaT) > 1e-4) {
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

      // Adaptive decay: slow during build-up so ∞ fills visibly,
      // faster during acceleration, persistent during logo phase
      const decay = st.t < Math.PI * 4.5
        ? 0.986   // slow phase — trail lasts ~4s at 60fps
        : st.t < Math.PI * 20
          ? 0.930 // fast phase — old trail fades while new fills
          : 0.970; // logo phase — keep glow visible
      for (let i = 0; i < SEGS; i++) {
        bright1[i] *= decay;
        bright2[i] *= decay;
      }

      // ── Render ──
      ctx!.clearRect(0, 0, W, H);

      // Dark background
      if (st.bgAlpha > 0.002) {
        ctx!.fillStyle = `rgba(3, 5, 16, ${st.bgAlpha})`;
        ctx!.fillRect(0, 0, W, H);
      }

      const oa = st.orbAlpha;
      if (oa < 0.01) {
        if (rafActiveRef.current) rafRef.current = requestAnimationFrame(draw);
        return;
      }

      // Ambient palette glow
      if (st.bgAlpha > 0.02) {
        const pr = Math.min(W, H) * 0.40;
        const pg = ctx!.createRadialGradient(cx, cy, 0, cx, cy, pr);
        pg.addColorStop(0,   `rgba(25, 45, 95,  ${0.38 * oa * st.bgAlpha})`);
        pg.addColorStop(0.5, `rgba(10, 18, 48,  ${0.15 * oa * st.bgAlpha})`);
        pg.addColorStop(1,   "rgba(0,0,0,0)");
        ctx!.fillStyle = pg;
        ctx!.fillRect(0, 0, W, H);
      }

      // ── ∞ trail (afterimage) ──
      for (let i = 0; i < SEGS; i++) {
        const b1 = bright1[i] * oa * Math.min(1, st.bgAlpha + 0.05);
        const b2 = bright2[i] * oa * Math.min(1, st.bgAlpha + 0.05);
        if (b1 < 0.015 && b2 < 0.015) continue;

        const segT = (i / SEGS) * 2 * Math.PI;
        const sp = lemPos(segT, cx, cy, rx, ry);
        const sx = sp.x + (cx - sp.x) * conv;
        const sy = sp.y + (cy - sp.y) * conv;

        if (b1 > 0.015) {
          ctx!.beginPath();
          ctx!.arc(sx, sy, 11 * b1, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(50, 110, 255, ${b1 * 0.11})`;
          ctx!.fill();
          ctx!.beginPath();
          ctx!.arc(sx, sy, Math.max(0.8, 3.5 * b1), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(110, 165, 255, ${b1 * 0.90})`;
          ctx!.fill();
        }
        if (b2 > 0.015) {
          ctx!.beginPath();
          ctx!.arc(sx, sy, 11 * b2, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(0, 185, 165, ${b2 * 0.11})`;
          ctx!.fill();
          ctx!.beginPath();
          ctx!.arc(sx, sy, Math.max(0.8, 3.5 * b2), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(55, 220, 200, ${b2 * 0.90})`;
          ctx!.fill();
        }
      }

      // ── Outer logo arcs (logo ring, appears at 5.0 – 5.7s) ──
      // Logo-icon outer ring: 4 arc segments, gaps at ~0°/90°/180°/270°
      // Each arc ~70° centred at 45°/135°/225°/315° from centre
      if (st.arcAlpha > 0.005) {
        const logoS  = Math.min(W * 0.105, 84);   // logo half-extent (radius to outer arc)
        const R      = logoS;
        const lw     = Math.max(4, logoS * 0.18);  // stroke width ≈ logo ring thickness
        const aa     = st.arcAlpha * oa;
        const GAP    = 0.38;                        // half-gap in radians (~22°)

        ctx!.save();
        ctx!.lineWidth   = lw;
        ctx!.lineCap     = "round";

        // Each quadrant arc: centre at 45°/135°/225°/315° (in radians from canvas-right)
        const quadCentres = [
          -Math.PI * 0.75,  // top-left   (225° from right = 315° clock)
          -Math.PI * 0.25,  // top-right  (315° from right = 45°  clock)
           Math.PI * 0.25,  // bot-right  (45°  from right = 135° clock)
           Math.PI * 0.75,  // bot-left   (135° from right = 225° clock)
        ];
        const colours = [
          `rgba(0, 210, 182, ${aa})`,    // teal      top-left
          `rgba(30, 150, 255, ${aa})`,   // mid-blue  top-right
          `rgba(20, 100, 240, ${aa})`,   // blue      bot-right
          `rgba(0, 80, 200,  ${aa})`,    // dark-blue bot-left
        ];

        for (let q = 0; q < 4; q++) {
          const c  = quadCentres[q];
          ctx!.strokeStyle = colours[q];
          ctx!.beginPath();
          ctx!.arc(cx, cy, R, c - (Math.PI / 4 - GAP), c + (Math.PI / 4 - GAP));
          ctx!.stroke();
        }
        ctx!.restore();
      }

      // ── Convergence bloom ──
      if (conv > 0.01) {
        const cg  = conv * oa;
        // inner tight bloom intensifies as convergence completes
        const innerR = 48 * cg;
        const ig2 = ctx!.createRadialGradient(cx, cy, 0, cx, cy, innerR);
        ig2.addColorStop(0,   `rgba(230, 245, 255, ${cg * 0.95})`);
        ig2.addColorStop(0.4, `rgba(110, 185, 255, ${cg * 0.60})`);
        ig2.addColorStop(1,   "rgba(0,0,0,0)");
        ctx!.fillStyle = ig2;
        ctx!.fillRect(0, 0, W, H);
        // outer halo
        const cgr = 110 * cg;
        const cgg = ctx!.createRadialGradient(cx, cy, 0, cx, cy, cgr);
        cgg.addColorStop(0,   `rgba(200, 235, 255, ${cg * 0.50})`);
        cgg.addColorStop(0.4, `rgba(50,  160, 255, ${cg * 0.22})`);
        cgg.addColorStop(0.7, `rgba(0,   200, 180, ${cg * 0.10})`);
        cgg.addColorStop(1,   "rgba(0,0,0,0)");
        ctx!.fillStyle = cgg;
        ctx!.fillRect(0, 0, W, H);
      }

      // ── Moving orbs ──
      function drawOrb(p: { x: number; y: number }, r: number, g: number, b: number) {
        const og = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, 28);
        og.addColorStop(0, `rgba(${r},${g},${b}, ${oa * 0.22})`);
        og.addColorStop(1, `rgba(${r},${g},${b}, 0)`);
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, 28, 0, Math.PI * 2);
        ctx!.fillStyle = og;
        ctx!.fill();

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

      drawOrb(p1,  70, 130, 255); // Blue
      drawOrb(p2,   0, 210, 182); // Teal

      if (rafActiveRef.current) {
        rafRef.current = requestAnimationFrame(draw);
      }
    }

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      liveRef.current      = false;
      rafActiveRef.current = false;
      cancelAnimationFrame(rafRef.current);
      tl.kill();
      window.removeEventListener("resize", resize);
    };
  }, []);

  const from = (p: Phase) => phase >= p;

  return (
    <section className="hero" aria-label="ヒーローセクション">
      <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />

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

      <div className="hero__content container">

        <div className="hero__icon-wrap">
          <Image
            src="/logo-icon.png"
            alt=""
            width={112}
            height={112}
            className="hero__logo-img"
            priority
            style={{
              opacity:   from(1) ? 1 : 0,
              transform: from(1) ? "scale(1)"  : "scale(0.94)",
              filter:    from(1) ? "blur(0px)" : "blur(6px)",
              transition: from(1)
                ? "opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1), filter 0.7s cubic-bezier(0.22,1,0.36,1)"
                : "none",
            }}
          />
        </div>

        <div className="hero__wordmark-wrap">
          <Image
            src="/logo.png"
            alt="ENISHI-LAB"
            width={1983}
            height={793}
            className="hero__logo"
            priority
            style={{
              width:     "auto",
              height:    "auto",
              opacity:   from(2) ? 1 : 0,
              transform: from(2) ? "translateY(0)" : "translateY(8px)",
              transition: from(2)
                ? "opacity 0.55s ease-out, transform 0.55s ease-out"
                : "none",
            }}
          />
        </div>

        <p
          className="hero__tagline"
          style={{
            marginBottom: "var(--space-4)",
            opacity:      from(3) ? 1 : 0,
            transform:    from(3) ? "translateY(0)" : "translateY(10px)",
            transition:   from(3)
              ? "opacity 0.55s ease-out, transform 0.55s ease-out"
              : "none",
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
            transition:   from(3)
              ? "opacity 0.55s 0.08s ease-out, transform 0.55s 0.08s ease-out"
              : "none",
          }}
        >
          {subtext}
        </p>

        <div
          className="hero__cta-row"
          style={{
            opacity:   from(4) ? 1 : 0,
            transform: from(4) ? "translateY(0)" : "translateY(10px)",
            transition: from(4)
              ? "opacity 0.55s ease-out, transform 0.55s ease-out"
              : "none",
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
