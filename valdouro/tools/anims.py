import json,struct,sys
for f in sys.argv[1:]:
    b=open(f,'rb').read(); l=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+l])
    print('#',f.split('/')[-1],'nodes',len(j['nodes']),'skins',len(j.get('skins',[])),'ext',j.get('extensionsUsed'))
    A=j['accessors']
    print('  ',[(a['name'],round(max(A[s['input']].get('max',[0])[0] for s in a['samplers']),2)) for a in j.get('animations',[])])
    if j.get('skins'): print('   joints',[j['nodes'][i].get('name') for i in j['skins'][0]['joints']])
