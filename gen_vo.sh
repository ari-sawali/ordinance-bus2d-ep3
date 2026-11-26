#!/bin/bash
# Sequential ElevenLabs generation — Liam, one request at a time, pause between.
# HARD STOP on any failure (esp. 429): report which segments exist, never retry-loop.
set -u
cd ~/workspace/ordinance-bus2d-build
HELPER=~/workspace/custom-connectors/custom.elevenlabs/bin/elevenlabs.py
VOICE=TX3LPaxmHKxFdv7VOQHJ   # Liam
for i in $(seq 1 14); do
  OUT="vo_raw/seg${i}.mp3"
  if [ -s "$OUT" ]; then echo "seg${i}: already exists, skip"; continue; fi
  echo "seg${i}: generating..."
  python3 "$HELPER" tts --voice-id "$VOICE" --text-file "vo_text/seg${i}.txt" \
    --out "$OUT" --language en --stability 0.72 --similarity 0.75 > "vo_raw/seg${i}.log" 2>&1
  if [ ! -s "$OUT" ]; then
    echo "seg${i}: FAILED — hard stop. Log tail:"; tail -3 "vo_raw/seg${i}.log"
    echo "DONE_LIST: $(ls vo_raw/*.mp3 2>/dev/null | tr '\n' ' ')"
    exit 1
  fi
  echo "seg${i}: ok ($(stat -c%s "$OUT") bytes)"
  if [ "$i" != "14" ]; then sleep 8; fi
done
echo "ALL 14 SEGMENTS GENERATED"
