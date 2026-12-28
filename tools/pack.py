"""Packs the big models for the web: writes assets/models/<name>.glb.gz beside each .glb. Run it after changing one, and raise the ?v= in glbPacked (game/world/index.html).   python3 tools/pack.py"""
import gzip, os
for f in ('victorian', 'fixtures'):
    p = f'assets/models/{f}.glb'; b = gzip.compress(open(p, 'rb').read(), 9, mtime=0); open(p+'.gz', 'wb').write(b); print(p, os.path.getsize(p)//1024, 'KB ->', len(b)//1024, 'KB')
