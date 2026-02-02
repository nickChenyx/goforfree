#!/bin/bash

# 小新退休 v2.0 启动脚本

set -e

echo "🚀 启动小新退休 v2.0..."

# 检查并启动后端
echo "📡 启动后端服务..."
cd backend
mkdir -p data
if [ ! -f "./server" ]; then
    echo "❌ 后端程序不存在，请先编译:"
    echo "   cd backend && go build -o server ."
    exit 1
fi

# 杀死已有的后端进程
pkill -f "./server" 2>/dev/null || true

# 启动后端
./server &
BACKEND_PID=$!
echo "   后端进程 PID: $BACKEND_PID"

# 等待后端启动
sleep 2

# 检查后端是否正常运行
if ! curl -s http://localhost:8080/api/auth/login -X POST -d '{}' > /dev/null 2>&1; then
    echo "⚠️  后端可能未正常启动，请检查日志"
else
    echo "✅ 后端服务已启动 (http://localhost:8080)"
fi

cd ..

# 检查并启动前端
echo "🎨 启动前端服务..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "⚠️  前端依赖未安装，正在安装..."
    npm install
fi

# 在后台启动前端开发服务器
npm run dev &
FRONTEND_PID=$!
echo "   前端进程 PID: $FRONTEND_PID"

echo ""
echo "=========================================="
echo "✅ 所有服务已启动!"
echo ""
echo "📱 前端地址: http://localhost:5173"
echo "📡 后端地址: http://localhost:8080"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo "=========================================="

# 等待用户中断
trap "echo ''; echo '🛑 正在停止服务...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT
wait
