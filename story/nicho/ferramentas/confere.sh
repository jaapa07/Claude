# confere.sh ID : decodificação, preto, congelado, silêncio e folha de quadros do mp4 final
cd /home/user/Claude/story; S=/tmp/claude-0/s/148882327810/scratchpad; f=nicho/$1/$1.mp4
ffmpeg -hide_banner -nostats -i $f -vf "scale=270:-2,blackdetect=d=0.2:pix_th=0.06,freezedetect=n=-58dB:d=0.7" -af silencedetect=n=-45dB:d=0.7 -f null - 2>&1 | grep -E "black_start|freeze_(start|dur)|silence_(start|dur)|rror|orrupt" | head -8
D=$(python3 -c "import json;print(json.load(open('nicho/$1/tempos.json'))['DUR']/32)"); ffmpeg -v error -y -i $f -vf "fps=1/$D,scale=180:-2,tile=16x2" -frames:v 1 -q:v 3 $S/cf_$1.jpg; echo "$1 conferido"
