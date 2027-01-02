"""As listas de triângulos da folha leve do Sakray (ver papel_leve.gd).   python papel_leve.py PASTA_DO_LOD_TIRA   (precisa de: pip install meshoptimizer scipy)"""
import os, shutil, sys
import leve
pasta = sys.argv[1]; raiz = leve.PASTA; leve.PASTA = os.path.join(pasta, 'a', 'b', ''); os.makedirs(leve.PASTA, exist_ok=True)
leve.lod('sakray', pasta, (.3, .125)); shutil.move(os.path.join(pasta, 'sakray.lod'), os.path.join(pasta, 'papel.lod'))
