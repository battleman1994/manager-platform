#!/bin/bash
TOKEN=$(perl -ne 'print $1 if /ghp_[A-Za-z0-9]+/' "$HOME/Library/Application Support/Claude/claude_desktop_config.json" 2>/dev/null)
if [ -z "$TOKEN" ]; then
  echo "ERROR: Could not extract token"
  exit 1
fi
export GH_TOKEN="$TOKEN"
echo "Token loaded: ${#GH_TOKEN} chars"
gh auth status 2>&1
gh repo create manager-platform --private --source=. --remote=origin --push 2>&1
