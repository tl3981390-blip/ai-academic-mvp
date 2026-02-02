#!/usr/bin/env bash
set -euo pipefail

#!/usr/bin/env bash
set -euo pipefail

# 配置项（如需修改，先编辑脚本）
REMOTE_REPO_SSH="git@github.com:tl3981390-blip/ai-academic-mvp.git"
MAIN_BRANCH="main"
REPO_ROOT="$(pwd)"

echo "开始：在目录 ${REPO_ROOT} 生成项目并 push 到 ${REMOTE_REPO_SSH}"
echo "检查环境：git node npm"

if ! command -v git >/dev/null 2>&1; then
  echo "错误：git 未安装或不可用，请先安装并配置 SSH（见说明）。"
  exit 1
fi

# 防护：避免覆盖已有仓库
if [ -d ".git" ]; then
  echo "错误：当前目录已有 .git，请在一个空目录中运行该脚本，或先删除现有 .git。"
  exit 1
fi

# 测试 SSH 连接（非交互）
echo "检查 SSH 到 github.com ..."
if ssh -T git@github.com 2>&1 | grep -q "successfully authenticated"; then
  echo "SSH 连接正常 ✅"
else
  echo "警告：SSH 连接未返回成功信息，仍将继续。若 push 失败请检查 SSH 配置。"
fi

# ---------- 创建文件 ----------
echo "创建文件结构..."
mkdir -p frontend pages placeholder >/dev/null 2>&1 || true
mkdir -p backend/src/editor prompts .github/workflows

# README
cat > README.md <<'EOF'
# AI 学术写作助手 - MVP 骨架

这是生成器自动创建的最小可运行骨架，包含前端（Next.js）和后端（NestJS）示例，以及 CI 与 Docker 配置。

重要：
- 不要将 API Key 提交到仓库
- 请在 GitHub 仓库 Settings -> Secrets 新增 OPENAI_API_KEY
- 本项目仅为演示与开发用，生产请替换持久化 DB、完善鉴权与风控
