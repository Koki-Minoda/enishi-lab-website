# ENISHI-LAB Website

ENISHI-LAB公式サイトの本番ソースです。現在の正本はNext.js版で、`main`へのpushを起点に静的出力をVPSへデプロイします。

## Current implementation

- Next.js `15.5.18` / React 18 / TypeScript
- App Router + static export
- Products: `content/products.json`
- Live status: `content/live.json`
- Journal: `content/journal/*.md`
- Contact: Cloudflare Turnstile + Cloudflare Worker
- SEO: metadata、canonical、OGP、manifest、sitemap、robots、`llms.txt`
- Production: [https://enishi-lab.com](https://enishi-lab.com)

## Local development

CIと同じNode.js 20を使用してください。

```bash
npm ci
npm run dev
```

品質確認:

```bash
npm run lint
npm run build
```

`npm run build`は静的成果物を`out/`へ生成します。

## Deployment

`main`へのpushで[Deploy workflow](.github/workflows/deploy.yml)が起動し、`out/`を`/var/www/enishi-lab/`へ同期します。必要なSecrets、Variables、ロールバック、Contact Workerの運用は[Operation Manual](docs/operation/README.md)を参照してください。

直近で確認済みの本番デプロイ:

- GitHub Actions run `29836322144`: SUCCESS
- Source commit: `612af7c7bf0b0a1cac2779fbeea301f75e353358`

## Repository map

```text
src/app/              routes and metadata
src/components/       shared UI and contact form
src/lib/              content loaders
src/styles/           global styles and design tokens
content/              products, live status, journal
public/               public assets and crawler files
worker/               contact form Cloudflare Worker
docs/operation/       deployment and operations runbook
docs/roadmap.md        current release objective
```

## Roadmap

Current release and its Done Conditions are tracked in [docs/roadmap.md](docs/roadmap.md). Architectural and operational decisions are recorded in [docs/decision-log.md](docs/decision-log.md).
