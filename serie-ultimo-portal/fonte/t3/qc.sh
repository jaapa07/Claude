e=$1; f=out_e$e.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height -of csv=p=0 $f
ffmpeg -hide_banner -i $f -af ebur128=peak=true -vn -f null - 2>&1 | tail -14 | grep -E "I:|Peak:"
cat build_$e.log | tail -2; grep -ho "errors.*" rr${e}?.log
ffmpeg -y -loglevel error -i $f -vf "fps=1/1.8,scale=170:302,tile=14x4" -frames:v 1 -q:v 3 qc$e.jpg
