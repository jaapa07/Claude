import sys,os; sys.path.insert(0,'src'); from post import grade
i=0
for p in sys.argv[1:]:
    o='png/'+os.path.basename(p)[:-4]+'.png'
    if not os.path.exists(o): grade(p,o,seed=abs(hash(p))%99999)
