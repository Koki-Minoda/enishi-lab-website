"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";

// ∞ path from favicon.svg — 8 cubic Bezier segments, coords relative to SVG center (32,32)
// Orb A starts at right endpoint (24,0), traces CCW: up→right-loop→center→left-loop→down→right
const INF_SEGS: [number,number,number,number,number,number,number,number][] = [
  [ 24,  0,  24, -6,  20,-10,  13,-10], // right → upper-right
  [ 13,-10,   6,-10,   0,  0,   0,  0], // upper-right → center
  [  0,  0,   0,  0,  -6, 10, -13, 10], // center → lower-left
  [-13, 10, -20, 10, -24,  6, -24,  0], // lower-left → left endpoint
  [-24,  0, -24, -6, -20,-10, -13,-10], // left → upper-left
  [-13,-10,  -6,-10,   0,  0,   0,  0], // upper-left → center
  [  0,  0,   0,  0,   6, 10,  13, 10], // center → lower-right
  [ 13, 10,  20, 10,  24,  6,  24,  0], // lower-right → right endpoint
];
function infPos(progress: number, cx: number, cy: number, scale: number) {
  const p = ((progress % 1) + 1) % 1;
  const si = Math.min(7, Math.floor(p * 8));
  const t = p * 8 - si;
  const [x0,y0,cx1,cy1,cx2,cy2,x1,y1] = INF_SEGS[si];
  const mt = 1 - t;
  return {
    x: cx + (mt*mt*mt*x0 + 3*mt*mt*t*cx1 + 3*mt*t*t*cx2 + t*t*t*x1) * scale,
    y: cy + (mt*mt*mt*y0 + 3*mt*mt*t*cy1 + 3*mt*t*t*cy2 + t*t*t*y1) * scale,
  };
}
// ∞ endpoint distance in SVG units (right/left tip = ±24 from center)
const INF_END_SVG = 24;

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
      bgAlpha:     1,   // dark overlay: 1=dark, 0=transparent
      glowAlpha:   0,   // center merge glow
      canvasAlpha: 1,   // canvas-level fade (trails stay until this drops, independent of bgAlpha)
    };

    // ── Orb A (blue) — right endpoint of ∞ ───────────────────────────
    const stA = {
      alpha:          0,     // 0→1 on appear; controls ∞ trail brightness
      orbAlpha:       1.0,   // orb-only multiplier; fades after arc phase
      t:              Math.PI / 2,
      phase:          "inf" as "inf" | "arc" | "center",
      arcProgress:    0,
      centerProgress: 0,
    };

    // ── Orb B (teal) — left endpoint of ∞, 0.3s delayed ─────────────
    const stB = {
      alpha:          0,
      orbAlpha:       1.0,
      t:              3 * Math.PI / 2,
      phase:          "inf" as "inf" | "arc" | "center",
      arcProgress:    0,
      centerProgress: 0,
    };

    // ∞ trail grids (one entry per angular segment)
    const SEGS   = 260;
    const trailA = new Float32Array(SEGS);
    const trailB = new Float32Array(SEGS);
    let prevTA = Math.PI / 2;
    let prevTB = 3 * Math.PI / 2;

    // Outer arc trail grids
    const ARC_SEGS   = 360;
    const arcTrailA  = new Float32Array(ARC_SEGS);
    const arcTrailB  = new Float32Array(ARC_SEGS);
    let prevArcA = 0;
    let prevArcB = 0;

    // ── GSAP Timeline ─────────────────────────────────────────────────
    const tl = gsap.timeline();
    tlRef.current = tl;

    // Phase 1 – 0.0-0.5s: silence

    // Phase 2 – orbs materialise (crisp, quick)
    tl.to(stA, { alpha: 1, duration: 0.5, ease: "power2.out" }, 0.4);
    tl.to(stB, { alpha: 1, duration: 0.5, ease: "power2.out" }, 0.6);

    // Phase 3-5 – ∞ continuous flow: born slowly → accelerates naturally → sweeps fast
    tl.to(stA, { t: Math.PI / 2     + 12 * Math.PI, duration: 4.3, ease: "power2.in" }, 1.2);
    tl.to(stB, { t: 3 * Math.PI / 2 + 12 * Math.PI, duration: 4.3, ease: "power2.in" }, 1.5);

    // Phase 6 – orbit: A sharp brake (power4), B softer (power2) → natural desync
    tl.call(() => { stA.phase = "arc"; }, [], 5.5);
    tl.call(() => { stB.phase = "arc"; }, [], 5.8);
    tl.to(stA, { arcProgress: 1, duration: 2.0, ease: "power4.out" }, 5.5);
    tl.to(stB, { arcProgress: 1, duration: 2.0, ease: "power2.out" }, 5.8);

    // Phase 7 – orbs fade cleanly (trails remain)
    tl.to(stA, { orbAlpha: 0, duration: 0.35, ease: "power2.in" }, 7.5);
    tl.to(stB, { orbAlpha: 0, duration: 0.35, ease: "power2.in" }, 7.8);

    // Phase 8 – 0.3s静止（完成認識）→ 控えめ glow → 遷移
    tl.to(st, { glowAlpha: 0.20, duration: 0.2, ease: "power2.out" }, 8.45);
    tl.to(st, { glowAlpha: 0.0,  duration: 0.45, ease: "power1.in" }, 8.65);

    // Phase 10 – bg: black → grey → white
    tl.to(st, { bgAlpha: 0.25, duration: 0.7, ease: "power1.in"  }, 8.9);
    tl.to(st, { bgAlpha: 0,    duration: 0.5, ease: "power1.out" }, 9.6);

    // Phase 11 – logo-icon cross-fade (9.2s)
    tl.call(() => { if (liveRef.current) setPhase(1); }, [], 9.2);
    tl.to(st, { canvasAlpha: 0, duration: 0.8, ease: "power1.inOut" }, 9.2);

    // Stop RAF + clear canvas
    tl.call(() => {
      rafActiveRef.current = false;
      cancelAnimationFrame(rafRef.current);
      const c = canvasRef.current;
      if (c) c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    }, [], 10.0);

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
      const logoSize = W < 768
        ? Math.min(230, Math.max(180, W * 0.58))
        : Math.min(480, Math.max(260, W * 0.40));
      const R      = logoSize / 2;        // outer ring radius (70px at 1440px)
      const scale  = logoSize / 64;       // SVG→canvas scale (2.1875 at 1440px)
      const infEndR = INF_END_SVG * scale; // ∞ endpoint radius (52.5px at 1440px)
      const TRANS  = 0.04;                // arc entry transition fraction (first 4%)
      const ARC_TRANS = TRANS;

      // ── Orb positions ──
      function orbPos(s: typeof stA, isA: boolean): { x: number; y: number } {
        if (s.phase === "inf") {
          // Map GSAP t parameter to path progress [0,1); both A and B offset from π/2
          const prog = ((s.t - Math.PI / 2) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI);
          return infPos(prog, cx, cy, scale);
        }
        if (s.phase === "arc") {
          const p = s.arcProgress;
          // Smooth transition: ∞ endpoint → ring radius over first TRANS fraction
          if (p < ARC_TRANS) {
            const t2 = p / ARC_TRANS;
            const r = infEndR + (R - infEndR) * t2;
            return isA ? { x: cx + r, y: cy } : { x: cx - r, y: cy };
          }
          const pAdj = (p - ARC_TRANS) / (1 - ARC_TRANS);
          if (isA) {
            const angle = -2 * Math.PI * pAdj;
            return { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
          } else {
            const angle = Math.PI - 2 * Math.PI * pAdj;
            return { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
          }
        }
        const arcEnd = isA ? { x: cx + R, y: cy } : { x: cx - R, y: cy };
        const cp = s.centerProgress;
        return {
          x: arcEnd.x + (cx - arcEnd.x) * cp,
          y: arcEnd.y + (cy - arcEnd.y) * cp,
        };
      }

      const pA = orbPos(stA, true);
      const pB = orbPos(stB, false);

      // ── ∞ trail accumulation ──
      // Deposit: map t to ∞ path progress [0,1) offset from π/2 (right endpoint = 0)
      function depositInf(trail: Float32Array, t: number, prevT: number) {
        const dt = t - prevT;
        if (Math.abs(dt) < 1e-5) return;
        const steps = Math.max(1, Math.ceil(Math.abs(dt) / (2 * Math.PI / SEGS) * 4));
        for (let s = 0; s <= steps; s++) {
          const ti  = prevT + dt * (s / steps);
          const p   = ((ti - Math.PI / 2) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI);
          const idx = Math.floor(p * SEGS) % SEGS;
          trail[idx] = Math.min(1, trail[idx] + 0.55);
        }
      }
      if (stA.phase === "inf") { depositInf(trailA, stA.t, prevTA); prevTA = stA.t; }
      if (stB.phase === "inf") { depositInf(trailB, stB.t, prevTB); prevTB = stB.t; }

      // ── Outer arc accumulation ──
      // Logo outer ring has gaps at top (~i=90) and bottom (~i=270), each ±12° wide
      const isRingGap = (i: number) => (i >= 78 && i <= 102) || (i >= 258 && i <= 282);
      function depositArc(trail: Float32Array, prog: number, prev: number) {
        const delta = prog - prev;
        if (delta < 1e-5) return;
        const s0 = Math.max(0, Math.floor(prev * ARC_SEGS) - 1);
        const s1 = Math.min(ARC_SEGS - 1, Math.ceil(prog * ARC_SEGS));
        for (let i = s0; i <= s1; i++) {
          if (!isRingGap(i)) trail[i] = Math.min(1, trail[i] + 1.0);
        }
      }
      // Skip deposit during entry transition (orb moving from ∞ endpoint to ring)
      if (stA.phase === "arc" && stA.arcProgress >= ARC_TRANS) {
        depositArc(arcTrailA, stA.arcProgress, Math.max(ARC_TRANS, prevArcA));
        prevArcA = stA.arcProgress;
      }
      if (stB.phase === "arc" && stB.arcProgress >= ARC_TRANS) {
        depositArc(arcTrailB, stB.arcProgress, Math.max(ARC_TRANS, prevArcB));
        prevArcB = stB.arcProgress;
      }

      // ── Decay ──
      // Freeze all trails once arc phase starts so ∞ remains visible as part of logo shape.
      // Fast phase uses 0.975 (was 0.930) so ∞ trail survives into the arc phase at ~100%.
      const arcsDone = stA.arcProgress >= 0.99 && stB.arcProgress >= 0.99;
      const isSlowPhase = stA.t < Math.PI / 2 + 6 * Math.PI;
      const infDecay = (arcsDone || stA.phase === "arc")
        ? 0.9998
        : isSlowPhase ? 0.985 : 0.975;
      const arcTrailDecay = (arcsDone || stA.phase === "arc") ? 0.9998 : 0.996;
      for (let i = 0; i < SEGS;     i++) { trailA[i]    *= infDecay;      trailB[i]    *= infDecay; }
      for (let i = 0; i < ARC_SEGS; i++) { arcTrailA[i] *= arcTrailDecay; arcTrailB[i] *= arcTrailDecay; }

      // ── Render ──
      ctx!.clearRect(0, 0, W, H);

      // Dark overlay (fades to transparent over course of animation)
      if (st.bgAlpha > 0.002) {
        ctx!.fillStyle = `rgba(3, 5, 16, ${st.bgAlpha})`;
        ctx!.fillRect(0, 0, W, H);
      }

      const aA = stA.alpha;
      const aB = stB.alpha;
      if (st.canvasAlpha < 0.01) {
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

      // ── ∞ trail ── upper=teal / lower=blue (matches logo color split)
      for (let i = 0; i < SEGS; i++) {
        const bA = trailA[i] * aA * st.canvasAlpha;
        const bB = trailB[i] * aB * st.canvasAlpha;
        if (bA < 0.015 && bB < 0.015) continue;
        const sp   = infPos(i / SEGS, cx, cy, scale);
        const isUp = sp.y <= cy;
        const haloC = isUp ? "0,185,165"  : "50,110,255";
        const coreC = isUp ? "55,220,200" : "110,165,255";
        if (bA > 0.015) {
          ctx!.beginPath(); ctx!.arc(sp.x, sp.y, 8 * bA, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${haloC},${bA * 0.08})`; ctx!.fill();
          ctx!.beginPath(); ctx!.arc(sp.x, sp.y, Math.max(0.8, 2.5 * bA), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${coreC},${bA * 0.88})`; ctx!.fill();
        }
        if (bB > 0.015) {
          ctx!.beginPath(); ctx!.arc(sp.x, sp.y, 8 * bB, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${haloC},${bB * 0.08})`; ctx!.fill();
          ctx!.beginPath(); ctx!.arc(sp.x, sp.y, Math.max(0.8, 2.5 * bB), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${coreC},${bB * 0.88})`; ctx!.fill();
        }
      }

      // ── Outer arc trails ── upper=teal / lower=blue, merged single pass
      for (let i = 0; i < ARC_SEGS; i++) {
        if (isRingGap(i)) continue;
        const bA = arcTrailA[i] * st.canvasAlpha;
        if (bA > 0.015) {
          const angle = -2 * Math.PI * (i / ARC_SEGS);
          const ax = cx + R * Math.cos(angle);
          const ay = cy + R * Math.sin(angle);
          const isUp = ay <= cy;
          ctx!.beginPath(); ctx!.arc(ax, ay, 8 * bA, 0, Math.PI * 2);
          ctx!.fillStyle = isUp ? `rgba(0,185,165,${bA*0.08})` : `rgba(36,104,254,${bA*0.08})`; ctx!.fill();
          ctx!.beginPath(); ctx!.arc(ax, ay, Math.max(0.8, 2.5 * bA), 0, Math.PI * 2);
          ctx!.fillStyle = isUp ? `rgba(0,210,180,${bA*0.88})` : `rgba(100,160,255,${bA*0.88})`; ctx!.fill();
        }
        const bB = arcTrailB[i] * st.canvasAlpha;
        if (bB > 0.015) {
          const angle = Math.PI - 2 * Math.PI * (i / ARC_SEGS);
          const bx = cx + R * Math.cos(angle);
          const by = cy + R * Math.sin(angle);
          const isUp = by <= cy;
          ctx!.beginPath(); ctx!.arc(bx, by, 8 * bB, 0, Math.PI * 2);
          ctx!.fillStyle = isUp ? `rgba(0,185,165,${bB*0.08})` : `rgba(36,104,254,${bB*0.08})`; ctx!.fill();
          ctx!.beginPath(); ctx!.arc(bx, by, Math.max(0.8, 2.5 * bB), 0, Math.PI * 2);
          ctx!.fillStyle = isUp ? `rgba(0,210,180,${bB*0.88})` : `rgba(100,160,255,${bB*0.88})`; ctx!.fill();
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

      // Orbs controlled by orbAlpha (separate from trail brightness)
      const gMask = 1 - st.glowAlpha;
      drawOrb(pA, stA.alpha * stA.orbAlpha * gMask,  70, 130, 255);
      drawOrb(pB, stB.alpha * stB.orbAlpha * gMask,   0, 210, 182);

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
