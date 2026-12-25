# Kiểm tra: mọi lời trong phrases.json đều có tệp giọng, đủ dài, không câm
import json,os,sys
def fnv(s):
    h=0x811c9dc5
    for b in s.encode(): h^=b; h=(h*0x01000193)&0xffffffff
    return f'{h:08x}'
P=json.load(open('voice/phrases.json',encoding='utf-8'));A=P['s']+P['w']
miss=[x for x in A if not os.path.exists(f'web/vo/{fnv(x)}.mp3')];tiny=[x for x in A if x not in miss and os.path.getsize(f'web/vo/{fnv(x)}.mp3')<1100]
print('tổng',len(A),'thiếu',len(miss),miss[:15],'tệp quá ngắn',len(tiny),tiny[:15]);json.dump({'thieu':len(miss)},open('web/vo/times.json','w'))
if '--so' in sys.argv: open('/tmp/thieu','w').write(str(len(miss)))
