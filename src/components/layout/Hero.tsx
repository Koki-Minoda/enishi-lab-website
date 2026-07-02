"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

/*
 * Hero — "空間を流れる光" (Apple Vision Pro style)
 *
 * Two soft light ribbons enter from opposite screen edges, travel
 * shallow S-curves, cross at centre, then fade.  The brand icon and
 * wordmark emerge from the silence after the ribbons disappear.
 *
 * ContentPhase:
 *   0 → blank
 *   1 → アイコン.png
 *   2 → ロゴ.png
 *   3 → tagline + subtext
 *   4 → CTA
 */

const L_PATH =
  "M -120 330 C 160 295, 360 228, 520 300 C 600 344, 652 360, 722 344";
const R_PATH =
  "M 1160 270 C 880 305, 660 372, 520 300 C 440 258, 388 242, 318 256";

type ContentPhase = 0 | 1 | 2 | 3 | 4;

interface HeroProps {
  tagline?: string;
  subtext?: string;
}

export function Hero({
  tagline = "テクノロジーで、人間らしさを守る。",
  subtext = "家族の縁を、暮らしの記憶を、大切な人との物語を。\nENISHI-LABは、人が人らしくある時間を取り戻すためのプロダクトを作ります。",
}: HeroProps) {
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState<ContentPhase>(0);

  function skip() {
    setPlaying(false);
    setPhase(4);
  }

  useEffect(() => {
    setMounted(true);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase(4);
      return;
    }

    setPlaying(true);

    const t: ReturnType<typeof setTimeout>[] = [
      // SVG animation total: 700ms delay + 2700ms = 3400ms; remove from DOM 200ms after
      setTimeout(() => setPlaying(false), 3600),
      setTimeout(() => setPhase(1), 4100), // アイコン — 700ms after beams clear
      setTimeout(() => setPhase(2), 4600), // ロゴ
      setTimeout(() => setPhase(3), 5000), // tagline + subtext
      setTimeout(() => setPhase(4), 5500), // CTA
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  // Esc key to skip
  useEffect(() => {
    if (!playing) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [playing]);

  const from = (p: ContentPhase) => phase >= p;

  const beamCls = (side: "l" | "r") =>
    `hero-beam hero-beam--${side}${playing ? " hero-beam--play" : ""}`;

  return (
    <section className="hero" aria-label="ヒーローセクション">

      {/* Subtle ambient aura — always present */}
      <div className="hero__aura" aria-hidden="true" />

      {/* Light ribbon SVG — mounted only while animation is running */}
      {playing && (
        <div className="hero__motion" aria-hidden="true">
          <svg
            viewBox="0 0 1040 600"
            width="100%"
            overflow="hidden"
            focusable="false"
            style={{ display: "block" }}
          >
            <defs>
              {/* ① hgLeft — Left beam core gradient (Spec §④) */}
              <linearGradient id="hgLeft" gradientUnits="userSpaceOnUse"
                x1="-120" y1="300" x2="720" y2="300">
                <stop offset="0%"   stopColor="#05D6C5" />
                <stop offset="50%"  stopColor="#38AAFF" />
                <stop offset="100%" stopColor="#4A9EFF" />
              </linearGradient>

              {/* ② hgRight — Right beam core gradient (Spec §④) */}
              <linearGradient id="hgRight" gradientUnits="userSpaceOnUse"
                x1="1160" y1="270" x2="320" y2="270">
                <stop offset="0%"   stopColor="#1D5FDB" />
                <stop offset="50%"  stopColor="#0E96C0" />
                <stop offset="100%" stopColor="#00C8B8" />
              </linearGradient>

              {/* ③ bloomGrad — Crossing bloom radial (Spec §⑤) */}
              <radialGradient id="bloomGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%"   stopColor="#FFFFFF" stopOpacity="0.55" />
                <stop offset="25%"  stopColor="#00D6C8" stopOpacity="0.30" />
                <stop offset="60%"  stopColor="#00D6C8" stopOpacity="0.10" />
                <stop offset="100%" stopColor="#00D6C8" stopOpacity="0.00" />
              </radialGradient>

              {/* ④ hfAura — Outer Glow filter (Spec §④ stdDeviation=14) */}
              <filter id="hfAura" x="-80%" y="-400%" width="260%" height="900%">
                <feGaussianBlur stdDeviation="14" />
              </filter>

              {/* ⑤ hfMid — Mid Glow filter (Spec §④ stdDeviation=4) */}
              <filter id="hfMid" x="-30%" y="-200%" width="160%" height="500%">
                <feGaussianBlur stdDeviation="4" />
              </filter>

              {/* ⑥ hfCore — Core Bloom filter (Spec §④ stdDeviation=2.5) */}
              <filter id="hfCore" x="-20%" y="-150%" width="140%" height="400%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* ── Left ribbon — 4 layers ── */}
            <path d={L_PATH} fill="none" stroke="#00D1C1"
              strokeWidth="60" strokeLinecap="round" strokeOpacity="0.08"
              pathLength="1" filter="url(#hfAura)" className={beamCls("l")} />
            <path d={L_PATH} fill="none" stroke="#00D1C1"
              strokeWidth="28" strokeLinecap="round" strokeOpacity="0.20"
              pathLength="1" filter="url(#hfMid)" className={beamCls("l")} />
            <path d={L_PATH} fill="none" stroke="url(#hgLeft)"
              strokeWidth="9" strokeLinecap="round"
              pathLength="1" filter="url(#hfCore)" className={beamCls("l")} />
            <path d={L_PATH} fill="none" stroke="#E0F8FF"
              strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.65"
              pathLength="1" className={beamCls("l")} />

            {/* ── Right ribbon — 4 layers (visual asymmetry: ~8% lighter) ── */}
            <path d={R_PATH} fill="none" stroke="#2563FF"
              strokeWidth="56" strokeLinecap="round" strokeOpacity="0.07"
              pathLength="1" filter="url(#hfAura)" className={beamCls("r")} />
            <path d={R_PATH} fill="none" stroke="#2563FF"
              strokeWidth="26" strokeLinecap="round" strokeOpacity="0.17"
              pathLength="1" filter="url(#hfMid)" className={beamCls("r")} />
            <path d={R_PATH} fill="none" stroke="url(#hgRight)"
              strokeWidth="8" strokeLinecap="round"
              pathLength="1" filter="url(#hfCore)" className={beamCls("r")} />
            <path d={R_PATH} fill="none" stroke="#E0F0FF"
              strokeWidth="2" strokeLinecap="round" strokeOpacity="0.58"
              pathLength="1" className={beamCls("r")} />

            {/* ── Crossing bloom at (520, 300) ── */}
            <circle
              cx="520" cy="300" r="28"
              fill="url(#bloomGrad)" filter="url(#hfBloom)"
              className={`hero-bloom${playing ? " hero-bloom--play" : ""}`}
            />
          </svg>
        </div>
      )}

      {/* Skip button — rendered only after hydration, while animation is live */}
      {mounted && playing && (
        <button
          type="button"
          onClick={skip}
          className="hero__skip"
          aria-label="アニメーションをスキップ"
        >
          スキップ →
        </button>
      )}

      {/* ── Main content ── */}
      <div className="hero__content container">

        {/* Phase 1: アイコン.png */}
        <div className="hero__icon-wrap">
          <Image
            src="/logo-icon.png"
            alt=""
            width={112}
            height={112}
            className="hero__logo-img"
            priority
            style={{
              opacity: from(1) ? 1 : 0,
              transform: from(1) ? "scale(1)" : "scale(0.96)",
              filter: from(1) ? "blur(0px)" : "blur(6px)",
              transition: from(1)
                ? "opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1), filter 0.7s cubic-bezier(0.22,1,0.36,1)"
                : "none",
            }}
          />
        </div>

        {/* Phase 2: ロゴ.png */}
        <div className="hero__wordmark-wrap">
          <Image
            src="/logo.png"
            alt="ENISHI-LAB"
            width={220}
            height={60}
            className="hero__logo"
            priority
            style={{
              opacity: from(2) ? 1 : 0,
              transform: from(2) ? "translateY(0)" : "translateY(8px)",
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
            opacity: from(3) ? 1 : 0,
            transform: from(3) ? "translateY(0)" : "translateY(10px)",
            transition: from(3)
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
            opacity: from(3) ? 1 : 0,
            transform: from(3) ? "translateY(0)" : "translateY(10px)",
            transition: from(3)
              ? "opacity 0.55s 0.08s ease-out, transform 0.55s 0.08s ease-out"
              : "none",
          }}
        >
          {subtext}
        </p>

        {/* Phase 4: CTA */}
        <div
          className="hero__cta-row"
          style={{
            opacity: from(4) ? 1 : 0,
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
