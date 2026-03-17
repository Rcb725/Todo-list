#!/bin/bash

# 停止任何正在运行的Flask应用
pkill -f "python app.py" 2>/dev/null

# 等待进程停止
sleep 2

# 检查端口是否被占用
if netstat -tulpn | grep :8012 > /dev/null; then
    echo "端口8012已被占用，尝试释放..."
    fuser -k 8012/tcp 2>/dev/null
    sleep 2
fi

# 启动Flask应用
echo "启动待办清单应用..."
cd /workspace/project
python app.py &

# 等待应用启动
sleep 5

# 检查应用是否运行
if curl -s http://localhost:8012 > /dev/null; then
    echo "应用已成功启动！"
    echo "访问地址: http://localhost:8012"
    echo "API端点: http://localhost:8012/api/todos"
else
    echo "应用启动失败，请检查日志"
    exit 1
fi