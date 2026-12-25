#!/usr/bin/env python3
"""Thu giọng thuyết minh (vi-VN-HoaiMyNeural) cho voice/phrases.json -> web/vo/<mã>.mp3 và web/vo/times.json."""
import asyncio, json, os, sys, tempfile
import edge_tts
VOICE='vi-VN-HoaiMyNeural'; OUT='web/vo'
def fnv(s):
    h=0x811c9dc5
    for b in s.encode(): h^=b; h=(h*0x01000193)&0xffffffff
    return f'{h:08x}'
async def make(text, timed, sem, T):
    path=f'{OUT}/{fnv(text)}.mp3'; n=len(text.split())
    rate='-18%' if timed else ('-14%' if n<=2 else '-6%')
    async with sem:
        for a in range(6):
            try:
                c=edge_tts.Communicate(text if n>2 else text+'.',VOICE,rate=rate,pitch='+8Hz',boundary='WordBoundary')
                data=b''; tm=[]
                async for ch in c.stream():
                    if ch['type']=='audio': data+=ch['data']
                    elif ch['type']=='WordBoundary': tm.append([ch['offset']//10000,ch['duration']//10000,len(ch['text'].split())])
                if len(data)<800: raise RuntimeError('rỗng')
                fd,tmp=tempfile.mkstemp(suffix='.mp3'); os.write(fd,data); os.close(fd)
                trim='areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse,apad=pad_dur=0.08'
                if not timed: trim='silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.02,'+trim
                p=await asyncio.create_subprocess_exec('ffmpeg','-y','-loglevel','error','-i',tmp,'-af',trim+',loudnorm=I=-17:TP=-1.5:LRA=11' if n>2 else trim+',volume=2dB','-ar','24000','-ac','1','-b:a','48k',path)
                await p.wait(); os.unlink(tmp)
                if p.returncode==0 and os.path.getsize(path)>500:
                    if timed: T[fnv(text)]=tm
                    return True
            except Exception as e:
                if a>3: print('retry',a,text,repr(e)[:120],file=sys.stderr)
                await asyncio.sleep(1.5+a*4)
        print('LỖI',text,file=sys.stderr); return False
async def main():
    P=json.load(open('voice/phrases.json',encoding='utf-8')); os.makedirs(OUT,exist_ok=True)
    try: T=json.load(open(f'{OUT}/times.json'))
    except Exception: T={}
    want={fnv(x) for x in P['w']+P['s']}
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and f[:-4] not in want: os.remove(f'{OUT}/{f}')
    todo=[(x,False) for x in P['w'] if not os.path.exists(f'{OUT}/{fnv(x)}.mp3')]+[(x,True) for x in P['s'] if not os.path.exists(f'{OUT}/{fnv(x)}.mp3') or fnv(x) not in T]
    print('cần thu',len(todo),'/',len(want)); sem=asyncio.Semaphore(12)
    r=await asyncio.gather(*(make(x,t,sem,T) for x,t in todo))
    json.dump({k:v for k,v in T.items() if k in want},open(f'{OUT}/times.json','w'),separators=(',',':'))
    print('xong',sum(r),'lỗi',len(r)-sum(r))
asyncio.run(main())
