#!/usr/bin/env bash
# 将 Iberlamp 静态网站部署到 Cloudflare Workers（Static Assets）。
#
# 用法：
#   ./deploy-cloudflare.sh              # 需要先 wrangler login（正式账户部署）
#   CLOUDFLARE_API_TOKEN=xxx ./deploy-cloudflare.sh   # 用 API Token 部署
#   ./deploy-cloudflare.sh --temporary  # 临时预览部署（无需登录，约 1 小时有效）
#
# 说明：网站是纯静态 HTML/CSS/JS，无需 Worker 脚本；本脚本会把网页文件
# 复制到 dist/，再用 wrangler 的静态资源能力上传。

set -euo pipefail
cd "$(dirname "$0")"

DIST="dist"
rm -rf "$DIST"
mkdir -p "$DIST"

# 只复制对外访问所需的文件，排除 .git、tools、i18n、文档、脚本等
cp -r assets en zh "$DIST"/
cp ./*.html "$DIST"/

cat > "$DIST/wrangler.jsonc" <<'EOF'
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "iberlamp",
  "compatibility_date": "2026-12-15",
  "assets": {
    "directory": "."
  }
}
EOF

cd "$DIST"
# 通过 npx 调用 wrangler；已全局安装则可用 wrangler 命令替换
exec npx --yes wrangler@4 deploy "$@"
