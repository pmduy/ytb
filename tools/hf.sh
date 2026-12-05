#!/bin/sh
# Chạy HyperFrames với Node 22 + ffmpeg/ffprobe cài sẵn trong dự án.  Dùng: tools/hf.sh <thư-mục-insert> <lệnh hyperframes...>
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export PATH="$ROOT/node_modules/.bin:$ROOT/node_modules/ffmpeg-static:$ROOT/node_modules/ffprobe-static/bin/darwin/x64:$PATH"
export FFMPEG_PATH="$ROOT/node_modules/ffmpeg-static/ffmpeg" FFPROBE_PATH="$ROOT/node_modules/ffprobe-static/bin/darwin/x64/ffprobe"
export HYPERFRAMES_FFMPEG_PATH="$FFMPEG_PATH" HYPERFRAMES_FFPROBE_PATH="$FFPROBE_PATH"
dir="$1"; shift
cd "$ROOT/$dir" && exec hyperframes "$@"
