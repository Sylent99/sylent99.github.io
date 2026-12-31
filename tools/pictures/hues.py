"""The same lightness in other hues: hues.py R G B  (0 to 1, as in the game's paint table). Needs numpy.
Prints ready paint values round the colour wheel (OKLab). Lamps are warm, so check the result in a picture."""
import numpy as np,json,sys
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
dec=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
enc=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
lab=lambda rgb:(np.cbrt(dec(np.asarray(rgb,float))@M1.T))@M2.T
def rgb(L,C,h):
    a=np.array([L,C*np.cos(np.radians(h)),C*np.sin(np.radians(h))]);return enc((np.linalg.inv(M2)@a)**3@np.linalg.inv(M1).T)

if __name__ == '__main__':
    L, a, b = lab([float(v) for v in sys.argv[1:4]]); C = np.hypot(a, b); print('lightness %.3f, strength %.3f, hue %.0f' % (L, C, np.degrees(np.arctan2(b, a)) % 360))
    for n, g, k in [('blush', 18, .85), ('apricot', 52, 1), ('honey', 71, 1), ('butter', 95, 1), ('sage', 130, .8), ('seafoam', 170, .8), ('powder blue', 235, .7), ('lilac', 310, .7), ('mauve', 336, .77), ('dusty rose', 350, .8)]:
        print('%-12s' % n, [round(float(x), 3) for x in np.clip(rgb(L, C*k, g), 0, 1)])
