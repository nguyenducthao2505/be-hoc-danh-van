#!/usr/bin/env python3
"""Thu giọng thuyết minh bằng giọng Google tiếng Việt cho voice/phrases.json -> web/vo/<mã>.mp3.
Chạy theo thứ tự ưu tiên (bài học trước, xưởng ghép tiếng sau), giãn nhịp để không gửi dồn dập; phần còn thiếu thu ở lượt sau."""
import json, os, subprocess, sys, tempfile, time, random
from gtts import gTTS
OUT='web/vo'; LIMIT=float(os.environ.get('PHUT','50'))*60; t0=time.time()
def fnv(s):
    h=0x811c9dc5
    for b in s.encode(): h^=b; h=(h*0x01000193)&0xffffffff
    return f'{h:08x}'
def make(text):
    n=len(text.split()); fd,tmp=tempfile.mkstemp(suffix='.mp3'); os.close(fd)
    gTTS(text,lang='vi').save(tmp)
    tempo=.9 if n<=2 else .94
    sil='silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp,'-af',f'{sil},atempo={tempo},volume=3dB,alimiter=limit=0.95,apad=pad_dur=0.08','-ar','24000','-ac','1','-b:a','48k',f'{OUT}/{fnv(text)}.mp3'],check=True)
    os.unlink(tmp)
P=json.load(open('voice/phrases.json',encoding='utf-8')); os.makedirs(OUT,exist_ok=True)
allp=P['s']+P['w']; want={fnv(x) for x in allp}
for f in os.listdir(OUT):
    if f[:-4] not in want: os.remove(f'{OUT}/{f}')
K,N=(int(v) for v in os.environ.get('PHAN','0/1').split('/'))
todo=[x for i,x in enumerate(allp) if i%N==K and not os.path.exists(f'{OUT}/{fnv(x)}.mp3')]; print('cần thu',len(todo),'/',len(want),flush=True)
todo=[x for x in todo if x not in('i','y','ưu','cứu','lưu','hưu','hữu','sưu','bưu','ngưu','khướu')]  # Google đọc thành 'i ngắn', 'y dài' ; 'ưu' thành 'iu' -> dùng tools/am_i.py, tools/am_uu.py
ok=bad=streak=0
for x in todo:
    if time.time()-t0>LIMIT: print('hết giờ lượt này'); break
    try: make(x); ok+=1; streak=0; time.sleep(.12+random.random()*.12)
    except Exception as e:
        bad+=1; streak+=1; print('LỖI',x,repr(e)[:140],flush=True)
        if streak>=6: print('Google tạm từ chối, dừng để thu tiếp lượt sau'); break
        time.sleep(8*streak)
    if ok and ok%500==0: print(ok,round(time.time()-t0),'giây',flush=True)
left=len([x for i,x in enumerate(allp) if i%N==K and not os.path.exists(f'{OUT}/{fnv(x)}.mp3')])
print('xong',ok,'lỗi',bad,'còn thiếu',left)
