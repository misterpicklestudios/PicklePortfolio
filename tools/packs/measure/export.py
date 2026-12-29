import cv2,json,numpy as np,sys
sys.path.insert(0,'/home/claude/pickleportfolio/tools/packs/measure'); from faces import kinds
fit=json.load(open('/tmp/photos/fit.json')); out={}; why={}
idx=json.load(open('/home/claude/pickleportfolio/site/rip/data/index.json')); ja={p[0] for p in idx['products'] if idx['sets'][p[1]]['lang']!='en'}
def tray(i):
    im=cv2.imread(f'/tmp/photos/img/{i}.jpg'); h,w=im.shape[:2]; m=(im.min(2)<244).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),'uint8'))
    L=np.array([np.argmax(m[y]) if m[y].any() else -1 for y in range(h)]); R=np.array([w-1-np.argmax(m[y][::-1]) if m[y].any() else -1 for y in range(h)]); ys=np.where(L>=0)[0]; y0,y1=ys[0],ys[-1]; H=y1-y0
    W=(R-L).astype(float); wb=np.median(W[y1-int(H*.06):y1-2]); lip=None
    # going up from the bottom: the lip has nearly full width, the tray narrows, the header is straight
    peak=int(np.argmax(W[y0+int(H*.6):y1-3]))+y0+int(H*.6); y=np.arange(y0+int(H*.3),peak); best=None
    if len(y)<20: return None
    for b in range(y0+int(H*.35),peak-int(H*.1),2):
        A=np.stack([np.ones(len(y)),np.maximum(y-b,0)],1); c,_,_,_=np.linalg.lstsq(A,W[y],rcond=None); r=np.abs(A@c-W[y]).mean()
        if best is None or r<best[0]: best=(r,b,c)
    r,b,c=best; head=int(b)
    if r>4 or c[1]<.05 or c[0]/W[peak]>.97 or c[0]/W[peak]<.45: return None
    e=lambda y:(float(L[y]),float(R[y]))
    hl,hr=np.median(L[y0+int(H*.3):head]),np.median(R[y0+int(H*.3):head]); pl,pr=e(peak); bl,br=np.median(L[y1-int(H*.05):y1-2]),np.median(R[y1-int(H*.05):y1-2])
    if abs((pl+pr)/2-(hl+hr)/2)>w*.03: return None
    return [round(v,4) for v in [hl/w,hr/w,y0/h,head/h,pl/w,pr/w,peak/h,bl/w,br/w,y1/h]]
for s,f in fit.items():
    i=int(s); k=kinds[i][0]; w,h=f['w'],f['h']; x0,xm,x1=f['x']; t,b=list(f['t']),list(f['b']); fr=(xm-x0)/(x1-x0); q=None
    if k=='box':
        if i in ja:
            tr=tray(i)
            if tr: out[i]=['t',round(w/h,4)]+tr
            else: why[i]='tray'
            continue
        if .8<=f['bend']<=1.45 and .06<fr<.94:
            if fr<.5: y=t[2]; t=[y+.006*h,y+.015*h,y]
            else: y=t[0]; t=[y,y+.015*h,y+.006*h]
            q='b'
        elif f['bend']==0 and i in(565606,493975): t=[max(t[0],t[2])]*3; q='f'
        elif i==209437: q='f'
    else:
        sl=max(abs(t[2]-t[0]),abs(b[2]-b[0]))/(x1-x0)
        if f['r']<5.3 and .25<f['bend']<4 and .05<fr<.95: q='b'
        elif f['r']<3.6 and sl<.2: q='f'
    if i in(120697,185731): q=None
    if i in(502004,177864): q='f'
    if i==501257: t=[.335*h,.35*h,.341*h]
    if not q: why[i]=f"{f['r']:.1f} {f['bend']:.2f}"; continue
    # the outer edges lean when the photo was taken from above
    im=cv2.imread(f'/tmp/photos/img/{i}.jpg'); m=(im.min(2)<244).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),'uint8')); ya,yb=max(t)+.1*(min(b)-max(t)),min(b)-.08*(min(b)-max(t)); Y=np.arange(int(ya),int(yb))
    def lean(side,x):
        E=np.array([np.argmax(m[y]) if side==0 else w-1-np.argmax(m[y][::-1]) for y in Y]).astype(float); wt=np.ones(len(Y)); A=np.stack([np.ones(len(Y)),Y],1)
        for _ in range(6): c=np.linalg.lstsq(A*wt[:,None],E*wt,rcond=None)[0]; r=np.abs(A@c-E); wt=1/np.sqrt(np.maximum(r,.5))
        if np.median(r)>2.5 or abs(c[1])>.2: return x,x
        k=0 if side==0 else 2; return c[0]+c[1]*t[k],c[0]+c[1]*b[k]
    a0,b0=lean(0,x0); a1,b1=lean(1,x1)
    out[i]=[q,round(w/h,4)]+[round(v/w,4) for v in (a0,xm,a1,b0,b1)]+[round(v/h,4) for v in t+b]
out[623628]=list(out[644300])
json.dump(out,open('/home/claude/pickleportfolio/tools/packs/faces.json','w'),separators=(',',':')); print(len(out),'faces',len(why),'cut out'); print({k:v for k,v in list(why.items())[:70]})
import collections; print(collections.Counter(v[0] for v in out.values()))
# contact sheets of the straightened faces
def warp(im,q,W,H): return cv2.warpPerspective(im,cv2.getPerspectiveTransform(np.float32(q),np.float32([[0,0],[W,0],[W,H],[0,H]])),(W,H))
tiles=[]
for i,v in out.items():
    im=cv2.imread(f'/tmp/photos/img/{i}.jpg'); h,w=im.shape[:2]; t=np.full((150,204,3),255,'uint8')
    if v[0]=='t':
        hl,hr,y0,hd,pl,pr,pk,bl,br,y1=v[2:]; P=lambda *a:[(x*w,y*h) for x,y in a]; t[:60,20:180]=warp(im,P((hl,y0),(hr,y0),(hr,hd),(hl,hd)),160,60); t[62:112,20:180]=warp(im,P((hl,hd),(hr,hd),(pr,pk),(pl,pk)),160,50); t[114:134,20:180]=warp(im,P((pl,pk),(pr,pk),(br,y1),(bl,y1)),160,20)
    else:
        x0,xm,x1,z0,z1,a,m,c,d,n,e=v[2:]; Q=lambda xa,za,ya,yb,xb,zb,yc,yd:[(xa*w,ya*h),(xb*w,yc*h),(zb*w,yd*h),(za*w,yb*h)]
        if v[0]=='f': t[:134,2:202]=warp(im,Q(x0,z0,a,d,x1,z1,c,e),200,134)
        else:
            A,B=Q(x0,z0,a,d,xm,xm,m,n),Q(xm,xm,m,n,x1,z1,c,e); wa=int(200*(xm-x0)/(x1-x0)); wa=min(150,max(50,wa)); t[:134,2:2+wa-2]=warp(im,A,wa-2,134); t[:134,2+wa:202]=warp(im,B,200-wa,134)
    cv2.putText(t,f'{i} {v[0]} {kinds[i][0][:3]}',(2,147),0,.42,(0,0,0),1); tiles.append(t)
n=12;per=120
for k in range(0,len(tiles),per):
    ch=tiles[k:k+per]; ch+=[np.full((150,204,3),255,'uint8')]*(-len(ch)%n); cv2.imwrite(f'/tmp/photos/r{k//per}.jpg',np.vstack([np.hstack(ch[a:a+n]) for a in range(0,len(ch),n)]))
