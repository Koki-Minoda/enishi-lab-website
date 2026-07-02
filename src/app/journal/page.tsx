import type { Metadata } from "next";
import Link from "next/link";
import { getJournalArticles, formatDate } from "@/lib/content";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "ENISHI-LABのJournal。設計の思想、技術の記録、「なぜ作るか」を綴ります。",
};

export default function JournalPage() {
  const articles = getJournalArticles();

  const categories = Array.from(new Set(articles.map((a) => a.category)));

  return (
    <div className="container">
      <div className="page-header">
        <p className="page-header__eyebrow">Journal</p>
        <h1 className="page-header__title">思想と記録</h1>
        <p className="page-header__description">
          設計の背景、技術の選択、哲学。ENISHI-LABの考えを記録します。
        </p>
      </div>

      {/* Category filter (no search — <20 articles per WIA §6-6) */}
      {categories.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: "var(--space-2)",
            flexWrap: "wrap",
            marginBottom: "var(--space-8)",
          }}
          role="list"
          aria-label="カテゴリ"
        >
          {categories.map((cat) => (
            <span
              key={cat}
              role="listitem"
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "var(--space-1) var(--space-3)",
                backgroundColor: "var(--color-surface-elevated)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-full)",
                fontSize: "var(--font-size-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--color-text-secondary)",
                letterSpacing: "var(--letter-spacing-wide)",
              }}
            >
              {cat}
            </span>
          ))}
        </div>
      )}

      {articles.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "var(--space-24) var(--space-8)",
            color: "var(--color-text-tertiary)",
          }}
          role="status"
        >
          <p>まだ記事がありません。</p>
        </div>
      ) : (
        <div className="grid-3" style={{ paddingBottom: "var(--space-24)" }}>
          {articles.map((article) => (
            <Link
              key={article.slug}
              href={`/journal/${article.slug}`}
              className="article-card"
              style={{ textDecoration: "none" }}
              aria-label={`${article.title} を読む`}
            >
              <div className="article-card__meta">
                <span className="article-card__category">{article.category}</span>
                <span className="article-card__date">
                  {formatDate(String(article.date))}
                </span>
              </div>
              <h2 className="article-card__title">{article.title}</h2>
              <p className="article-card__description">{article.description}</p>
              <span className="article-card__link">読む →</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
