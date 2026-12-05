#!/bin/bash
# encode.sh NAME FRAMEDIR POSTER_FRAME_INDEX
# 1472x920 PNG frames at 60 fps -> NAME-hd.mp4 (lightbox), NAME.mp4 (960x600 card), NAME.jpg (poster)
set -e
W=$(cd "$(dirname "$0")" && pwd)
N=$1; F=$2; PI=$3
mkdir -p "$W/out"
FF="docker run --rm -v $W:/w --entrypoint /ffmpeg mwader/static-ffmpeg:7.1 -hide_banner -loglevel error -y"
$FF -framerate 60 -i /w/$F/f_%05d.png -c:v libx264 -preset slow -crf 20 -tune animation -pix_fmt yuv420p -movflags +faststart /w/out/$N-hd.mp4
$FF -framerate 60 -i /w/$F/f_%05d.png -vf scale=960:600:flags=lanczos -c:v libx264 -preset slow -crf 25 -tune animation -pix_fmt yuv420p -movflags +faststart /w/out/$N.mp4
/opt/anaconda3/bin/python -c "
from PIL import Image
Image.open('$W/$F/f_%05d.png' % $PI).convert('RGB').resize((960,600), Image.LANCZOS).save('$W/out/$N.jpg', quality=88, optimize=True)"
ls -la "$W/out/$N"*
