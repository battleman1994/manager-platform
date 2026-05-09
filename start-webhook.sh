#!/bin/bash
# GitHub Issue Webhook Service
# Forwards GitHub webhook events to local server for real-time issue monitoring

WEBHOOK_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_DIR="$WEBHOOK_DIR/.webhook-pids"

mkdir -p "$PID_DIR"

stop_webhook() {
  if [ -f "$PID_DIR/server.pid" ]; then
    kill "$(cat "$PID_DIR/server.pid")" 2>/dev/null
    rm "$PID_DIR/server.pid"
  fi
  if [ -f "$PID_DIR/smee.pid" ]; then
    kill "$(cat "$PID_DIR/smee.pid")" 2>/dev/null
    rm "$PID_DIR/smee.pid"
  fi
  echo "Webhook services stopped."
}

start_webhook() {
  stop_webhook  # stop existing instances first

  echo "Starting webhook server..."
  node "$WEBHOOK_DIR/webhook-server.js" &
  echo $! > "$PID_DIR/server.pid"
  sleep 1

  echo "Starting smee forwarder..."
  npx smee -u https://smee.io/fnhPhp7sDBjmli9k -t http://localhost:3456/webhook &
  echo $! > "$PID_DIR/smee.pid"

  echo "Webhook services started. Forwarding https://smee.io/fnhPhp7sDBjmli9k -> localhost:3456"
}

status_webhook() {
  if [ -f "$PID_DIR/server.pid" ] && kill -0 "$(cat "$PID_DIR/server.pid")" 2>/dev/null; then
    echo "Webhook server: RUNNING (PID $(cat "$PID_DIR/server.pid"))"
  else
    echo "Webhook server: STOPPED"
  fi
  if [ -f "$PID_DIR/smee.pid" ] && kill -0 "$(cat "$PID_DIR/smee.pid")" 2>/dev/null; then
    echo "Smee forwarder: RUNNING (PID $(cat "$PID_DIR/smee.pid"))"
  else
    echo "Smee forwarder: STOPPED"
  fi
}

case "${1:-start}" in
  start) start_webhook ;;
  stop) stop_webhook ;;
  status) status_webhook ;;
  restart) stop_webhook; sleep 1; start_webhook ;;
  *) echo "Usage: $0 {start|stop|restart|status}" ;;
esac
