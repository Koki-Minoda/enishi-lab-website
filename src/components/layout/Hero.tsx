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
  "M -120 330 C 160 300, 360 230, 520 300 C 600 345, 650 360, 720 345";
const R_PATH =
  "M 1160 270 C 840 300, 660 370, 520 300 C 450 255, 390 240, 320 255";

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
      // SVG animation is 3 s; remove from DOM 600 ms after it ends (already transparent)
      setTimeout(() => setPlaying(false), 3600),
      // Content reveal after the 300 ms void following the ribbons
      setTimeout(() => setPhase(1), 3300), // アイコン
      setTimeout(() => setPhase(2), 3700), // ロゴ
      setTimeout(() => setPhase(3), 3950), // tagline + subtext
      setTimeout(() => setPhase(4), 4200), // CTA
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
              {/* Left beam gradient: teal → sky-blue */}
              <linearGradient
                id="hgL"
                gradientUnits="userSpaceOnUse"
                x1="-120" y1="330"
                x2="720"  y2="345"
              >
                <stop offset="0%"   stopColor="#00D1C1" />
                <stop offset="60%"  stopColor="#4A9EFF" />
                <stop offset="100%" stopColor="#4A9EFF" />
              </linearGradient>

              {/* Right beam gradient: blue → teal */}
              <linearGradient
                id="hgR"
                gradientUnits="userSpaceOnUse"
                x1="1160" y1="270"
                x2="320"  y2="255"
              >
                <stop offset="0%"   stopColor="#2563FF" />
                <stop offset="60%"  stopColor="#00D1C1" />
                <stop offset="100%" stopColor="#00D1C1" />
              </linearGradient>

              {/* Outer glow filter — large Gaussian blur */}
              <filter id="hfO" x="-60%" y="-200%" width="220%" height="500%">
                <feGaussianBlur stdDeviation="10" />
              </filter>

              {/* Core bloom filter — slight glow around the bright centre line */}
              <filter id="hfC" x="-25%" y="-120%" width="150%" height="340%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* ── Left ribbon ── */}

            {/* outer glow: wide + blurry */}
            <path
              d={L_PATH}
              fill="none"
              stroke="#00D1C1"
              strokeWidth="44"
              strokeLinecap="round"
              strokeOpacity="0.13"
              pathLength="1"
              filter="url(#hfO)"
              className={beamCls("l")}
            />

            {/* core: gradient with soft bloom */}
            <path
              d={L_PATH}
              fill="none"
              stroke="url(#hgL)"
              strokeWidth="12"
              strokeLinecap="round"
              pathLength="1"
              filter="url(#hfC)"
              className={beamCls("l")}
            />

            {/* ── Right ribbon ── */}

            {/* outer glow */}
            <path
              d={R_PATH}
              fill="none"
              stroke="#2563FF"
              strokeWidth="44"
              strokeLinecap="round"
              strokeOpacity="0.13"
              pathLength="1"
              filter="url(#hfO)"
              className={beamCls("r")}
            />

            {/* core */}
            <path
              d={R_PATH}
              fill="none"
              stroke="url(#hgR)"
              strokeWidth="12"
              strokeLinecap="round"
              pathLength="1"
              filter="url(#hfC)"
              className={beamCls("r")}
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
