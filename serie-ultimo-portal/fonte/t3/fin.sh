for r in "210 360" "360 515" "515 670"; do node render.js 21 $r fr & done; wait; node render.js 21 1780 1890 fr
ls fr/*.jpg | wc -l
ffmpeg -y -loglevel error -framerate 24 -i fr/%05d.jpg -i mix_e21.wav -vf hqdn3d=1.2:1:3:3 -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 22 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart t3-final.mp4
ffprobe -v error -show_entries format=duration,size -of csv=p=0 t3-final.mp4
rm -f mm_*;i=0;for f in 215 228 235 300 380 480 560 660 1800 1830;do cp fr/$(printf %05d $f).jpg mm_0$i.jpg;i=$((i+1));done;ffmpeg -y -loglevel error -i mm_%02d.jpg -vf scale=280:498,tile=10x1 -frames:v 1 mo.jpg
