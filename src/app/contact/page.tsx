import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "ENISHI-LABへのお問い合わせ。プロダクトのご質問、コラボレーションのご相談など、お気軽にご連絡ください。",
};

const CONTACT_TOPICS = [
  "プロダクトについてのご質問",
  "コラボレーション・パートナーシップ",
  "採用・キャリアに関するご相談",
  "メディア・取材のご依頼",
  "その他",
];

export default function ContactPage() {
  return (
    <div className="container">
      <div className="page-header">
        <p className="page-header__eyebrow">Contact</p>
        <h1 className="page-header__title">お問い合わせ</h1>
        <p className="page-header__description">
          プロダクトへのご質問、コラボレーションのご相談、採用に関するお問い合わせなど、お気軽にご連絡ください。3営業日以内にご返信します。
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "var(--space-16)",
          alignItems: "start",
          paddingBottom: "var(--space-24)",
        }}
      >
        {/* Form */}
        <div>
          <ContactForm />
          <p
            style={{
              fontSize: "var(--font-size-xs)",
              color: "var(--color-text-tertiary)",
              marginTop: "var(--space-2)",
            }}
          >
            送信することで
            <Link href="/privacy/" style={{ color: "var(--color-interactive)" }}>
              プライバシーポリシー
            </Link>
            に同意したものとします。
          </p>
        </div>

        {/* Sidebar info */}
        <aside style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          <div className="card">
            <p
              style={{
                fontSize: "var(--font-size-sm)",
                fontWeight: "var(--font-weight-semibold)",
                marginBottom: "var(--space-4)",
              }}
            >
              よくあるお問い合わせ
            </p>
            <ul
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-3)",
              }}
            >
              {CONTACT_TOPICS.map((topic) => (
                <li
                  key={topic}
                  style={{
                    fontSize: "var(--font-size-sm)",
                    color: "var(--color-text-secondary)",
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-2)",
                  }}
                >
                  <span
                    style={{
                      width: "5px",
                      height: "5px",
                      borderRadius: "50%",
                      backgroundColor: "var(--color-interactive)",
                      flexShrink: 0,
                    }}
                  />
                  {topic}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="card card--ghost"
            style={{
              fontSize: "var(--font-size-sm)",
              color: "var(--color-text-secondary)",
              lineHeight: "var(--line-height-relaxed)",
            }}
          >
            <p style={{ fontWeight: "var(--font-weight-medium)", marginBottom: "var(--space-2)" }}>
              返信について
            </p>
            <p>
              通常3営業日以内にご返信します。お急ぎの場合はその旨をお問い合わせ内容に記載してください。
            </p>
          </div>
        </aside>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .contact-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
