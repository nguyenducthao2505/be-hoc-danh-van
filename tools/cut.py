# Cắt bảng tranh Gemini (art/sheet-*.webp) -> web/img (w: từ, s: truyện, bg: nền, miu: nhân vật)
import json,glob,os,re,numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
K=json.load(open('art/keys.json'))
def alpha(im): # tách nền trắng: tô loang từ mép
    a=np.array(im.convert('RGB'));m=(a.min(2)>232).astype('uint8');lab,n=nd.label(m);ed=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]);bg=np.isin(lab,ed[ed>0])
    fg=(~bg).astype('uint8')*255;fg=cv2.GaussianBlur(fg,(3,3),0);fg=np.where(bg&(fg<90),0,fg);d=np.dstack([a,fg]);return d
def star(d): # xoá dấu ✦ góc phải dưới
    h,w=d.shape[:2];z=d[int(h*.88):,int(w*.88):,3];lab,n=nd.label(d[...,3]>40);c=lab[int(h*.88):,int(w*.88):]
    for i in np.unique(c[c>0]):
        ys,xs=np.where(lab==i)
        if ys.min()>h*.87 and xs.min()>w*.87: d[lab==i,3]=0
    return d
def cells(d,n,cnt): # gán từng mảng hình vào ô chứa tâm
    h,w=d.shape[:2];lab,k=nd.label(cv2.dilate((d[...,3]>30).astype('uint8'),np.ones((5,5))));out=[[] for _ in range(n*n)]
    for i,(sl,cm) in enumerate(zip(nd.find_objects(lab),nd.center_of_mass(lab>0,lab,range(1,k+1))),1):
        r,c=min(n-1,int(cm[0]/h*n)),min(n-1,int(cm[1]/w*n));out[r*n+c].append(i)
    res=[]
    for ids in out[:cnt]:
        m=np.isin(lab,ids)&(lab>0);e=d.copy();e[~m,3]=0;res.append(e)
    return res
def bbox(e): ys,xs=np.where(e[...,3]>30);return xs.min(),ys.min(),xs.max()+1,ys.max()+1
os.makedirs('web/img/w',exist_ok=True);os.makedirs('web/img/s',exist_ok=True);os.makedirs('web/img/bg',exist_ok=True);os.makedirs('web/img/miu',exist_ok=True)
for f in sorted(glob.glob('art/sheet-*.webp')):
    id=re.search(r'sheet-(\w+)\.',f)[1];im=Image.open(f).convert('RGB')
    if id[0] in 'wg':
        ks=K[id];d=star(alpha(im))
        for k,e in zip(ks,cells(d,3,len(ks))):
            if not k: continue
            if not (e[...,3]>30).any(): print('TRỐNG',id,k);continue
            x0,y0,x1,y1=bbox(e)
            if min(x1-x0,y1-y0)<60 or max(x1-x0,y1-y0)>420: print('nghi',id,k,x1-x0,y1-y0)
            Image.fromarray(e[y0:y1,x0:x1]).save(f'web/img/w/{k}.webp',quality=92,method=6)
    elif id[0] in 'sb':
        W,H=im.size;ks=K[id]
        for j,k in enumerate(ks):
            x,y=(j%2)*W//2,(j//2)*H//2;q=5;p=im.crop((x+q,y+q,x+W//2-q,y+H//2-q))
            if j==3: # che dấu ✦ bằng inpaint
                a=np.array(p);h,w=a.shape[:2];z=a[int(h*.8):,int(w*.8):];g=cv2.cvtColor(z,cv2.COLOR_RGB2GRAY).astype(int);m=((g-cv2.medianBlur(g.astype('uint8'),31).astype(int))>22).astype('uint8')
                m=cv2.dilate(m,np.ones((5,5)));z[:]=cv2.inpaint(z,m,4,cv2.INPAINT_TELEA);p=Image.fromarray(a)
            if id[0]=='s': p.save(f'web/img/s/{k}.webp',quality=90,method=6)
            else: p.resize((1280,round(1280*p.height/p.width)),3).save(f'web/img/bg/{k}.webp',quality=84,method=6)
    else: # Miu: ghép khít các nét mặt cùng tư thế
        d=star(alpha(im));cs=cells(d,2,4);S=im.size[0]//2;nm={'m0':['m-mo','m-a','m-o','m-nham'],'m1':['m-e','m-u','m-ho','m-lo'],'m2':['m-vay','m-nhay','m-chi','m-nghi']}.get(id,[f'{id}-{x}' for x in('mo','a','o','nham')])
        for j,(k,e) in enumerate(zip(nm,cs)):
            x0,y0,x1,y1=bbox(e);c=e[y0:y1,x0:x1]
            if j==0 and id!='m2':ref=(y1-y0)
            sc=(1100/(ref if id!='m2' else (y1-y0) if k not in('m-nhay',) else (y1-y0)));sc=min(sc,1100/(y1-y0)) if id!='m2' else 1100/(y1-y0)
            q=Image.fromarray(c).resize((round((x1-x0)*sc),round((y1-y0)*sc)),Image.LANCZOS);A=np.array(q)
            # tâm ngang theo phần đầu (nửa trên)
            t=A[:int(A.shape[0]*.45),:,3]>30;xs=np.where(t.any(0))[0];cx=(xs.min()+xs.max())/2 if id!='m2' else np.median(np.where(t)[1])
            B=np.zeros((1280,1024,4),'uint8');X=int(512-cx);Y=1250-A.shape[0]
            for yy in range(1):
                sx=max(0,-X);ex=min(A.shape[1],1024-X);B[Y:Y+A.shape[0],X+sx:X+ex]=A[:,sx:ex]
            if j==0 and id!='m2':base=B
            elif id!='m2': # dò lệch
                g=lambda v:cv2.resize(v[...,3],(256,320)).astype('float32');(dx,dy),_=cv2.phaseCorrelate(g(base),g(B));B=cv2.warpAffine(B,np.float32([[1,0,-dx*4],[0,1,-dy*4]]),(1024,1280))
            Image.fromarray(B).resize((768,960),Image.LANCZOS).save(f'web/img/miu/{k}.webp',quality=92,method=6)
