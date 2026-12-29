# Outlines for products whose photo shows no straight front: tins, blisters and odd shapes. Adds ["p", aspect, x, y, x, y, ...] to faces.json
import cv2,json,numpy as np,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from faces import kinds
P=os.path.dirname(os.path.abspath(__file__))+'/../faces.json'; F=json.load(open(P)); n=0; tiles=[]
for i,(k,name) in kinds.items():
    f=f'/tmp/photos/img/{i}.jpg'
    if k in('pack','case') or (str(i) in F and F[str(i)][0]!='p') or not os.path.exists(f): continue
    im=cv2.imread(f); h,w=im.shape[:2]; m=(im.min(2)<248).astype('uint8'); m=cv2.medianBlur(m*255,5); pad=30; m=cv2.copyMakeBorder(m,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=0); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((25,25),'uint8')); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    if not cs: continue
    big=[c for c in cs if cv2.contourArea(c)>w*h*.02]; c=max(cs,key=cv2.contourArea); hull=cv2.convexHull(np.vstack(big) if big else c); ratio=sum(map(cv2.contourArea,big or [c]))/max(1,cv2.contourArea(hull)); q=hull if ratio>(.8 if k!='box' else .97) else c
    for e in np.arange(.0015,.02,.0007):
        a=cv2.approxPolyDP(q,e*cv2.arcLength(q,True),True)[:,0]-pad
        if len(a)<=26: break
    F[str(i)]=['p',round(w/h,4)]+[v for x,y in a for v in(round(float(np.clip(x/w,0,1)),3),round(float(np.clip(y/h,0,1)),3))]; n+=1
    cv2.polylines(im,[a.astype('int32')],True,(0,0,255),4); s=130/max(h,w); t=np.full((132,132,3),200,'uint8'); r=cv2.resize(im,None,fx=s,fy=s); t[1:1+r.shape[0],1:1+r.shape[1]]=r; tiles.append(t)
json.dump(F,open(P,'w'),separators=(',',':')); print(n,'outlines')
tiles+=[np.full((132,132,3),255,'uint8')]*(-len(tiles)%15); cv2.imwrite('/tmp/photos/out.jpg',np.vstack([np.hstack(tiles[a:a+15]) for a in range(0,len(tiles),15)]))
