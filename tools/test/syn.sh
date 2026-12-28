python3 - <<'P'
import re
s=open('/home/claude/repo/game/world/index.html').read()
m=max(re.findall(r'<script[^>]*>(.*?)</script>',s,re.S),key=len);open('/tmp/w.mjs','w').write('(async()=>{'+re.sub(r'^\s*import .*?;','',m,flags=re.M)+'\n})')
P
node --check /tmp/w.mjs 2>&1 | cut -c1-300 | head -8 && echo checked
