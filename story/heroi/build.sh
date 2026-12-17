# build.sh EP : timing -> sheet -> frames -> music -> mix -> mp4 (run from story/)
set -e; EP=$1; D=heroi/$EP
python engine/voice.py $D 2>&1 | grep -E "WARNING|narration" || true
bash heroi/sheet.sh $EP 42 >/dev/null 2>&1
TOT=$(node engine/render.js $D/film.html /tmp/claude-0/s/148882327810/scratchpad/tot_$EP --at 0 2>&1 | grep -o "TOTAL = [0-9.]*" | grep -o "[0-9.]*$")
SEC=$(python3 -c "print(round($TOT))"); P=$((SEC*30)); A=$((P/3)); B=$((2*P/3)); echo "TOTAL $TOT s, $P frames"
node engine/render.js $D/film.html /tmp/claude-0/s/148882327810/scratchpad/chk_$EP --from 0 --to 1 2>&1 | grep "CHUNK" || true
rm -rf $D/frames
node engine/render.js $D/film.html $D/frames --from 0 --to $A --force > /dev/null 2>&1 &
node engine/render.js $D/film.html $D/frames --from $A --to $B --force > /dev/null 2>&1 &
node engine/render.js $D/film.html $D/frames --from $B --to $P --force > /dev/null 2>&1 &
wait; echo "frames: $(ls $D/frames | wc -l)"
python3 heroi/music.py $D $SEC | tail -1
python engine/sound.py $D $SEC 2>&1 | grep -E "LUFS|WARNING|sfx.json" || true
python engine/encode.py $D 2>&1 | tail -1; ls -la $D/$EP.mp4
