import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/layout/Hero";
import { getProducts, getLiveData, getJournalArticles, formatDate } from "@/lib/content";

export const metadata: Metadata = {
  title: "ENISHI-LAB — テクノロジーで、人間らしさを守る。",
  description:
    "Family Quest、MGX、ご縁ノートなど、人間らしい時間を取り戻すためのプロダクトを作る会社、ENISHI-LABのホームページ。",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const products = getProducts();
  const live = getLiveData();
  const articles = getJournalArticles().slice(0, 3);
  const activeProduct = products.find((p) => p.status === "active");

  return (
    <>
      {/* Q1: Who are we — Hero */}
      <Hero />

      {/* Q2: What we make — Products Summary */}
      <section className="section" aria-labelledby="products-heading">
        <div className="container">
          <div className="section__header">
            <p className="section__eyebrow">Products</p>
            <h2 id="products-heading" className="section__title">
              人間らしさを守るプロダクト
            </h2>
            <p className="section__description">
              縁・記憶・暮らし。私たちのプロダクトは、デジタルの力で、あなたの大切なものを守るために設計されています。
            </p>
          </div>

          <div className="grid-auto" style={{ marginBottom: "var(--space-8)" }}>
            {products.map((product) => (
              <Link
                key={product.slug}
                href={`/products/${product.slug}`}
                className="product-card"
                style={{ textDecoration: "none" }}
              >
                <div className="product-card__badge">
                  <span className={`badge badge--${product.status}`}>
                    {product.statusLabel}
                  </span>
                </div>
                <h3 className="product-card__name">{product.name}</h3>
                <p className="product-card__tagline">{product.tagline}</p>
                <p className="product-card__description">{product.description}</p>
                <div className="product-card__footer">
                  <div className="product-card__platform">
                    {product.platform.map((p) => (
                      <span key={p} className="product-card__platform-tag">
                        {p}
                      </span>
                    ))}
                  </div>
                  <span
                    style={{
                      fontSize: "var(--font-size-sm)",
                      color: "var(--color-interactive)",
                      fontWeight: "var(--font-weight-medium)",
                    }}
                  >
                    詳細 →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div style={{ textAlign: "center" }}>
            <Link href="/products" className="btn btn--secondary">
              すべてのプロダクトを見る
            </Link>
          </div>
        </div>
      </section>

      <hr className="divider" />

      {/* Q3: How we work now — Live Status Snippet */}
      <section className="section section--sm" aria-labelledby="live-heading">
        <div className="container">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "var(--space-12)",
              alignItems: "start",
            }}
          >
            <div>
              <p className="section__eyebrow">Live</p>
              <h2 id="live-heading" className="section__title">
                今、何をしているか
              </h2>
              <p className="section__description">
                ENISHI-LABの現在の活動を公開します。
              </p>
              <div style={{ marginTop: "var(--space-6)" }}>
                <p
                  style={{
                    fontSize: "var(--font-size-xs)",
                    color: "var(--color-text-tertiary)",
                    marginBottom: "var(--space-2)",
                    letterSpacing: "var(--letter-spacing-wide)",
                    textTransform: "uppercase",
                  }}
                >
                  現在のフォーカス
                </p>
                <ul
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "var(--space-2)",
                  }}
                >
                  {live.currentFocus.map((focus, i) => (
                    <li
                      key={i}
                      style={{
                        fontSize: "var(--font-size-sm)",
                        color: "var(--color-text-secondary)",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "var(--space-2)",
                      }}
                    >
                      <span
                        style={{
                          color: "var(--color-interactive)",
                          marginTop: "2px",
                          flexShrink: 0,
                        }}
                      >
                        ›
                      </span>
                      {focus}
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ marginTop: "var(--space-6)" }}>
                <Link href="/live" className="btn btn--ghost btn--sm">
                  詳細を見る →
                </Link>
              </div>
            </div>

            {/* Recent activity snippet */}
            <div>
              <p
                style={{
                  fontSize: "var(--font-size-xs)",
                  color: "var(--color-text-tertiary)",
                  marginBottom: "var(--space-4)",
                  letterSpacing: "var(--letter-spacing-wide)",
                  textTransform: "uppercase",
                }}
              >
                最近の活動
              </p>
              <div className="timeline">
                {live.recentActivity.slice(0, 3).map((activity, i) => (
                  <div key={i} className="timeline-item">
                    <div className="timeline-item__dot" />
                    <div className="timeline-item__content">
                      <div className="timeline-item__meta">
                        <span className="timeline-item__date">
                          {activity.date}
                        </span>
                        <span className="timeline-item__product">
                          {activity.product}
                        </span>
                      </div>
                      <p className="timeline-item__text">{activity.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <hr className="divider" />

      {/* Q4: Journal Preview */}
      <section className="section" aria-labelledby="journal-heading">
        <div className="container">
          <div className="section__header">
            <p className="section__eyebrow">Journal</p>
            <h2 id="journal-heading" className="section__title">
              思想と記録
            </h2>
            <p className="section__description">
              設計の背景、技術の選択、そして「なぜ作るか」。私たちの考えを記録します。
            </p>
          </div>

          <div className="grid-3" style={{ marginBottom: "var(--space-8)" }}>
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/journal/${article.slug}`}
                className="article-card"
                style={{ textDecoration: "none" }}
              >
                <div className="article-card__meta">
                  <span className="article-card__category">{article.category}</span>
                  <span className="article-card__date">
                    {formatDate(String(article.date))}
                  </span>
                </div>
                <h3 className="article-card__title">{article.title}</h3>
                <p className="article-card__description">{article.description}</p>
                <span className="article-card__link">読む →</span>
              </Link>
            ))}
          </div>

          <div style={{ textAlign: "center" }}>
            <Link href="/journal" className="btn btn--secondary">
              すべての記事を見る
            </Link>
          </div>
        </div>
      </section>

      {/* Q5: Contact CTA */}
      <section
        aria-labelledby="cta-heading"
        style={{
          backgroundColor: "var(--color-surface-elevated)",
          borderTop: "1px solid var(--color-border-subtle)",
          borderBottom: "1px solid var(--color-border-subtle)",
        }}
      >
        <div
          className="container"
          style={{
            paddingBlock: "var(--space-24)",
            textAlign: "center",
          }}
        >
          <p className="section__eyebrow">Contact</p>
          <h2
            id="cta-heading"
            style={{
              fontSize: "var(--font-size-3xl)",
              fontWeight: "var(--font-weight-bold)",
              lineHeight: "var(--line-height-heading)",
              marginBottom: "var(--space-4)",
            }}
          >
            一緒に作りませんか
          </h2>
          <p
            style={{
              fontSize: "var(--font-size-lg)",
              color: "var(--color-text-secondary)",
              marginBottom: "var(--space-8)",
              maxWidth: "480px",
              marginInline: "auto",
            }}
          >
            プロダクトへのご質問、コラボレーションのご相談、採用に関するお問い合わせなど、お気軽にご連絡ください。
          </p>
          <Link href="/contact" className="btn btn--primary btn--lg">
            お問い合わせ
          </Link>
        </div>
      </section>
    </>
  );
}
