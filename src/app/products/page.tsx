import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/content";

export const metadata: Metadata = {
  title: "Products",
  description:
    "ENISHI-LABが開発するプロダクト一覧。Family Quest、MGX、ご縁ノート、くらし帳、子ども資産管理台帳。",
};

export default function ProductsPage() {
  const products = getProducts();
  const active = products.filter((p) => p.status === "active");
  const planning = products.filter((p) => p.status === "planning");
  const concept = products.filter((p) => p.status === "concept");

  return (
    <div className="container">
      <div className="page-header">
        <p className="page-header__eyebrow">Products</p>
        <h1 className="page-header__title">人間らしさを守るプロダクト</h1>
        <p className="page-header__description">
          縁・記憶・暮らし。私たちのすべてのプロダクトは、同じ哲学から生まれています。テクノロジーが人間らしさを奪うのではなく、守るために。
        </p>
      </div>

      {/* Active products */}
      {active.length > 0 && (
        <section aria-labelledby="active-heading" style={{ marginBottom: "var(--space-16)" }}>
          <h2
            id="active-heading"
            style={{
              fontSize: "var(--font-size-sm)",
              fontWeight: "var(--font-weight-medium)",
              letterSpacing: "var(--letter-spacing-wider)",
              textTransform: "uppercase",
              color: "var(--color-status-success)",
              marginBottom: "var(--space-6)",
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "var(--color-status-success)",
              }}
            />
            開発中
          </h2>
          <div className="grid-auto">
            {active.map((product) => (
              <ProductCardFull key={product.slug} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Planning products */}
      {planning.length > 0 && (
        <section aria-labelledby="planning-heading" style={{ marginBottom: "var(--space-16)" }}>
          <h2
            id="planning-heading"
            style={{
              fontSize: "var(--font-size-sm)",
              fontWeight: "var(--font-weight-medium)",
              letterSpacing: "var(--letter-spacing-wider)",
              textTransform: "uppercase",
              color: "var(--color-status-info)",
              marginBottom: "var(--space-6)",
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "var(--color-status-info)",
              }}
            />
            設計・計画中
          </h2>
          <div className="grid-auto">
            {planning.map((product) => (
              <ProductCardFull key={product.slug} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Concept products */}
      {concept.length > 0 && (
        <section aria-labelledby="concept-heading" style={{ marginBottom: "var(--space-16)" }}>
          <h2
            id="concept-heading"
            style={{
              fontSize: "var(--font-size-sm)",
              fontWeight: "var(--font-weight-medium)",
              letterSpacing: "var(--letter-spacing-wider)",
              textTransform: "uppercase",
              color: "var(--color-text-tertiary)",
              marginBottom: "var(--space-6)",
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "var(--color-text-tertiary)",
              }}
            />
            構想中
          </h2>
          <div className="grid-auto">
            {concept.map((product) => (
              <ProductCardFull key={product.slug} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductCardFull({
  product,
}: {
  product: ReturnType<typeof getProducts>[0];
}) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="product-card"
      style={{ textDecoration: "none" }}
      aria-label={`${product.name} の詳細を見る`}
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
  );
}
