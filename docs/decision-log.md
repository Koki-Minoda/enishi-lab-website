# Decision Log — ENISHI-LAB Website

## Template

```
DL-XXX

Status:      Active | Superseded by DL-XXX | Deprecated
Date:        YYYY-MM-DD
Owner:

Decision:

Reason:

Alternatives Considered:

Impact:

Affected Files:

Related Sprint:

Related ADR:

Reversible:

Notes:
```

---

## DL-001

Status: Active
Date: 2026-07-04
Owner: 不明

Decision:
ENISHI-LAB 公式サイトの正を Astro 版から Next.js リニューアル版へ切り替えた。

Reason:
リニューアル版を正式公開するため。Next.js 側で canonical / og:url / 日本語表示 / sitemap / robots が正常であることをローカル `out/index.html` および本番 HTML で確認済み。

Alternatives Considered:
不明

Impact:
`origin/main` と本番サイト（https://enishi-lab.com）は Next.js リニューアル版を正とする。Astro 版は旧版として扱う。

Affected Files:

- src/app/page.tsx
  - alternates.canonical を追加（metadataBase 単体では canonical が出力されないため）

- docs/decision-log.md
  - DL-001 を追加

- C:\projects\enishi-lab-website（Astro 版ローカル）
  - origin/main から切り離され旧版扱いに

Related Sprint: N/A（Sprint B 開始前の Carry-over タスクとして処理）

Related ADR: N/A

Reversible:
Yes。Astro 版ローカル（C:\projects\enishi-lab-website）が残っているため、`git push origin main --force` で復元可能。

Notes:
- Learning Capture: Next.js の metadataBase 単体では canonical は出力されない。alternates.canonical を各ページの metadata に明示する必要がある。
- Observation: 同一 GitHub remote を複数のローカルプロジェクトが共有している場合、force push によって正の実装が入れ替わるリスクがある。README または運用手順書への明記を推奨。
