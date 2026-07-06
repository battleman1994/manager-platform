#!/bin/bash
# 每 120 秒轻触 Shift 键，防止屏幕熄屏
# 用法: bash keep-awake.sh &     停止: kill %1
while true; do
  osascript -e "tell application \"System Events\" to key code 56" 2>/dev/null
  sleep 120
done
