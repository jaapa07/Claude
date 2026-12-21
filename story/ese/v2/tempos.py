import sys
o=[];a=0
for x in map(float,open(sys.argv[1]).read().split()[0].split(',')):
    d=x-a; n=1 if d<3.2 else (2 if d<4.5 else 4); o+=[round(a+d*(k+.8)/(n+.2),2) for k in range(n)]; a=x
print(','.join(map(str,o)))
