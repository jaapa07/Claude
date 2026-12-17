import json, sys
d=json.load(open(sys.argv[1]+'/lines.json')); t=0.3; out=[]
for i,L in enumerate(d['lines']):
    ws=L['text'].split(); s=t; words=[]
    for x in ws: words.append({'w':x,'s':round(t,3),'e':round(t+0.3,3)}); t+=0.33
    out.append({'i':i,'text':L['text'],'start':s,'end':round(t,3),'voice':L['voice'],'key':L.get('key',{}),'words':words}); t+=L.get('pause',0.3)
open(sys.argv[1]+'/timing.js','w').write('window.TIMING = '+json.dumps({'voice_end':t,'engine':'fake','lines':out},ensure_ascii=False)+';')
print(' '.join(f"{o['i']}:{o['start']:.1f}" for o in out), t)
