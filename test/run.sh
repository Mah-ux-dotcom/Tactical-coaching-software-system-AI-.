#!/bin/sh
# self-play in four parallel parts: test/run.sh [games] [level]
cd "$(dirname "$0")/.."
for g in wf,wc,sc,fc,ad,eh,cs,ww ov,ss ts,fw bs,mm; do timeout 100 node test/selfplay.js "${1:-12}" "${2:-2}" $g & done; wait
