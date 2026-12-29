import cv2,json,numpy as np,sys,os
sys.path.insert(0,'/home/claude/pickleportfolio/tools/packs/measure')
from faces import kinds
def fit(i,kind):
    im=cv2.imread(f'/tmp/photos/img/{i}.jpg')
    if im is None: return None
    h,w=im.shape[:2]; m=(im.min(2)<244).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),'uint8')); n,lab,st,_=cv2.connectedComponentsWithStats(m); 
    if n<2: return None
    k=1+np.argmax(st[1:,4]); m=lab==k; xs=np.where(m.sum(0)>h*.12)[0]; x0,x1=xs[0],xs[-1]
    X=np.arange(x0+3,x1-2); 
    if len(X)<40: return None
    top=np.array([np.argmax(m[:,x]) for x in X]); bot=np.array([h-1-np.argmax(m[::-1,x]) for x in X])
    def seg(y,xm):
        # continuous broken line at xm, robust
        A=np.stack([np.ones(len(X)),np.minimum(X-xm,0),np.maximum(X-xm,0)],1); wt=np.ones(len(X))
        for _ in range(6):
            c=np.linalg.lstsq(A*wt[:,None],y*wt,rcond=None)[0]; r=np.abs(A@c-y); wt=1/np.sqrt(np.maximum(r,.6))
        return c,np.minimum(r,6).mean()
    best=None
    for xm in range(x0+int((x1-x0)*.03),x1-int((x1-x0)*.03),3):
        cb,rb=seg(bot,xm)
        if kind=='box': r=rb
        else: ct,rt=seg(top,xm); r=rb+rt
        if best is None or r<best[0]: best=(r,xm)
    flat=seg(bot,(x0+x1)//2)[1]+(0 if kind=='box' else seg(top,(x0+x1)//2)[1])
    r,xm=best; cb,_=seg(bot,xm); L=lambda c,x:c[0]+c[1]*min(x-xm,0)+c[2]*max(x-xm,0)
    if kind=='box':
        def edge(a,b): v=[np.argmax(m[:,x]) for x in range(a,b)]; return float(np.median(v))
        e=max(3,int((x1-x0)*.012)); tl=edge(x0+2,x0+2+e); tr=edge(x1-2-e,x1-2); f=(xm-x0)/(x1-x0); tm=tl+(tr-tl)*f+(L(cb,xm)-tl)*.015; T=[tl,tm,tr]
    else: ct,_=seg(top,xm); T=[L(ct,x0),L(ct,xm),L(ct,x1)]
    B=[L(cb,x0),L(cb,xm),L(cb,x1)]; bend=abs(cb[2]-cb[1])
    return dict(w=w,h=h,x=[int(x0),int(xm),int(x1)],t=T,b=B,r=float(r),flat=float(flat),bend=float(bend))
if __name__=='__main__':
    out={}
    for kind in sys.argv[1:]:
        ids=[i for i,k in kinds.items() if k[0]==kind]; tiles=[]
        for i in ids:
            f=fit(i,kind)
            if not f: continue
            out[i]=f; im=cv2.imread(f'/tmp/photos/img/{i}.jpg'); x=f['x']; T=[int(v) for v in f['t']]; B=[int(v) for v in f['b']]
            for a,b in ((0,1),(1,2)): cv2.line(im,(x[a],T[a]),(x[b],T[b]),(0,255,0),3); cv2.line(im,(x[a],B[a]),(x[b],B[b]),(0,255,0),3)
            cv2.line(im,(x[1],T[1]),(x[1],B[1]),(0,0,255),3)
            s=200/max(im.shape[:2]); t=np.full((222,204,3),255,'uint8'); q=cv2.resize(im,None,fx=s,fy=s); t[2:2+q.shape[0],2:2+q.shape[1]]=q; cv2.putText(t,f"{i} {f['r']:.1f}/{f['flat']:.1f} {f['bend']:.2f}",(2,218),0,.42,(0,0,0),1); tiles.append(t)
        n=9;per=63
        for k in range(0,len(tiles),per):
            ch=tiles[k:k+per]; ch+=[np.full((222,204,3),255,'uint8')]*(-len(ch)%n); cv2.imwrite(f'/tmp/photos/f_{kind}{k//per}.jpg',np.vstack([np.hstack(ch[a:a+n]) for a in range(0,len(ch),n)]))
    json.dump(out,open('/tmp/photos/fit.json','w'))
