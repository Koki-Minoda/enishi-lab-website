# Decision Log — ENISHI-LAB Website

---

## DL-001 · 2026-07-04

**Decision:**
ENISHI-LAB公式サイトの正を Astro 版から Next.js リニューアル版へ切り替えた。

**Reason:**
リニューアル版を正式公開するため。Next.js 側で canonical / og:url / 日本語表示 / sitemap / robots が正常であることをローカル `out/index.html` および本番HTMLで確認済み。

**Impact:**
`origin/main` と本番サイト（https://enishi-lab.com）は Next.js リニューアル版を正とする。Astro 版は旧版として扱う。

**Reversible:**
Yes。Astro 版ローカル（`C:\projects\enishi-lab-website`）が残っているため、必要なら再度 force push で戻せる。

**Learning Capture:**
Next.js の `metadataBase` 単体では `<link rel="canonical">` は出力されない。`alternates: { canonical: "/" }` を各ページの metadata に明示する必要がある。

**Observation:**
同一 GitHub remote を複数のローカルプロジェクトが共有している場合、force push によって正の実装が入れ替わるリスクがある。今回は Astro 版と Next.js 版が同一 remote（`Koki-Minoda/enishi-lab-website`）を指していたため、前セッションの Next.js push が Astro 版の main を上書きし、本番に旧ビルドが残る問題が発生した。

**Recommendation:**
今後は Website の正リポジトリ・旧版・リニューアル版の関係を README または運用手順書に明記する。
