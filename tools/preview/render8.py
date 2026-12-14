# Numpy z-buffer rasteriser: turns export.mjs JSON into one PNG with 8 views (front, back,
# left, right, two 3/4 views, top, low 3/4). Flat shading from one light, linear -> sRGB.
#   python tools/preview/render8.py in.json out.png
import json, sys, math
import numpy as np
from PIL import Image, ImageDraw
tris = json.load(open(sys.argv[1])); out = sys.argv[2]
P = np.array([t for t,_ in tris], dtype=float)           # (n,3,3)
C = np.array([c for _,c in tris], dtype=float) ** (1/2.2)  # linear -> sRGB
L = np.array([0.4, 0.8, 0.45]); L /= np.linalg.norm(L)
N = np.cross(P[:,1]-P[:,0], P[:,2]-P[:,0]); N /= (np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
shade = 0.5 + 0.55*np.abs(N@L)
V = [('FRONT',0,6),('BACK',180,6),('LEFT',-90,6),('RIGHT',90,6),
     ('FRONT-LEFT 3/4',-40,28),('BACK-RIGHT 3/4',140,28),('TOP',0,89.9),('LOW FRONT 3/4',-35,-8)]
W = 400
flat = P.reshape(-1,3); ctr = (flat.max(0)+flat.min(0))/2
ext = np.linalg.norm(flat-ctr,axis=1).max()*1.08; sc = (W/2)/ext
sheet = Image.new('RGB',(W*4,W*2),(226,226,228))
for idx,(nm,az,el) in enumerate(V):
    a=math.radians(az); e=math.radians(el)
    r=np.array([math.cos(a),0,-math.sin(a)]); f=np.array([math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e)])
    u=np.array([-math.sin(a)*math.sin(e),math.cos(e),-math.cos(a)*math.sin(e)])
    Q = P-ctr
    X = W/2+sc*(Q@r); Y = W/2-sc*(Q@u); Z = Q@f
    img = np.full((W,W,3),[226,226,228],dtype=float); zb = np.full((W,W),-1e9)
    for i in range(len(P)):
        x0,x1 = int(max(0,math.floor(X[i].min()))), int(min(W-1,math.ceil(X[i].max())))
        y0,y1 = int(max(0,math.floor(Y[i].min()))), int(min(W-1,math.ceil(Y[i].max())))
        if x1<x0 or y1<y0: continue
        xs,ys = np.meshgrid(np.arange(x0,x1+1)+0.5, np.arange(y0,y1+1)+0.5)
        (ax,bx,cx),(ay,by,cy) = X[i],Y[i]
        den = (by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        if abs(den)<1e-9: continue
        w0 = ((by-cy)*(xs-cx)+(cx-bx)*(ys-cy))/den
        w1 = ((cy-ay)*(xs-cx)+(ax-cx)*(ys-cy))/den
        w2 = 1-w0-w1
        m = (w0>=-1e-6)&(w1>=-1e-6)&(w2>=-1e-6)
        if not m.any(): continue
        z = w0*Z[i,0]+w1*Z[i,1]+w2*Z[i,2]
        sub = zb[y0:y1+1,x0:x1+1]; m &= z>sub
        sub[m] = z[m]
        img[y0:y1+1,x0:x1+1][m] = np.clip(255*C[i]*shade[i],0,255)
    im = Image.fromarray(img.astype(np.uint8)); ImageDraw.Draw(im).text((8,8),nm,fill=(30,30,30))
    sheet.paste(im,((idx%4)*W,(idx//4)*W))
sheet.save(out)
