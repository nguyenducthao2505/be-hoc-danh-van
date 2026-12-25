# Trích đường nét (tâm nét) của chữ viết tay để làm hoạt hình "cô viết mẫu"
import json,math,numpy as np,cv2
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from skimage.morphology import skeletonize
from PIL import Image,ImageDraw,ImageFont
import io,sys
S=600
def load(p):
    f=TTFont(p);f.flavor=None;b=io.BytesIO();f.save(b);b.seek(0);return b,f.getBestCmap(),f
fl=[load('web/fonts/pw-latin.woff2')]
upm=fl[0][2]['head'].unitsPerEm
def font(c):
    for b,cm,f in fl:
        if ord(c) in cm: b.seek(0); return ImageFont.truetype(io.BytesIO(b.read()),S)
B=[(87,-87),(57,-91),(20,-45),(49,-5),(87,-21)]
A=[(31,-151),(58,-127),(85,-152)];H=lambda x,y=-124:[(x,y),(x+27,y-26),(x+54,y)]
K=[(-10,-5),(31,-33),(67,-200),(49,-235),(31,-190),(31,-5)]
O=[(75,-84),(20,-45),(55,-5),(92,-45),(77,-83)]
U=[(25,-88),(25,-20),(50,-5),(90,-22)]
M={'a':[B,[(87,-88),(87,-12),(112,-8)]],'b':[[(-9,-5),(30,-28),(63,-160),(50,-255),(32,-150),(32,-30),(62,-5),(105,-60),(90,-97),(132,-79)]],
'c':[[(80,-80),(20,-45),(84,-18)]],'d':[B,[(88,-265),(88,-12),(112,-8)]],'e':[[(-9,-4),(62,-65),(40,-92),(18,-60),(50,-5),(84,-16)]],
'g':[B,[(87,-87),(87,100),(60,138),(38,110),(87,28),(113,-2)]],'h':[K,[(31,-78),(65,-91),(97,-70),(97,-15),(122,-10)]],
'i':[[(26,-88),(26,-10),(50,-8)]],'k':[K,[(31,-80),(85,-75),(50,-48),(80,-15),(106,-12)]],'l':[[(-9,-5),(31,-30),(67,-200),(48,-235),(31,-180),(31,-20),(55,-8)]],
'm':[[(25,-88),(25,-5)],[(25,-75),(62,-92),(88,-70),(88,-5)],[(88,-75),(125,-91),(152,-60),(152,-15),(175,-8)]],
'n':[[(25,-88),(25,-5)],[(25,-75),(65,-91),(91,-60),(91,-12),(116,-9)]],'o':[O],
'p':[[(27,-88),(27,134)],[(27,-75),(65,-91),(92,-60),(90,-15),(117,-9)]],'q':[B,[(87,-88),(87,134)]],
'r':[[(-9,-5),(25,-70),(14,-109),(5,-95),(30,-83),(78,-85),(78,-15),(101,-9)]],'s':[[(-9,-5),(38,-97),(82,-35),(35,-10)]],
't':[[(30,-130),(30,-12),(64,-12)],[(11,-87),(60,-87)]],'u':[U,[(90,-87),(90,-15),(115,-10)]],
'v':[[(-4,-73),(15,-90),(30,-50),(58,-5),(90,-60),(75,-97),(60,-82),(90,-70),(115,-77)]],
'x':[[(17,-67),(40,-91),(66,-65),(66,-30),(40,-5),(16,-18)],[(115,-72),(95,-91),(67,-65),(67,-30),(92,-5),(116,-17)]],
'y':[U,[(90,-87),(90,90),(60,138),(42,110),(90,28),(116,0)]]}
M['ă']=M['a']+[A];M['â']=M['a']+[H(31)];M['đ']=M['d']+[[(57,-162),(107,-162)]];M['ê']=M['e']+[H(14)];M['ô']=[O,H(29)]
M['ơ']=[O,[(77,-90),(104,-110),(99,-126)]];M['ư']=M['u']+[[(90,-92),(122,-110),(120,-124)]]
from skimage.graph import route_through_array
def trace(c):
    fo=font(c);W,HH=900,1700;im=Image.new('L',(W,HH));ImageDraw.Draw(im).text((200,1000),c,font=fo,fill=255,anchor='ls')
    sk=skeletonize(np.array(im)>128);P=np.argwhere(sk);out=[]
    snap=lambda q:tuple(P[np.argmin(((P-np.array([1000+q[1]/190*S,200+q[0]/190*S]))**2).sum(1))])
    for st in M[c]:
        cost=np.where(sk,1.0,400.0);path=[]
        w=[snap(q) for q in st]
        for u,v in zip(w,w[1:]):
            if u==v: continue
            r,_=route_through_array(cost,u,v,fully_connected=True,geometric=True)
            path+=r if not path else r[1:]
            for y,x in r[:-6]: cost[y,x]=max(cost[y,x],6)
        q=np.array(path,float)[:,::-1];k=11
        if len(q)>k: q=np.stack([np.convolve(np.pad(q[:,i],k//2,'edge'),np.ones(k)/k,'valid') for i in(0,1)],1)
        q=np.vstack([q[::9],q[-1:]]);out.append(q.tolist())
    if c=='i':
        t=P[P[:,0]<P[:,0].min()+30].mean(0);out.append([[t[1],t[0]],[t[1]+2,t[0]+2]])
    return [[[round((x-200)/S,3),round((y-1000)/S,3)] for x,y in s] for s in out],fo.getlength(c)/S
D={}
for c in 'aăâbcdđeêghiklmnoôơpqrstuưvxy':
    s,w=trace(c);D[c]={'w':round(w,3),'s':s}
json.dump(D,open('src/strokes.json','w'),separators=(',',':'))
W=Image.new('RGB',(8*230,4*330),'white');d=ImageDraw.Draw(W);col=['red','blue','green','orange','purple','brown','black']
for i,(c,v) in enumerate(D.items()):
    ox,oy=(i%8)*230+45,(i//8)*330+220
    for j,s in enumerate(v['s']):
        P=[(ox+x*190,oy+y*190) for x,y in s];d.line(P,fill=col[j%7],width=5);x,y=P[0];d.ellipse([x-7,y-7,x+7,y+7],fill=col[j%7])
W.save('/tmp/st.png');print(sum(len(v['s']) for v in D.values()))
