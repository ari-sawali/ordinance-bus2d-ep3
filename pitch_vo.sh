#!/bin/bash
# Pitch-shift setiap segmen mentah +3 semitone (rubberband, formant preserved),
# tempo tidak berubah, output WAV 44.1k mono->stereo-ready di vo/segN.wav.
set -eu
cd ~/workspace/ordinance-bus2d-build
PITCH=1.189207115002721  # 2^(3/12)
for i in $(seq 1 14); do
  ffmpeg -y -loglevel error -i "vo_raw/seg${i}.mp3" \
    -af "rubberband=pitch=${PITCH}:formant=preserved,aresample=44100" \
    -ac 1 -ar 44100 "vo/seg${i}.wav"
  echo "seg${i} pitched ok"
done
echo "ALL PITCHED"
