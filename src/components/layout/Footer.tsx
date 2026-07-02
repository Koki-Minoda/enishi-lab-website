import Link from "next/link";

const FOOTER_LINKS = {
  Products: [
    { href: "/products/family-quest", label: "Family Quest" },
    { href: "/products/mgx", label: "MGX" },
    { href: "/products/goen-note", label: "ご縁ノート" },
    { href: "/products/kurashi-cho", label: "くらし帳" },
    { href: "/products/kodomo-shisan", label: "子ども資産管理台帳" },
  ],
  Company: [
    { href: "/about", label: "会社概要" },
    { href: "/philosophy", label: "思想" },
    { href: "/journal", label: "Journal" },
    { href: "/live", label: "Live" },
  ],
  Contact: [
    { href: "/contact", label: "お問い合わせ" },
  ],
};

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        borderTop: "1px solid var(--color-border-subtle)",
        backgroundColor: "var(--color-surface-elevated)",
        paddingTop: "var(--space-16)",
        paddingBottom: "var(--space-12)",
        marginTop: "auto",
      }}
      role="contentinfo"
    >
      <div className="container">
        {/* Top row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto auto auto",
            gap: "var(--space-12)",
            alignItems: "start",
            marginBottom: "var(--space-12)",
          }}
        >
          {/* Wordmark + tagline */}
          <div>
            <Link
              href="/"
              style={{
                fontSize: "var(--font-size-xl)",
                fontWeight: "var(--font-weight-bold)",
                letterSpacing: "0.04em",
                color: "var(--color-text-primary)",
                display: "inline-block",
                marginBottom: "var(--space-3)",
              }}
            >
              ENISHI
              <span style={{ color: "var(--color-interactive)" }}>-</span>
              LAB
            </Link>
            <p
              style={{
                fontSize: "var(--font-size-sm)",
                color: "var(--color-text-secondary)",
                lineHeight: "var(--line-height-relaxed)",
                maxWidth: "280px",
              }}
            >
              テクノロジーで、人間の縁・記憶・暮らしを豊かにする。
            </p>
          </div>

          {/* Link groups */}
          {Object.entries(FOOTER_LINKS).map(([group, items]) => (
            <div key={group}>
              <p
                style={{
                  fontSize: "var(--font-size-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  letterSpacing: "var(--letter-spacing-wider)",
                  textTransform: "uppercase",
                  color: "var(--color-text-tertiary)",
                  marginBottom: "var(--space-4)",
                }}
              >
                {group}
              </p>
              <ul style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                {items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="footer-link"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "var(--space-8)",
            borderTop: "1px solid var(--color-border-subtle)",
            gap: "var(--space-4)",
            flexWrap: "wrap",
          }}
        >
          <p
            style={{
              fontSize: "var(--font-size-xs)",
              color: "var(--color-text-tertiary)",
            }}
          >
            © {year} ENISHI-LAB. All rights reserved.
          </p>
          <div style={{ display: "flex", gap: "var(--space-4)" }}>
            <Link
              href="/llms.txt"
              style={{
                fontSize: "var(--font-size-xs)",
                color: "var(--color-text-tertiary)",
              }}
            >
              LLMs.txt
            </Link>
          </div>
        </div>
      </div>

    </footer>
  );
}
