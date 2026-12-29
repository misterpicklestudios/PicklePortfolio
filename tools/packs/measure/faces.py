import cv2,json,numpy as np,sys,os
d=json.load(open('/home/claude/pickleportfolio/site/rip/data/index.json'))
kinds={}
for p in d['products']:
    if p[0]>0: kinds.setdefault(p[0],(p[2],p[4]))
def corners(im):
    h,w=im.shape[:2]; m=(im.min(2)<243).astype('uint8')*255
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),'uint8')); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    if not cs: return None
    c=max(cs,key=cv2.contourArea); hull=cv2.convexHull(c); per=cv2.arcLength(hull,True)
    for e in np.arange(.006,.05,.002):
        a=cv2.approxPolyDP(hull,e*per,True)[:,0]
        if len(a)<=6: return a,c,cv2.contourArea(c)/cv2.contourArea(hull)
    return a,c,1
if __name__=='__main__':
    kind=sys.argv[1]; ids=[i for i,k in kinds.items() if k[0]==kind and os.path.exists(f'/tmp/photos/img/{i}.jpg')]
    tiles=[]
    for i in ids:
        im=cv2.imread(f'/tmp/photos/img/{i}.jpg'); r=corners(im)
        if r:
            a=r[0]
            for j,p in enumerate(a): cv2.circle(im,tuple(int(x) for x in p),7,(0,0,255),-1)
            cv2.polylines(im,[a],True,(0,255,0),2)
        s=200/max(im.shape[:2]); t=np.full((222,204,3),255,'uint8'); q=cv2.resize(im,None,fx=s,fy=s); t[2:2+q.shape[0],2:2+q.shape[1]]=q; cv2.putText(t,f'{i} {len(r[0]) if r else 0}',(4,218),0,.45,(0,0,0),1); tiles.append(t)
    n=9; per=54
    for k in range(0,len(tiles),per):
        ch=tiles[k:k+per]; ch+=[np.full((222,204,3),255,'uint8')]*(-len(ch)%n); cv2.imwrite(f'/tmp/photos/{kind}{k//per}.jpg',np.vstack([np.hstack(ch[a:a+n]) for a in range(0,len(ch),n)]))
    print(kind,len(ids))
