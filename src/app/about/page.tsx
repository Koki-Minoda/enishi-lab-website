import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";

export const metadata: Metadata = {
  title: "About",
  description:
    "ENISHI-LABの会社概要。Mission・Vision・Values、そして私たちが目指すもの。",
};

const VALUES = [
  {
    title: "人間らしさを守る",
    body: "テクノロジーは手段だ。目的は、人が人らしくある時間を守ることにある。効率化のための効率化は、私たちの目指すものではない。",
  },
  {
    title: "縁を大切にする",
    body: "人と人の縁、物と人の縁、時間と記憶の縁。私たちは、縁が偶然ではなく意志によって育てられると信じている。",
  },
  {
    title: "誠実に作る",
    body: "速く作ることより、正しく作ることを優先する。設計書を作り、Amendment Process を経て、証拠に基づいて改善する。",
  },
  {
    title: "オープンに記録する",
    body: "活動を公開し、思想を記録し、失敗も学びも残す。この透明性が、信頼の基盤になる。",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Company overview */}
      <div className="container">
        <div className="page-header">
          <p className="page-header__eyebrow">About</p>
          <h1 className="page-header__title">ENISHI-LABについて</h1>
          <p className="page-header__description">
            人間の縁・記憶・暮らしを豊かにする、日本のプロダクトスタジオです。
          </p>
        </div>

        {/* Mission / Vision / Values */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "var(--space-8)",
            marginBottom: "var(--space-16)",
          }}
        >
          <div className="card">
            <p
              style={{
                fontSize: "var(--font-size-xs)",
                fontWeight: "var(--font-weight-semibold)",
                letterSpacing: "var(--letter-spacing-wider)",
                textTransform: "uppercase",
                color: "var(--color-interactive)",
                marginBottom: "var(--space-3)",
              }}
            >
              Mission
            </p>
            <p
              style={{
                fontSize: "var(--font-size-xl)",
                fontWeight: "var(--font-weight-bold)",
                lineHeight: "var(--line-height-heading)",
                letterSpacing: "var(--letter-spacing-ja-head)",
              }}
            >
              テクノロジーで人間の縁・記憶・暮らしを豊かにする
            </p>
          </div>

          <div className="card">
            <p
              style={{
                fontSize: "var(--font-size-xs)",
                fontWeight: "var(--font-weight-semibold)",
                letterSpacing: "var(--letter-spacing-wider)",
                textTransform: "uppercase",
                color: "var(--color-interactive)",
                marginBottom: "var(--space-3)",
              }}
            >
              Vision
            </p>
            <p
              style={{
                fontSize: "var(--font-size-xl)",
                fontWeight: "var(--font-weight-bold)",
                lineHeight: "var(--line-height-heading)",
                letterSpacing: "var(--letter-spacing-ja-head)",
              }}
            >
              日本の家族の暮らしに根ざしたプロダクトを作り続ける
            </p>
          </div>
        </div>

        {/* Values */}
        <section aria-labelledby="values-heading" style={{ marginBottom: "var(--space-16)" }}>
          <div className="section__header">
            <p className="section__eyebrow">Values</p>
            <h2 id="values-heading" className="section__title">
              私たちが大切にすること
            </h2>
          </div>
          <div className="grid-2">
            {VALUES.map((value) => (
              <div key={value.title} className="card">
                <h3
                  style={{
                    fontSize: "var(--font-size-lg)",
                    fontWeight: "var(--font-weight-bold)",
                    letterSpacing: "var(--letter-spacing-ja-head)",
                    marginBottom: "var(--space-3)",
                  }}
                >
                  {value.title}
                </h3>
                <p
                  style={{
                    fontSize: "var(--font-size-base)",
                    color: "var(--color-text-secondary)",
                    lineHeight: "var(--line-height-relaxed)",
                  }}
                >
                  {value.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Company info */}
        <section aria-labelledby="info-heading" style={{ marginBottom: "var(--space-24)" }}>
          <div className="section__header">
            <p className="section__eyebrow">Company Info</p>
            <h2 id="info-heading" className="section__title">
              会社情報
            </h2>
          </div>
          <dl
            className="card"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 2fr",
              gap: "0 var(--space-8)",
            }}
          >
            {[
              ["社名", "ENISHI-LAB"],
              ["設立", "2024年"],
              ["所在地", "日本"],
              ["事業内容", "プロダクト開発・デザインシステム構築"],
              ["現在のプロダクト", "Family Quest / MGX / ご縁ノート / くらし帳 / 子ども資産管理台帳"],
            ].map(([label, value]) => (
              <Fragment key={label}>
                <dt
                  style={{
                    fontSize: "var(--font-size-sm)",
                    color: "var(--color-text-tertiary)",
                    fontWeight: "var(--font-weight-medium)",
                    paddingBlock: "var(--space-3)",
                    borderBottom: "1px solid var(--color-border-subtle)",
                  }}
                >
                  {label}
                </dt>
                <dd
                  style={{
                    fontSize: "var(--font-size-sm)",
                    color: "var(--color-text-secondary)",
                    paddingBlock: "var(--space-3)",
                    borderBottom: "1px solid var(--color-border-subtle)",
                  }}
                >
                  {value}
                </dd>
              </Fragment>
            ))}
          </dl>
        </section>

        {/* CTA */}
        <div
          style={{
            textAlign: "center",
            paddingBottom: "var(--space-24)",
          }}
        >
          <p
            style={{
              color: "var(--color-text-secondary)",
              marginBottom: "var(--space-6)",
            }}
          >
            私たちの思想についてはPhilosophyページをご覧ください
          </p>
          <div style={{ display: "flex", gap: "var(--space-4)", justifyContent: "center" }}>
            <Link href="/philosophy" className="btn btn--secondary">
              思想を読む
            </Link>
            <Link href="/contact" className="btn btn--primary">
              お問い合わせ
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
