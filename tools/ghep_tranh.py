"""Ghép tranh minh hoạ tạm cho kho truyện từ phông nền và hình rời có sẵn (cùng phong cách). Có tranh Gemini riêng thì cut.py ghi đè."""
import json,subprocess,os
from PIL import Image,ImageDraw,ImageFilter,ImageOps
T=json.loads(subprocess.run(['node','-e',"import('./src/tales.js').then(m=>console.log(JSON.stringify(m.TALES)))"],capture_output=True,text=True,check=True).stdout)
co=json.load(open('art/co-tranh.json')) if os.path.exists('art/co-tranh.json') else []
S=640
for t in T:
    if t['k'] in co: continue
    b=Image.open(f"web/img/bg/bg-{t['bg']}.webp").convert('RGB');k=S/b.height;b=b.resize((round(b.width*k),S),3);x=(b.width-S)//2;b=b.crop((x,0,x+S,S)).convert('RGBA')
    L=[]
    for a in t['art'].split(','):
        q=a.split(':');L.append((q[0],float(q[1]),float(q[2]),float(q[3]),len(q)>4))
    for w,cx,cy,sz,fl in sorted(L,key=lambda q:(q[2]<.45,q[2]+q[3]/2)):
        m=Image.open(f'web/img/w/{w}.webp').convert('RGBA');r=min(S*sz/m.width,S*sz/m.height);m=m.resize((round(m.width*r),round(m.height*r)),3)
        if fl:m=ImageOps.mirror(m)
        X,Y=round(S*cx-m.width/2),round(S*cy-m.height/2);X=max(-10,min(X,S-m.width+10));Y=min(Y,S-m.height-6)
        if cy>.45:
            sh=Image.new('RGBA',(S,S),(0,0,0,0));ImageDraw.Draw(sh).ellipse([X+m.width*.12,Y+m.height-14,X+m.width*.88,Y+m.height+12],fill=(43,23,16,90));b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
        b.alpha_composite(m,(max(0,X),max(0,Y)),(max(0,-X),max(0,-Y)))
    b.convert('RGB').save(f"web/img/s/{t['k']}.webp",quality=88,method=5)
print(len(T))
