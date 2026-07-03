"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";

// Lemniscate (∞) parametric equation
function lemPos(t: number, cx: number, cy: number, rx: number, ry: number) {
  return {
    x: cx + rx * Math.sin(t),
    y: cy + (ry / 2) * Math.sin(2 * t),
  };
}

type Phase = 0 | 1 | 2 | 3 | 4;

export function Hero({
  tagline = "テクノロジーで、人間らしさを守る。",
  subtext = "家族の縁を、暮らしの記憶を、大切な人との物語を。\nENISHI-LABは、人が人らしくある時間を取り戻すためのプロダクトを作ります。",
}: {
  tagline?: string;
  subtext?: string;
}) {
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

    // ── Shared canvas state ────────────────────────────────────────────
    const st = {
      bgAlpha:   1,   // dark overlay: 1=dark, 0=transparent
      glowAlpha: 0,   // center merge glow
    };

    // ── Orb A (blue) — right endpoint of ∞ ───────────────────────────
    const stA = {
      alpha:          0,
      t:              Math.PI / 2,     // right endpoint: sin(π/2)=1 → x=cx+rx
      phase:          "inf" as "inf" | "arc" | "center",
      arcProgress:    0,               // 0→1: upper semicircle (right→top→left)
      centerProgress: 0,               // 0→1: from arc end to center
    };

    // ── Orb B (teal) — left endpoint of ∞, 0.3s delayed ─────────────
    const stB = {
      alpha:          0,
      t:              3 * Math.PI / 2, // left endpoint: sin(3π/2)=-1 → x=cx-rx
      phase:          "inf" as "inf" | "arc" | "center",
      arcProgress:    0,               // 0→1: lower semicircle (left→bottom→right)
      centerProgress: 0,
    };

    // ∞ trail grids (one entry per angular segment)
    const SEGS   = 260;
    const trailA = new Float32Array(SEGS);
    const trailB = new Float32Array(SEGS);
    let prevTA = Math.PI / 2;
    let prevTB = 3 * Math.PI / 2;

    // Outer arc trail grids
    const ARC_SEGS   = 180;
    const arcTrailA  = new Float32Array(ARC_SEGS);
    const arcTrailB  = new Float32Array(ARC_SEGS);
    let prevArcA = 0;
    let prevArcB = 0;

    // ── GSAP Timeline ─────────────────────────────────────────────────
    const tl = gsap.timeline();
    tlRef.current = tl;

    // Phase 1 – 0.0-0.5s: silence

    // Phase 2 – 0.5-1.5s: both orbs materialise at endpoints
    tl.to(stA, { alpha: 1, duration: 1.0, ease: "power2.out" }, 0.5);
    tl.to(stB, { alpha: 1, duration: 1.0, ease: "power2.out" }, 0.5);

    // Phase 3-4 – slow ∞, 3 loops each (A: 1.5-4.5s, B: 1.8-4.8s)
    tl.to(stA, { t: Math.PI / 2     + 6 * Math.PI, duration: 3.0, ease: "none" }, 1.5);
    tl.to(stB, { t: 3 * Math.PI / 2 + 6 * Math.PI, duration: 3.0, ease: "none" }, 1.8);

    // Phase 5 – fast ∞, 3 more loops (A: 4.5-6.0s, B: 4.8-6.3s)
    tl.to(stA, { t: Math.PI / 2     + 12 * Math.PI, duration: 1.5, ease: "power2.inOut" }, 4.5);
    tl.to(stB, { t: 3 * Math.PI / 2 + 12 * Math.PI, duration: 1.5, ease: "power2.inOut" }, 4.8);

    // Phase 6 – outer arc drawing (A: 6.0-7.5s, B: 6.3-7.8s)
    tl.call(() => { stA.phase = "arc"; }, [], 6.0);
    tl.call(() => { stB.phase = "arc"; }, [], 6.3);
    tl.to(stA, { arcProgress: 1, duration: 1.5, ease: "power1.inOut" }, 6.0);
    tl.to(stB, { arcProgress: 1, duration: 1.5, ease: "power1.inOut" }, 6.3);

    // Phase 7 – converge to center (A: 7.5-8.1s, B: 7.8-8.4s)
    tl.call(() => { stA.phase = "center"; }, [], 7.5);
    tl.call(() => { stB.phase = "center"; }, [], 7.8);
    tl.to(stA, { centerProgress: 1, duration: 0.6, ease: "power2.inOut" }, 7.5);
    tl.to(stB, { centerProgress: 1, duration: 0.6, ease: "power2.inOut" }, 7.8);

    // Phase 8 – merge glow: builds 8.4-8.8s, fades 8.8-9.8s
    tl.to(st, { glowAlpha: 1, duration: 0.4, ease: "power2.out" }, 8.4);
    tl.to(st, { glowAlpha: 0, duration: 1.0, ease: "power1.in"  }, 8.8);

    // Phase 9 – background fades dark→white (9.0-10.0s)
    tl.to(st, { bgAlpha: 0, duration: 1.0, ease: "power1.inOut" }, 9.0);

    // DOM phase 1 fires at 9.3s — canvas glow (on top, z-index:2) masks white-box transition
    tl.call(() => { if (liveRef.current) setPhase(1); }, [], 9.3);

    // Stop RAF + clear canvas at 10.0s
    tl.call(() => {
      rafActiveRef.current = false;
      cancelAnimationFrame(rafRef.current);
      const c = canvasRef.current;
      if (c) c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    }, [], 10.0);

    // Remaining DOM phases
    tl.call(() => { if (liveRef.current) setPhase(2); }, [], 10.0);
    tl.call(() => { if (liveRef.current) setPhase(3); }, [], 10.3);
    tl.call(() => { if (liveRef.current) setPhase(4); }, [], 10.7);

    // ── Draw loop ──────────────────────────────────────────────────────
    function draw() {
      const W = cv!.offsetWidth;
      const H = cv!.offsetHeight;
      if (W === 0 || H === 0) {
        if (rafActiveRef.current) rafRef.current = requestAnimationFrame(draw);
        return;
      }

      const cx = W / 2;
      const cy = H * 0.40;
      const rx = Math.min(W * 0.15, 120);
      const ry = rx * 0.85;   // slightly circular loops to match logo rings
      const R  = rx;           // outer ring radius = ∞ half-width (seamless exit)
      const lw = Math.max(2.5, R * 0.10);  // outer arc stroke weight

      // ── Orb positions ──
      function orbPos(s: typeof stA, isA: boolean): { x: number; y: number } {
        if (s.phase === "inf") {
          return lemPos(s.t, cx, cy, rx, ry);
        }
        if (s.phase === "arc") {
          const p = s.arcProgress;
          if (isA) {
            // Upper arc: right (angle=0) → top (angle=-π/2) → left (angle=-π)
            const angle = -Math.PI * p;
            return { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
          } else {
            // Lower arc: left (angle=π) → bottom (angle=π/2) → right (angle=0)
            // In canvas coords sin is positive downward, so π*(1-p) traces through bottom
            const angle = Math.PI * (1 - p);
            return { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
          }
        }
        // Center phase: straight line to center
        const arcEnd = isA ? { x: cx - R, y: cy } : { x: cx + R, y: cy };
        const cp = s.centerProgress;
        return {
          x: arcEnd.x + (cx - arcEnd.x) * cp,
          y: arcEnd.y + (cy - arcEnd.y) * cp,
        };
      }

      const pA = orbPos(stA, true);
      const pB = orbPos(stB, false);

      // ── ∞ trail accumulation ──
      function depositInf(trail: Float32Array, t: number, prevT: number) {
        const dt = t - prevT;
        if (Math.abs(dt) < 1e-5) return;
        const steps = Math.max(1, Math.ceil(Math.abs(dt) / (2 * Math.PI / SEGS) * 4));
        for (let s = 0; s <= steps; s++) {
          const ti  = prevT + dt * (s / steps);
          const n   = ((ti % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          const idx = Math.floor((n / (2 * Math.PI)) * SEGS) % SEGS;
          trail[idx] = Math.min(1, trail[idx] + 0.55);
        }
      }
      if (stA.phase === "inf") { depositInf(trailA, stA.t, prevTA); prevTA = stA.t; }
      if (stB.phase === "inf") { depositInf(trailB, stB.t, prevTB); prevTB = stB.t; }

      // ── Outer arc accumulation ──
      function depositArc(trail: Float32Array, prog: number, prev: number) {
        const delta = prog - prev;
        if (delta < 1e-5) return;
        const s0 = Math.max(0, Math.floor(prev * ARC_SEGS) - 1);
        const s1 = Math.min(ARC_SEGS - 1, Math.ceil(prog * ARC_SEGS));
        for (let i = s0; i <= s1; i++) trail[i] = Math.min(1, trail[i] + 0.8);
      }
      if (stA.phase === "arc") { depositArc(arcTrailA, stA.arcProgress, prevArcA); prevArcA = stA.arcProgress; }
      if (stB.phase === "arc") { depositArc(arcTrailB, stB.arcProgress, prevArcB); prevArcB = stB.arcProgress; }

      // ── Decay ──
      // ∞ trail: slow during build-up, faster during acceleration, persistent after
      const isSlowPhase = stA.t < Math.PI / 2 + 6 * Math.PI;
      const infDecay = isSlowPhase ? 0.985 : stA.phase === "inf" ? 0.930 : 0.990;
      for (let i = 0; i < SEGS;     i++) { trailA[i]    *= infDecay; trailB[i]    *= infDecay; }
      for (let i = 0; i < ARC_SEGS; i++) { arcTrailA[i] *= 0.996;   arcTrailB[i] *= 0.996; }

      // ── Render ──
      ctx!.clearRect(0, 0, W, H);

      // Dark overlay (fades to transparent over course of animation)
      if (st.bgAlpha > 0.002) {
        ctx!.fillStyle = `rgba(3, 5, 16, ${st.bgAlpha})`;
        ctx!.fillRect(0, 0, W, H);
      }

      const aA = stA.alpha;
      const aB = stB.alpha;
      if (aA < 0.01 && aB < 0.01) {
        if (rafActiveRef.current) rafRef.current = requestAnimationFrame(draw);
        return;
      }

      // Ambient palette glow
      if (st.bgAlpha > 0.02) {
        const pr = Math.min(W, H) * 0.40;
        const pg = ctx!.createRadialGradient(cx, cy, 0, cx, cy, pr);
        pg.addColorStop(0,   `rgba(25, 45, 95, ${0.35 * st.bgAlpha})`);
        pg.addColorStop(0.5, `rgba(10, 18, 48, ${0.12 * st.bgAlpha})`);
        pg.addColorStop(1,   "rgba(0,0,0,0)");
        ctx!.fillStyle = pg;
        ctx!.fillRect(0, 0, W, H);
      }

      // Trail scale: fades with bgAlpha so trails vanish as background whitens
      const tv = Math.min(1, st.bgAlpha + 0.05);

      // ── ∞ trail ──
      for (let i = 0; i < SEGS; i++) {
        const bA = trailA[i] * aA * tv;
        const bB = trailB[i] * aB * tv;
        if (bA < 0.015 && bB < 0.015) continue;
        const segT = (i / SEGS) * 2 * Math.PI;
        const sp   = lemPos(segT, cx, cy, rx, ry);
        if (bA > 0.015) {
          ctx!.beginPath(); ctx!.arc(sp.x, sp.y, 11 * bA, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(50, 110, 255, ${bA * 0.10})`; ctx!.fill();
          ctx!.beginPath(); ctx!.arc(sp.x, sp.y, Math.max(0.8, 3.5 * bA), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(110, 165, 255, ${bA * 0.88})`; ctx!.fill();
        }
        if (bB > 0.015) {
          ctx!.beginPath(); ctx!.arc(sp.x, sp.y, 11 * bB, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(0, 185, 165, ${bB * 0.10})`; ctx!.fill();
          ctx!.beginPath(); ctx!.arc(sp.x, sp.y, Math.max(0.8, 3.5 * bB), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(55, 220, 200, ${bB * 0.88})`; ctx!.fill();
        }
      }

      // ── Outer arc trails ──
      for (let i = 0; i < ARC_SEGS; i++) {
        const bA = arcTrailA[i] * aA * tv;
        if (bA > 0.015) {
          const angle = -Math.PI * (i / ARC_SEGS);
          const ax = cx + R * Math.cos(angle);
          const ay = cy + R * Math.sin(angle);
          ctx!.beginPath(); ctx!.arc(ax, ay, lw * 3 * bA, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(50, 110, 255, ${bA * 0.10})`; ctx!.fill();
          ctx!.beginPath(); ctx!.arc(ax, ay, Math.max(1, lw * bA), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(110, 165, 255, ${bA * 0.88})`; ctx!.fill();
        }
      }
      for (let i = 0; i < ARC_SEGS; i++) {
        const bB = arcTrailB[i] * aB * tv;
        if (bB > 0.015) {
          const angle = Math.PI * (1 - i / ARC_SEGS);
          const bx = cx + R * Math.cos(angle);
          const by = cy + R * Math.sin(angle);
          ctx!.beginPath(); ctx!.arc(bx, by, lw * 3 * bB, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(0, 185, 165, ${bB * 0.10})`; ctx!.fill();
          ctx!.beginPath(); ctx!.arc(bx, by, Math.max(1, lw * bB), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(55, 220, 200, ${bB * 0.88})`; ctx!.fill();
        }
      }

      // ── Center merge glow ──
      if (st.glowAlpha > 0.005) {
        const gA = st.glowAlpha;
        // Tight inner bloom
        const g1 = ctx!.createRadialGradient(cx, cy, 0, cx, cy, 50 * gA + 20);
        g1.addColorStop(0,   `rgba(240, 250, 255, ${gA * 0.98})`);
        g1.addColorStop(0.4, `rgba(120, 195, 255, ${gA * 0.60})`);
        g1.addColorStop(1,   "rgba(0,0,0,0)");
        ctx!.fillStyle = g1; ctx!.fillRect(0, 0, W, H);
        // Outer halo
        const g2 = ctx!.createRadialGradient(cx, cy, 0, cx, cy, 130 * gA + 30);
        g2.addColorStop(0,   `rgba(200, 235, 255, ${gA * 0.45})`);
        g2.addColorStop(0.5, `rgba(30,  160, 255, ${gA * 0.18})`);
        g2.addColorStop(0.8, `rgba(0,   200, 180, ${gA * 0.08})`);
        g2.addColorStop(1,   "rgba(0,0,0,0)");
        ctx!.fillStyle = g2; ctx!.fillRect(0, 0, W, H);
      }

      // ── Orbs ──
      function drawOrb(p: { x: number; y: number }, alpha: number, r: number, g: number, b: number) {
        if (alpha < 0.01) return;
        const og = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, 28);
        og.addColorStop(0, `rgba(${r},${g},${b}, ${alpha * 0.20})`);
        og.addColorStop(1, "rgba(0,0,0,0)");
        ctx!.beginPath(); ctx!.arc(p.x, p.y, 28, 0, Math.PI * 2);
        ctx!.fillStyle = og; ctx!.fill();
        const ig = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, 12);
        ig.addColorStop(0,    `rgba(240, 250, 255, ${alpha})`);
        ig.addColorStop(0.28, `rgba(${r},${g},${b}, ${alpha * 0.90})`);
        ig.addColorStop(0.7,  `rgba(${r},${g},${b}, ${alpha * 0.35})`);
        ig.addColorStop(1,    "rgba(0,0,0,0)");
        ctx!.beginPath(); ctx!.arc(p.x, p.y, 12, 0, Math.PI * 2);
        ctx!.fillStyle = ig; ctx!.fill();
      }

      // Orbs fade out as they converge, and are hidden by glow peak
      const fadeA = stA.phase === "center" ? Math.max(0, 1 - stA.centerProgress * 1.8) : 1;
      const fadeB = stB.phase === "center" ? Math.max(0, 1 - stB.centerProgress * 1.8) : 1;
      const gMask = 1 - st.glowAlpha;

      drawOrb(pA, aA * fadeA * gMask,  70, 130, 255);
      drawOrb(pB, aB * fadeB * gMask,   0, 210, 182);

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
              transform: from(1) ? "scale(1)"   : "scale(0.94)",
              filter:    from(1) ? "blur(0px)"  : "blur(6px)",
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
