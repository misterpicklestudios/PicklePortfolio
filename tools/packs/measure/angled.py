# Sun & Moon Japanese boxes are all photographed from the same angle: one template for wide ones (0) and one for narrow ones (1), placed on the outline of each photo
import cv2,json,numpy as np,os
P=os.path.dirname(os.path.abspath(__file__))+'/'; F=json.load(open(P+'../faces.json')); d=json.load(open(P+'../../../site/rip/data/index.json')); n=0
for p in d['products']:
    s=d['sets'][p[1]]; k=str(p[0])
    if p[2]!='box' or p[0]<=0 or s['lang']!='ja' or s['era']!='sm': continue
    im=cv2.imread(f'/tmp/photos/img/{p[0]}.jpg')
    if im is None or p[0] in(656901,): continue
    h,w=im.shape[:2]; m=(im.min(2)<246).astype('uint8'); m=cv2.medianBlur(m,5); ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; a=(x1-x0)/(y1-y0)
    t=0 if .9<a<1.12 else 1 if .56<a<.72 else None
    if t is None: print('other',k,a); continue
    F[k]=['a',round(w/h,4),t]+[round(float(v),4) for v in(x0/w,y0/h,x1/w,y1/h)]; n+=1
json.dump(F,open(P+'../faces.json','w'),separators=(',',':')); print(n,'angled')
