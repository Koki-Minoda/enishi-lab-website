import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getJournalArticles, getJournalArticle, formatDate } from "@/lib/content";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = getJournalArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getJournalArticle(slug);
  if (!article) return { title: "Not Found" };
  return {
    title: article.title,
    description: article.description,
    openGraph: {
      title: `${article.title} | ENISHI-LAB Journal`,
      description: article.description,
      type: "article",
      publishedTime: String(article.date),
      authors: [article.author],
    },
  };
}

export default async function JournalArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getJournalArticle(slug);
  if (!article) notFound();

  return (
    <div className="container container--narrow">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="パンくずリスト" style={{ paddingTop: "var(--space-8)" }}>
        <div className="breadcrumb__item">
          <Link href="/" className="breadcrumb__link">Home</Link>
          <span className="breadcrumb__separator" aria-hidden="true">›</span>
        </div>
        <div className="breadcrumb__item">
          <Link href="/journal" className="breadcrumb__link">Journal</Link>
          <span className="breadcrumb__separator" aria-hidden="true">›</span>
        </div>
        <div className="breadcrumb__item">
          <span className="breadcrumb__current" aria-current="page">
            {article.title}
          </span>
        </div>
      </nav>

      <article
        style={{ paddingBlock: "var(--space-12) var(--space-24)" }}
        itemScope
        itemType="https://schema.org/Article"
      >
        {/* Article header */}
        <header style={{ marginBottom: "var(--space-10)" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-3)",
              marginBottom: "var(--space-4)",
            }}
          >
            <span className="article-card__category">{article.category}</span>
            <span className="article-card__date">
              <time dateTime={String(article.date)} itemProp="datePublished">
                {formatDate(String(article.date))}
              </time>
            </span>
          </div>

          <h1
            style={{
              fontSize: "var(--font-size-4xl)",
              fontWeight: "var(--font-weight-bold)",
              lineHeight: "var(--line-height-heading)",
              letterSpacing: "var(--letter-spacing-ja-head)",
              marginBottom: "var(--space-4)",
            }}
            itemProp="headline"
          >
            {article.title}
          </h1>

          <p
            style={{
              fontSize: "var(--font-size-lg)",
              color: "var(--color-text-secondary)",
              lineHeight: "var(--line-height-relaxed)",
              marginBottom: "var(--space-6)",
            }}
          >
            {article.description}
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-3)",
              paddingTop: "var(--space-4)",
              borderTop: "1px solid var(--color-border-subtle)",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                backgroundColor: "var(--color-interactive-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "var(--font-size-sm)",
                color: "var(--color-interactive)",
                fontWeight: "var(--font-weight-semibold)",
              }}
              aria-hidden="true"
            >
              {article.author[0]}
            </div>
            <span
              style={{
                fontSize: "var(--font-size-sm)",
                color: "var(--color-text-secondary)",
              }}
              itemProp="author"
            >
              {article.author}
            </span>
          </div>
        </header>

        {/* Article body */}
        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: article.content }}
          itemProp="articleBody"
        />

        {/* Footer nav */}
        <footer
          style={{
            marginTop: "var(--space-16)",
            paddingTop: "var(--space-8)",
            borderTop: "1px solid var(--color-border-subtle)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "var(--space-4)",
          }}
        >
          <Link
            href="/journal"
            className="btn btn--ghost btn--sm"
          >
            ← Journalへ戻る
          </Link>
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            {article.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: "var(--font-size-xs)",
                  padding: "var(--space-1) var(--space-2)",
                  backgroundColor: "var(--color-surface-elevated)",
                  border: "1px solid var(--color-border-subtle)",
                  borderRadius: "var(--radius-sm)",
                  color: "var(--color-text-tertiary)",
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        </footer>
      </article>
    </div>
  );
}
