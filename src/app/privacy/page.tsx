import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "ENISHI-LABのプライバシーポリシー。個人情報の取り扱いについて説明します。",
  robots: { index: false },
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-semibold)",
  marginBottom: "var(--space-3)",
};

const sectionBodyStyle: React.CSSProperties = {
  fontSize: "var(--font-size-sm)",
  color: "var(--color-text-secondary)",
  lineHeight: "var(--line-height-relaxed)",
};

export default function PrivacyPage() {
  return (
    <div className="container">
      <div className="page-header">
        <p className="page-header__eyebrow">Privacy Policy</p>
        <h1 className="page-header__title">プライバシーポリシー</h1>
        <p className="page-header__description">
          ENISHI-LAB（運営: Koki Minoda、以下「当方」といいます）は、個人情報の保護に関する法律（APPI）およびその他関係法令を遵守し、個人情報を以下のとおり取り扱います。
        </p>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-10)",
          maxWidth: "720px",
          paddingBottom: "var(--space-24)",
        }}
      >
        <section>
          <h2 style={sectionTitleStyle}>1. 収集する個人情報</h2>
          <p style={sectionBodyStyle}>
            当方は、お問い合わせフォームを通じて、氏名、メールアドレス、お問い合わせ内容を取得します。
          </p>
        </section>

        <section>
          <h2 style={sectionTitleStyle}>2. 利用目的</h2>
          <p style={sectionBodyStyle}>
            取得した個人情報は、お問い合わせへの返信のためにのみ利用し、それ以外の目的には利用しません。
          </p>
        </section>

        <section>
          <h2 style={sectionTitleStyle}>3. 第三者提供</h2>
          <p style={sectionBodyStyle}>
            当方は、法令に基づく場合を除き、ご本人の同意なく個人情報を第三者に提供しません。
          </p>
        </section>

        <section>
          <h2 style={sectionTitleStyle}>4. 個人情報の取り扱いの委託</h2>
          <p style={sectionBodyStyle}>
            お問い合わせフォームのメール送信処理には、Resend Inc.（米国）のサービスを利用しています。委託先は、日本の個人情報保護法と同等の水準の個人情報保護措置を講じています。
          </p>
        </section>

        <section>
          <h2 style={sectionTitleStyle}>5. 保管期間</h2>
          <p style={sectionBodyStyle}>
            お問い合わせに関する個人情報は、対応完了後1年間保管し、その後速やかに削除します。
          </p>
        </section>

        <section>
          <h2 style={sectionTitleStyle}>6. 開示・訂正・削除の請求</h2>
          <p style={sectionBodyStyle}>
            ご本人からの個人情報の開示・訂正・削除のご請求は、
            <a
              href="mailto:fireflower.hirona.luv@gmail.com"
              style={{ color: "var(--color-interactive)" }}
            >
              fireflower.hirona.luv@gmail.com
            </a>
            宛にメールにてお申し出ください。ご本人確認のうえ、法令に従い速やかに対応します。
          </p>
        </section>

        <section>
          <h2 style={sectionTitleStyle}>7. Cookie・アクセス解析</h2>
          <p style={sectionBodyStyle}>
            当サイトでは、サイトの利用状況を把握するために Google Analytics 4 を利用しています。Google Analytics はCookieを使用してデータを収集しますが、個人を特定する情報は含まれません。データの収集・処理の仕組みについては、Google のプライバシーポリシーをご確認ください。
          </p>
        </section>

        <section>
          <h2 style={sectionTitleStyle}>8. お問い合わせ</h2>
          <p style={sectionBodyStyle}>
            本ポリシーに関するお問い合わせは、
            <Link href="/contact/" style={{ color: "var(--color-interactive)" }}>
              お問い合わせフォーム
            </Link>
            よりご連絡ください。
          </p>
        </section>

        <section>
          <p style={{ ...sectionBodyStyle, color: "var(--color-text-tertiary)" }}>
            制定日: 2026年7月5日
            <br />
            最終更新日: 2026年7月5日
            <br />
            事業者: ENISHI-LAB（運営: Koki Minoda）
          </p>
        </section>
      </div>
    </div>
  );
}
