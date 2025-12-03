#!/bin/bash

# uPinPlanner 项目快速设置脚本

echo "🚀 正在设置 uPinPlanner 项目..."

# 检查 Node.js 版本
echo "📋 检查 Node.js 版本..."
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未找到 Node.js，请先安装 Node.js >= 16.0.0"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ 错误: Node.js 版本过低，需要 >= 16.0.0，当前版本: $(node -v)"
    exit 1
fi

echo "✅ Node.js 版本检查通过: $(node -v)"

# 检查包管理器
echo "📦 检查包管理器..."
if command -v yarn &> /dev/null; then
    PACKAGE_MANAGER="yarn"
    echo "✅ 使用 Yarn 作为包管理器"
elif command -v npm &> /dev/null; then
    PACKAGE_MANAGER="npm"
    echo "✅ 使用 npm 作为包管理器"
else
    echo "❌ 错误: 未找到包管理器 (npm 或 yarn)"
    exit 1
fi

# 安装依赖
echo "📥 安装项目依赖..."
if [ "$PACKAGE_MANAGER" = "yarn" ]; then
    yarn install
else
    npm install
fi

if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败"
    exit 1
fi

echo "✅ 依赖安装完成"

# 运行类型检查
echo "🔍 运行 TypeScript 类型检查..."
if [ "$PACKAGE_MANAGER" = "yarn" ]; then
    yarn type-check
else
    npm run type-check
fi

if [ $? -ne 0 ]; then
    echo "⚠️  类型检查发现问题，请检查代码"
fi

# 运行代码检查
echo "🔍 运行 ESLint 检查..."
if [ "$PACKAGE_MANAGER" = "yarn" ]; then
    yarn lint
else
    npm run lint
fi

if [ $? -ne 0 ]; then
    echo "⚠️  代码检查发现问题，可以运行 'yarn lint:fix' 或 'npm run lint:fix' 自动修复"
fi

echo ""
echo "🎉 项目设置完成！"
echo ""
echo "📚 可用的命令:"
if [ "$PACKAGE_MANAGER" = "yarn" ]; then
    echo "  yarn dev          - 启动开发服务器"
    echo "  yarn build        - 构建生产版本"
    echo "  yarn preview      - 预览构建结果"
    echo "  yarn lint         - 运行代码检查"
    echo "  yarn lint:fix     - 自动修复代码问题"
    echo "  yarn type-check   - 运行类型检查"
    echo "  yarn test         - 运行测试"
else
    echo "  npm run dev       - 启动开发服务器"
    echo "  npm run build     - 构建生产版本"
    echo "  npm run preview   - 预览构建结果"
    echo "  npm run lint      - 运行代码检查"
    echo "  npm run lint:fix  - 自动修复代码问题"
    echo "  npm run type-check - 运行类型检查"
    echo "  npm run test      - 运行测试"
fi

echo ""
echo "🌐 启动开发服务器:"
if [ "$PACKAGE_MANAGER" = "yarn" ]; then
    echo "  yarn dev"
else
    echo "  npm run dev"
fi

echo ""
echo "📖 更多信息请查看:"
echo "  - README.md - 项目说明"
echo "  - docs/DEVELOPMENT.md - 开发文档"
echo ""
echo "🚀 开始开发吧！"
