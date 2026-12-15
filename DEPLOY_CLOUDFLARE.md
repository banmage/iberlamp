# Iberlamp — Cloudflare 部署说明

本网站是纯静态站点（HTML/CSS/JS，无后端），通过 **Cloudflare Workers Static Assets** 发布，无需 Worker 脚本。

## 目录约定

- 源文件：项目根目录（`index.html`、`en/`、`zh/`、`assets/`）
- 部署时只上传对外访问所需文件；`.git`、`tools/`、`i18n/`、`*.md`、`*.docx`、`*.pdf` 等不参与部署
- `deploy-cloudflare.sh` 会自动把网页文件复制到 `dist/` 并部署

## 正式部署（长期有效）

1. 安装并登录 wrangler：
   ```bash
   npx wrangler@4 login
   ```
2. 执行部署脚本：
   ```bash
   ./deploy-cloudflare.sh
   ```
   或在 CI 中用 API Token：
   ```bash
   CLOUDFLARE_API_TOKEN=xxxx ./deploy-cloudflare.sh
   ```

部署成功后会得到一个 `https://<worker名>.<子域>.workers.dev` 地址。
若在 Cloudflare 面板为该 Worker 配置自定义域名，即可绑定自有域名。

## 临时预览部署（无需登录）

```bash
./deploy-cloudflare.sh --temporary
```

- 无需 Cloudflare 账号，wrangler 会创建临时预览账户并返回 `*.workers.dev` 地址
- 临时账户与认领链接有时效（通常约 1 小时），到期后部署失效
- 命令行会输出一个 **claim URL（认领链接）**：在有效期内用浏览器打开它并登录 Cloudflare，即可把该部署转入你的正式账户

## 多语言路由

- `/` → 西班牙语首页（默认）
- `/en/` → 英语首页（`en/index.html`）
- `/zh/` → 中文首页（`zh/index.html`）
- 各语言子页面：`/productos.html`、`/en/productos.html`、`/zh/productos.html` 等

静态资源托管会按 HTML 目录索引处理 `/en/`、`/zh/`，无需额外重写规则。

## 缓存建议

如需自定义缓存头或重定向，可在 `dist/` 中放置 `_headers` / `_redirects`（Cloudflare Pages 风格）；
Workers Static Assets 的缓存由 Cloudflare 默认策略处理，一般无需额外配置。
