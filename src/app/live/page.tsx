import type { Metadata } from "next";
import { getLiveData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Live",
  description:
    "ENISHI-LABの現在の活動状況。今何をしているか、各プロダクトのステータス、最近の活動を公開します。",
};

export default function LivePage() {
  const live = getLiveData();

  const statusColors: Record<string, string> = {
    active: "var(--color-status-success)",
    planning: "var(--color-status-info)",
    concept: "var(--color-text-tertiary)",
  };

  return (
    <div className="container">
      <div className="page-header">
        <p className="page-header__eyebrow">Live</p>
        <h1 className="page-header__title">今、何をしているか</h1>
        <p className="page-header__description">
          ENISHI-LABの現在の活動を、できる限りオープンに公開します。
        </p>
        <p
          style={{
            fontSize: "var(--font-size-sm)",
            color: "var(--color-text-tertiary)",
            marginTop: "var(--space-3)",
          }}
        >
          最終更新: {live.lastUpdated}
        </p>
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
        {/* Main column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-12)" }}>

          {/* Current Focus */}
          <section aria-labelledby="focus-heading">
            <h2
              id="focus-heading"
              style={{
                fontSize: "var(--font-size-xl)",
                fontWeight: "var(--font-weight-bold)",
                marginBottom: "var(--space-5)",
              }}
            >
              現在のフォーカス
            </h2>
            <div
              className="card"
              style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}
            >
              {live.currentFocus.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "var(--space-3)",
                    paddingBottom: i < live.currentFocus.length - 1 ? "var(--space-3)" : 0,
                    borderBottom:
                      i < live.currentFocus.length - 1
                        ? "1px solid var(--color-border-subtle)"
                        : "none",
                  }}
                >
                  <span
                    style={{
                      width: "24px",
                      height: "24px",
                      borderRadius: "50%",
                      backgroundColor: "var(--color-interactive-subtle)",
                      color: "var(--color-interactive)",
                      fontSize: "var(--font-size-xs)",
                      fontWeight: "var(--font-weight-bold)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <p
                    style={{
                      fontSize: "var(--font-size-base)",
                      color: "var(--color-text-secondary)",
                      lineHeight: "var(--line-height-relaxed)",
                    }}
                  >
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Product Status Board */}
          <section aria-labelledby="status-heading">
            <h2
              id="status-heading"
              style={{
                fontSize: "var(--font-size-xl)",
                fontWeight: "var(--font-weight-bold)",
                marginBottom: "var(--space-5)",
              }}
            >
              プロダクト ステータス
            </h2>
            <div className="status-board">
              {Object.entries(live.productStatus).map(([slug, product]) => (
                <div key={slug} className="status-item">
                  <div className="status-item__info">
                    <p className="status-item__name">{product.name}</p>
                    <p className="status-item__phase">{product.phase}</p>
                    <p className="status-item__detail">{product.detail}</p>
                    <p
                      style={{
                        fontSize: "var(--font-size-xs)",
                        color: "var(--color-text-tertiary)",
                        marginTop: "var(--space-2)",
                      }}
                    >
                      次のマイルストーン: {product.milestone}
                    </p>
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    <span className={`badge badge--${product.status}`}>
                      {product.statusLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Activity */}
          <section aria-labelledby="activity-heading">
            <h2
              id="activity-heading"
              style={{
                fontSize: "var(--font-size-xl)",
                fontWeight: "var(--font-weight-bold)",
                marginBottom: "var(--space-5)",
              }}
            >
              最近の活動
            </h2>
            <div className="timeline">
              {live.recentActivity.map((activity, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-item__dot" />
                  <div className="timeline-item__content">
                    <div className="timeline-item__meta">
                      <span className="timeline-item__date">{activity.date}</span>
                      <span className="timeline-item__product">{activity.product}</span>
                    </div>
                    <p className="timeline-item__text">{activity.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          {/* Next milestone card */}
          <div
            className="card"
            style={{
              borderLeft: "3px solid var(--color-interactive)",
              paddingLeft: "var(--space-5)",
            }}
          >
            <p
              style={{
                fontSize: "var(--font-size-xs)",
                fontWeight: "var(--font-weight-semibold)",
                letterSpacing: "var(--letter-spacing-wider)",
                textTransform: "uppercase",
                color: "var(--color-interactive)",
                marginBottom: "var(--space-2)",
              }}
            >
              次のマイルストーン
            </p>
            <p
              style={{
                fontSize: "var(--font-size-base)",
                fontWeight: "var(--font-weight-semibold)",
                marginBottom: "var(--space-2)",
              }}
            >
              {live.nextMilestone.label}
            </p>
            <p
              style={{
                fontSize: "var(--font-size-xs)",
                color: "var(--color-interactive)",
                marginBottom: "var(--space-3)",
              }}
            >
              目標: {live.nextMilestone.target}
            </p>
            <p
              style={{
                fontSize: "var(--font-size-sm)",
                color: "var(--color-text-secondary)",
                lineHeight: "var(--line-height-relaxed)",
              }}
            >
              {live.nextMilestone.description}
            </p>
          </div>

          {/* Update note */}
          <div
            className="card card--ghost"
            style={{
              fontSize: "var(--font-size-sm)",
              color: "var(--color-text-secondary)",
              lineHeight: "var(--line-height-relaxed)",
            }}
          >
            <p style={{ fontWeight: "var(--font-weight-medium)", marginBottom: "var(--space-2)" }}>
              更新について
            </p>
            <p>
              このページは CEO が手動で更新します。活動の透明性のために公開しています。
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
