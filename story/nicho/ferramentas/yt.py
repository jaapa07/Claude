"""yt.py "consulta" ... : primeiros resultados públicos do YouTube (título, visualizações, idade, duração, canal)"""
import sys, re, json, urllib.parse, urllib.request, ssl, concurrent.futures as cf
ctx = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
def busca(q):
    u = 'https://www.youtube.com/results?hl=pt-BR&gl=BR&search_query=' + urllib.parse.quote(q)
    r = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36', 'Accept-Language': 'pt-BR,pt;q=0.9', 'Cookie': 'SOCS=CAI'})
    try: h = urllib.request.urlopen(r, context=ctx, timeout=25).read().decode('utf8', 'ignore')
    except Exception as e: return q, f'ERRO {e}'
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', h)
    if not m: return q, f'sem dados ({len(h)} bytes)'
    out = []
    def anda(o):
        if isinstance(o, dict):
            if 'videoRenderer' in o:
                v = o['videoRenderer']; t = ''.join(x['text'] for x in v.get('title', {}).get('runs', []))
                out.append((v.get('viewCountText', {}).get('simpleText', '?'), v.get('publishedTimeText', {}).get('simpleText', '?'), v.get('lengthText', {}).get('simpleText', '?'), t[:95], ''.join(x['text'] for x in v.get('ownerText', {}).get('runs', []))[:28], v.get('videoId')))
            elif 'shortsLockupViewModel' in o:
                v = o['shortsLockupViewModel']; at = v.get('accessibilityText', ''); mm = re.search(r', ([\d.,]+ ?(?:mil|mi|bi)?(?: de)?) visualiza', at); out.append((mm[1] if mm else '?', 'short', '', at.split(' visualiza')[0][:100], '', v.get('entityId', '')[-11:]))
            for x in o.values(): anda(x)
        elif isinstance(o, list):
            for x in o: anda(x)
    anda(json.loads(m[1])); return q, out
n = 9
with cf.ThreadPoolExecutor(5) as ex:
    for q, r in ex.map(busca, sys.argv[1:]):
        print('\n##', q)
        if isinstance(r, str): print('  ', r); continue
        for x in r[:n]: print('  ', ' | '.join(str(y) for y in x))
