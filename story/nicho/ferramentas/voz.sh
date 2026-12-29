# voz.sh para|segue : pausa só o gravador de vozes que eu iniciei; volta quando não há render
P=$(pgrep -f "^/tmp/claude-0/s/148882327810/scratchpad/cb/bin/python nicho/voz.py"); [ -z "$P" ] && exit 0
if [ "$1" = para ]; then kill -STOP $P; else sleep 1; pgrep -f "engine/render.js" >/dev/null || kill -CONT $P; fi
