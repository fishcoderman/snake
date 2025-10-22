#!/bin/bash

# 贪吃蛇游戏启动脚本

echo "================================"
echo "   贪吃蛇游戏启动脚本"
echo "================================"
echo ""

# 检查端口是否被占用
PORT=8000
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  端口 $PORT 已被占用"
    echo "正在尝试使用端口 8001..."
    PORT=8001
fi

echo "🚀 正在启动 HTTP 服务器..."
echo "📂 项目目录: $(pwd)"
echo "🌐 端口: $PORT"
echo ""

# 启动服务器
python3 -m http.server $PORT &
SERVER_PID=$!

# 等待服务器启动
sleep 2

echo "✅ 服务器已启动!"
echo ""
echo "🎮 游戏访问地址:"
echo "   http://localhost:$PORT"
echo ""
echo "📖 操作说明:"
echo "   - 方向键或 WASD: 控制蛇的移动"
echo "   - 空格键: 暂停/继续游戏"
echo "   - 选择难度后点击开始游戏"
echo ""
echo "💡 提示:"
echo "   - 按 Ctrl+C 停止服务器"
echo "   - 在浏览器中打开上面的地址即可开始游戏"
echo ""
echo "================================"
echo "   服务器运行中... (PID: $SERVER_PID)"
echo "================================"
echo ""

# 尝试自动打开浏览器
if command -v open &> /dev/null; then
    echo "🌐 正在打开浏览器..."
    open "http://localhost:$PORT"
elif command -v xdg-open &> /dev/null; then
    echo "🌐 正在打开浏览器..."
    xdg-open "http://localhost:$PORT"
fi

# 等待用户中断
wait $SERVER_PID
