#!/bin/bash
# Usage: tools/compare.sh <round>  — page vs video at 3 matching phases, stacked per pair
cd "$(dirname "$0")/.."; r=$1
for pair in "009:40" "011:195" "035:250"; do f=${pair%%:*}; ph=${pair##*:}
  node tools/shot.mjs $ph shots/r${r}_$f.png | grep -v '"errors":\[\]' 
  ffmpeg -loglevel error -y -i frames/f_$f.png -i shots/r${r}_$f.png -filter_complex "[0]crop=1152:576:48:0[a];[a][1]vstack" shots/r${r}_cmp_$f.png
done
