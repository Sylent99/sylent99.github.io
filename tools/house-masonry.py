"""Packs the Victorian's masonry pictures (1024 px, colour + normal xy + height) into assets/textures/.
   stone: Poly Haven "Stacked Stone Wall" (CC0), 2k maps in the folder given.  brick: drawn here from scratch, 8 bricks x 24 courses = 1.8 m.
   python3 tools/house-masonry.py <folder with stacked_stone_wall_*_2k files>"""
import sys, cv2, numpy as np
N = 1024; out = 'assets/textures/'; d = sys.argv[1] + '/stacked_stone_wall_'
save = lambda n, im: cv2.imwrite(out + n, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
small = lambda im: cv2.resize(im, (N, N), interpolation=cv2.INTER_AREA)
save('stone.jpg', small(cv2.imread(d + 'diff_2k.jpg').astype(np.float32)))
h = cv2.imread(d + 'disp_2k.png', -1).astype(np.float32); h = small(h if h.ndim == 2 else h[..., 0])
lo, hi = np.percentile(h, [1, 99.5]); h = np.clip((h - lo)/(hi - lo), 0, 1)
def slopes(H, S):                       # normal x, y from a height picture; image rows run down, so +row = -up
    gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1))*S/2; gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0))*S/2; l = np.sqrt(gx*gx + gy*gy + 1)
    return np.dstack([H, gy/l*.5 + .5, -gx/l*.5 + .5])*255
save('stone_nh.jpg', slopes(h, 14.))
# ---- brick
rng = np.random.default_rng(4)
def noise(cells):                       # tiling smooth noise, 0..1
    g = rng.random((cells, cells)); g = np.pad(g, 3, mode='wrap').astype(np.float32); s = N//cells
    return cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)[3*s:3*s+N, 3*s:3*s+N]
fbm = lambda a: sum(noise(min(a*2**k, N))/2**k for k in range(5))/1.94
Y, X = np.mgrid[0:N, 0:N].astype(np.float32); m = 1.8/N
wob = (fbm(16) - .5)*.006
row = np.floor((Y*m + 0)/.075); fy = (Y*m + wob) % .075
sx = X*m + (row % 2)*.1125 + (fbm(16) - .5)*.006; col = np.floor(sx/.225) % 8; fx = sx % .225
edge = np.minimum(np.minimum(fx, .225 - fx) - .005, np.minimum(fy, .075 - fy) - .005) + (fbm(32) - .5)*.004
b = np.clip(edge/.006, 0, 1); b = b*b*(3 - 2*b)
rnd = rng.random((25, 8, 4)); r = rnd[np.minimum(row, 24).astype(int) % 24, col.astype(int)]
f1, f2, f3 = fbm(8), fbm(64), fbm(128)
hb = .8 + .14*r[..., 0] + (f2 - .5)*.22 + (f3 - .5)*.12 - .25*np.clip((fbm(32) - .64)*8, 0, 1)
hm = .22 + (f3 - .5)*.22 + (f1 - .5)*.1
H = np.clip(hm*(1 - b) + hb*b, 0, 1)
base = np.array([[.43, .15, .10], [.50, .20, .13], [.35, .11, .08], [.27, .10, .09]])[np.digitize(r[..., 1], [.45, .75, .92])]
C = base*(.75 + .35*r[..., 2:3] + .5*(f2 - .5)[..., None] + .35*(f1 - .5)[..., None]); C = C*(1 + (f3 - .5)[..., None]*.35)
M = np.array([.56, .52, .45])*(.75 + .5*f2[..., None]*.6 + .3*f1[..., None])
C = M*(1 - b[..., None]) + C*b[..., None]
save('brick.jpg', C[..., ::-1]*255); save('brick_nh.jpg', slopes(H, 6.))
