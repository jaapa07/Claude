set -e
cd /tmp/claude-0/hum; timeout 80 node shot.cjs http://localhost:4190/build.html x.png 99 99 > build.txt; grep -v '^{' build.txt|head -5||true
python3 -I ext.py; ve/bin/python -I - <<'P'
import json
o='/tmp/claude-0/hum/out/';a=json.load(open(o+'heads.json'));b=json.load(open(o+'heads2.json'))
for k in b: b[k]['band']=a[b[k].get('base',k)]['band']
json.dump(b,open(o+'heads2.json','w'))
P
node pack.mjs >/dev/null 2>&1; cp glb/*.glb /home/user/grand_slam/public/assets/models/real/
python3 - <<'P'
import json
d=json.load(open('/tmp/claude-0/hum/out/final.json'))
p='/home/user/grand_slam/src/data/heads.ts';m="HEADS: Record<string, HeadInfo> = {\n";o=open(p).read().split(m)[0]+m
for k in sorted(d): o+="  %s: { g: '%s', skin: '%s', band: [%s] },\n"%(k,d[k]['g'],d[k]['skin'],', '.join(map(str,d[k]['band'])))
open(p,'w').write(o+"};\n")
P
