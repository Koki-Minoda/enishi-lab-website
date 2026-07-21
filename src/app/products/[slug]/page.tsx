import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProducts, getProduct } from "@/lib/content";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Not Found" };
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: `${product.name} | ENISHI-LAB`,
      description: product.description,
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return (
    <div className="container">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="パンくずリスト" style={{ paddingTop: "var(--space-8)" }}>
        <div className="breadcrumb__item">
          <Link href="/" className="breadcrumb__link">Home</Link>
          <span className="breadcrumb__separator" aria-hidden="true">›</span>
        </div>
        <div className="breadcrumb__item">
          <Link href="/products" className="breadcrumb__link">Products</Link>
          <span className="breadcrumb__separator" aria-hidden="true">›</span>
        </div>
        <div className="breadcrumb__item">
          <span className="breadcrumb__current" aria-current="page">
            {product.name}
          </span>
        </div>
      </nav>

      <div className="page-header">
        <div style={{ marginBottom: "var(--space-3)" }}>
          <span className={`badge badge--${product.status}`}>
            {product.statusLabel}
          </span>
        </div>
        <h1 className="page-header__title">{product.name}</h1>
        <p
          style={{
            fontSize: "var(--font-size-xl)",
            color: "var(--color-interactive)",
            fontWeight: "var(--font-weight-medium)",
            marginBottom: "var(--space-4)",
          }}
        >
          {product.tagline}
        </p>
        <p className="page-header__description">{product.description}</p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "var(--space-12)",
          alignItems: "start",
          paddingBottom: "var(--space-24)",
        }}
      >
        {/* Main content */}
        <div>
          {/* Philosophy */}
          <section aria-labelledby="philosophy-heading" style={{ marginBottom: "var(--space-12)" }}>
            <h2
              id="philosophy-heading"
              style={{
                fontSize: "var(--font-size-xl)",
                fontWeight: "var(--font-weight-bold)",
                marginBottom: "var(--space-4)",
                color: "var(--color-text-primary)",
              }}
            >
              設計の思想
            </h2>
            <p
              style={{
                fontSize: "var(--font-size-base)",
                color: "var(--color-text-secondary)",
                lineHeight: "var(--line-height-relaxed)",
              }}
            >
              {product.philosophy}
            </p>
          </section>

          {/* Features */}
          <section aria-labelledby="features-heading" style={{ marginBottom: "var(--space-12)" }}>
            <h2
              id="features-heading"
              style={{
                fontSize: "var(--font-size-xl)",
                fontWeight: "var(--font-weight-bold)",
                marginBottom: "var(--space-4)",
                color: "var(--color-text-primary)",
              }}
            >
              主な機能
            </h2>
            <ul
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-3)",
              }}
            >
              {product.features.map((feature, i) => (
                <li
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-3)",
                    fontSize: "var(--font-size-base)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      backgroundColor: "var(--color-interactive)",
                      flexShrink: 0,
                    }}
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Sidebar */}
        <aside>
          <div
            className="card"
            style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}
          >
            <div>
              <p
                style={{
                  fontSize: "var(--font-size-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  letterSpacing: "var(--letter-spacing-wider)",
                  textTransform: "uppercase",
                  color: "var(--color-text-tertiary)",
                  marginBottom: "var(--space-2)",
                }}
              >
                対象ユーザー
              </p>
              <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
                {product.targetUser}
              </p>
            </div>

            <hr className="divider" style={{ marginBlock: 0 }} />

            <div>
              <p
                style={{
                  fontSize: "var(--font-size-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  letterSpacing: "var(--letter-spacing-wider)",
                  textTransform: "uppercase",
                  color: "var(--color-text-tertiary)",
                  marginBottom: "var(--space-2)",
                }}
              >
                プラットフォーム
              </p>
              <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
                {product.platform.map((p) => (
                  <span key={p} className="product-card__platform-tag">
                    {p}
                  </span>
                ))}
              </div>
            </div>

            <hr className="divider" style={{ marginBlock: 0 }} />

            <div>
              <p
                style={{
                  fontSize: "var(--font-size-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  letterSpacing: "var(--letter-spacing-wider)",
                  textTransform: "uppercase",
                  color: "var(--color-text-tertiary)",
                  marginBottom: "var(--space-2)",
                }}
              >
                現在のステージ
              </p>
              <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
                {product.stage}
              </p>
            </div>

            <div style={{ marginTop: "var(--space-2)" }}>
              <Link href="/contact" className="btn btn--primary btn--full">
                お問い合わせ
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .product-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
