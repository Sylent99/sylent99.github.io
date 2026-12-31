"""One labelled sheet from several pictures: sheet.py OUT.jpg "1  Label" a.jpg "2  Label" b.jpg ... (needs Pillow)"""
import sys
from PIL import Image, ImageDraw, ImageFont
out, a = sys.argv[1], sys.argv[2:]
pairs = list(zip(a[::2], a[1::2])); ims = [Image.open(f).convert('RGB') for _, f in pairs]
w, h = ims[0].size; cols = 1 if len(ims) == 1 else 2; rows = -(-len(ims)//cols)
o = Image.new('RGB', (cols*w, rows*(h+40)), (24, 22, 20)); d = ImageDraw.Draw(o); f = ImageFont.load_default(26)
for i, ((t, _), im) in enumerate(zip(pairs, ims)):
    x, y = i % cols*w, i//cols*(h+40); o.paste(im, (x, y+40)); d.text((x+14, y+4), t, fill=(240, 235, 225), font=f)
o.save(out, quality=88)
