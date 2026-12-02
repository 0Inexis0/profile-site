#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
    echo "Node.js was not found. Install it from https://nodejs.org and run this again."
    exit 1
fi

if [ ! -d node_modules ]; then
    echo "Installing dependencies..."
    npm install
fi

echo
echo "Starting the site on http://localhost:${PORT:-4310}"
echo "Press Ctrl+C to stop."
echo
exec node server.js
