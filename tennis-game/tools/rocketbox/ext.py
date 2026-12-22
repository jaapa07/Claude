import json,base64
d=json.loads([l for l in open('/tmp/claude-0/hum/build.txt') if l[0]=='{'][0]);o='/tmp/claude-0/hum/out/'
for g in 'mf':
    b=d['bodies'][g];open(o+'raw_body_%s.glb'%g,'wb').write(base64.b64decode(b['glb']));json.dump(b['tris'],open(o+'tris_%s.json'%g,'w'))
H={}
for k,h in d['heads'].items(): open(o+'raw_head_%s.glb'%k,'wb').write(base64.b64decode(h.pop('glb')));H[k]=h
json.dump(H,open(o+'heads.json','w'))
