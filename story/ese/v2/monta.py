import sys
ep,tit=sys.argv[1],sys.argv[2]
open(ep+'/film.html','w').write(open('v2/head.html').read().replace('__T__',tit)+open(ep+'/corpo.js').read()+'</script></body></html>\n')
