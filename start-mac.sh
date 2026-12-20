#!/bin/bash
# Starts Travel Angel on your Mac: the Python backend and the React frontend.
# Run it from Terminal with:  ./start-mac.sh
# Stop it with Control + C.

set -e
cd "$(dirname "$0")"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 isn't installed yet. See step 2 in README.md."; exit 1
fi
if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js isn't installed yet. See step 2 in README.md."; exit 1
fi

echo "==> Setting up the backend (first time takes a minute)..."
cd backend
if [ ! -d .venv ]; then python3 -m venv .venv; fi
# Make the settings file (where your Duffel key goes) the first time.
if [ ! -f .env ]; then cp .env.example .env; fi
.venv/bin/pip install --quiet --disable-pip-version-check -r requirements.txt
.venv/bin/uvicorn app.main:app --port 8000 &
BACKEND_PID=$!
cd ..

# Stop the backend too when you press Control + C.
trap 'echo; echo "Stopping Travel Angel..."; kill $BACKEND_PID 2>/dev/null' EXIT

echo "==> Setting up the frontend..."
cd frontend
if [ ! -d node_modules ]; then npm install --no-fund --no-audit; fi

(sleep 4 && open http://localhost:5173) &
echo
echo "==> Travel Angel is starting at http://localhost:5173"
echo "    Leave this window open. Press Control + C to stop."
echo
npm run dev
