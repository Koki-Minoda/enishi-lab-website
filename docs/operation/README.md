# Operation Manual — ENISHI-LAB Website

## 1. デプロイ

### 通常デプロイ
```bash
git push origin main
```
push to main で GitHub Actions が自動起動し、VPS へ rsync される。

Active workflow: [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml)

デプロイ後はGitHub ActionsのDeploy runが成功していることと、本番URLの主要ページがHTTP 200を返すことを確認する。

### ロールバック
```bash
git revert <commit> && git push origin main
```

---

## 2. GitHub Secrets / Variables

### Secrets（Settings → Secrets and variables → Actions → Secrets）

| 名前 | 内容 |
|------|------|
| VPS_HOST | VPS の IP またはホスト名 |
| VPS_USER | /var/www/enishi-lab を所有する SSH ユーザー名 |
| SSH_PRIVATE_KEY | ed25519 秘密鍵 |

### Variables（Settings → Secrets and variables → Actions → Variables）

| 名前 | 内容 |
|------|------|
| NEXT_PUBLIC_GA_MEASUREMENT_ID | GA4 の Measurement ID（例: G-XXXXXXXXXX） |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY | Cloudflare Turnstile のサイトキー（公開値） |
| NEXT_PUBLIC_CONTACT_API_URL    | Cloudflare Worker のエンドポイント URL |

**Secrets と Variables の違い:**
- Secrets: ログに出力されない機密値（SSH 鍵、APIキー等）
- Variables: 公開設定値。ログに出力されうるが環境ごとに差し替え可能

---

## 3. GA4 Measurement ID の登録手順

1. Google Analytics（https://analytics.google.com）にログイン
2. 対象プロパティの「管理」→「データストリーム」→「ウェブ」を選択
3. 「測定 ID」（`G-` から始まる文字列）をコピー
4. GitHub リポジトリ（`Koki-Minoda/enishi-lab-website`）を開く
5. Settings → Secrets and variables → Actions → **Variables** タブ
6. 「New repository variable」をクリック
7. Name: `NEXT_PUBLIC_GA_MEASUREMENT_ID` / Value: `G-XXXXXXXXXX` を入力して保存
8. 次回 push to main のビルドから自動的に反映される

**未設定時の動作:** GA4 スクリプトは出力されない（ビルドは正常に完了する）

---

## 4. コンテンツ更新

| ファイル | 内容 |
|----------|------|
| content/products.json | プロダクト情報 |
| content/live.json | Live ステータス・最近の活動 |
| content/journal/*.md | ジャーナル記事 |

更新後は通常デプロイと同じ手順（push to main）で反映される。

---

## 5. SEO 監視

| ツール | 確認タイミング |
|--------|---------------|
| Google Search Console | 月1回・インデックス状況確認 |
| PageSpeed Insights | 機能追加後 |
| curl での canonical 確認 | デプロイ後 |

```bash
curl -s https://enishi-lab.com/ | grep canonical
curl -s https://enishi-lab.com/ | grep "og:url"
```

---

## 6. 注意事項

- `/var/www/mgx-poker`、nginx 設定（`/etc/nginx/sites-available/mgx-poker`）には一切触れない
- rsync の対象は `/var/www/enishi-lab/` のみ

---

## 7. Cloudflare Worker（Contact フォーム）デプロイ手順

1. `cd worker && npm install`
2. `wrangler secret put TURNSTILE_SECRET`（Cloudflare Turnstile のシークレットキー）
3. `wrangler secret put RESEND_API_KEY`（Resend API キー）
4. `wrangler deploy`
5. 発行された Worker URL を GitHub Variables `NEXT_PUBLIC_CONTACT_API_URL` に設定
6. Cloudflare Turnstile ダッシュボードでサイトキーを取得し `NEXT_PUBLIC_TURNSTILE_SITE_KEY` に設定
7. 本番確認: `https://enishi-lab.com/contact/` でフォーム送信テスト
