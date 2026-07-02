import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ページが見つかりません",
  description: "お探しのページは存在しないか、移動した可能性があります。",
  robots: {
    index: false,
    follow: false,
  },
};

/*
 * WIA §6-12: 404 IA
 * - 3 essential links: Home / Products / Journal
 * - CTA: Home へ戻る
 * - noindex (set in metadata.robots above)
 * - Soft 404 warning: do NOT show on pages that legitimately exist
 */

const RECOVERY_LINKS = [
  {
    href: "/",
    label: "ホーム",
    description: "ENISHI-LABのトップページへ",
  },
  {
    href: "/products",
    label: "Products",
    description: "プロダクト一覧を見る",
  },
  {
    href: "/journal",
    label: "Journal",
    description: "思想と記録を読む",
  },
];

export default function NotFound() {
  return (
    <div className="not-found">
      <div className="not-found__inner">
        <p
          className="not-found__code"
          role="text"
          aria-label="エラーコード 404"
        >
          404
        </p>
        <h1 className="not-found__title">ページが見つかりません</h1>
        <p className="not-found__description">
          お探しのページは存在しないか、移動・削除された可能性があります。
          URLをご確認いただくか、以下のリンクからお探しください。
        </p>

        <nav
          className="not-found__links"
          aria-label="サイト内ナビゲーション"
        >
          {RECOVERY_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="not-found__link"
            >
              <span
                aria-hidden="true"
                style={{ color: "var(--color-interactive)" }}
              >
                →
              </span>
              <span>
                <span style={{ fontWeight: "var(--font-weight-medium)" }}>
                  {link.label}
                </span>
                <span
                  style={{
                    marginLeft: "var(--space-2)",
                    fontSize: "var(--font-size-xs)",
                    color: "var(--color-text-tertiary)",
                  }}
                >
                  — {link.description}
                </span>
              </span>
            </Link>
          ))}
        </nav>

        <Link href="/" className="btn btn--primary">
          ホームへ戻る
        </Link>
      </div>
    </div>
  );
}
