#!/bin/bash
# Double-click to open Art Director. Keep this window open while you use it.
cd "$(dirname "$0")"
if curl -s -o /dev/null http://localhost:4851/api/designs; then
  open "http://localhost:4851"
  exit 0
fi
(sleep 1.2; open "http://localhost:4851") &
echo "Art Director is running. Leave this window open. Close it to stop."
/usr/bin/python3 server.py
