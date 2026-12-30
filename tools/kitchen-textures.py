"""Packs the kitchen's scanned pictures into assets/textures/ (1024 px).
   tile: ambientCG Tiles047 (CC0), reds turned part of the way to burnt orange; tile_nh: its normal x, normal y (OpenGL) and height
   marble: ambientCG Marble012 (CC0), its blue taken out and brightened to white, veins kept
   oak: Poly Haven Oak Veneer 03 (CC0), as it comes, only saved smaller
   marble_black: ambientCG Marble016 (CC0), its green taken out, darkened, veins kept
   terrazzo: ambientCG Terrazzo011 (CC0), as it comes, only saved smaller
   python3 tools/kitchen-textures.py <Tiles047_2K-JPG folder> <Marble012 colour picture> <oak_veneer_03 colour picture> <Terrazzo011 colour picture> <Marble016 colour picture> <black_walnut_veneer_03 colour picture>
   walnut: Poly Haven Black Walnut Veneer 03 (CC0), stained a deep neutral brown (straight, quiet grain: Walnut Veneer 02 with its big loops looked 70s)
   tile_green: the same Tiles047 recoloured forest green, for its `tile_nh`"""
import sys, numpy as np; from PIL import Image
out = 'assets/textures/'; T = sys.argv[1]+'/Tiles047_2K-JPG_'
def load(f, m): return np.asarray(Image.open(f).convert(m).resize((1024, 1024), Image.LANCZOS)).astype(np.float32)/255
def save(a, n, m='RGB', **k): Image.fromarray((np.clip(a, 0, 1)*255+.5).astype(np.uint8), m).convert('RGB').save(out+n+'.jpg', optimize=True, **k)
h = np.asarray(Image.open(T+'Color.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS).convert('HSV')).astype(np.float32)/255
hue = ((h[..., 0]+.5) % 1-.5)*360; k = np.clip((h[..., 1]-.25)/.2, 0, 1)                # the grout is grey: left alone
save(np.stack([((hue+(np.where(hue < 24, 24-(24-hue)*.45, hue)-hue)*k)/360) % 1, h[..., 1]*(1+.1*k), h[..., 2]*(1+.02*k)], 2), 'tile', 'HSV', quality=84)
n = load(T+'NormalGL.jpg', 'RGB'); save(np.stack([n[..., 0], n[..., 1], load(T+'Displacement.jpg', 'L')], 2), 'tile_nh', quality=86, subsampling=0)
m = load(sys.argv[2], 'RGB'); m = m/m.mean((0, 1)); l = m.mean(2, keepdims=True); m = l+(m-l)*.35       # white on average, a third of its colour differences kept
save(np.clip(.86*np.power(np.clip(l, .2, 1.4), .5)*(m/l)*[1.005, 1., .985], 0, .97), 'marble', quality=84)
for f, n in zip(sys.argv[3:5], ('oak', 'terrazzo')): Image.open(f).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(out+n+'.jpg', quality=80, optimize=True)
if len(sys.argv) > 5: b = load(sys.argv[5], 'RGB'); l = b.mean(2, keepdims=True); v = np.clip((l-.2)/.6, 0, 1); save((.035+.62*v**1.35)*[1.02, 1., .97], 'marble_black', quality=86)
if len(sys.argv) > 6: w = load(sys.argv[6], 'RGB'); save(np.array([.36, .238, .155])*(w/w.mean((0, 1)))**3.2, 'walnut', quality=86)
c = load(T+'Color.jpg', 'RGB'); L = (c@[.5, .35, .15])[..., None]/.46; g = np.clip((((c.max(2)-c.min(2))/np.maximum(c.max(2), .01))[..., None]-.22)/.2, 0, 1)
save(np.array([.205, .385, .23])*np.concatenate([.55+.45*L, L, L*.65+.35], 2)*g+c*.8*(1-g), 'tile_green', quality=86)
