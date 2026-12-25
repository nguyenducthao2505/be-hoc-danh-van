"""Google đọc chữ "i" thành "i ngắn", "y" thành "y dài". Tạo âm /i/ thuần: lấy phần nguyên âm của tiếng "xi" (cùng giọng)."""
import array, math, os, subprocess, sys
def fnv(s):
    h=0x811c9dc5
    for b in s.encode(): h^=b; h=(h*0x01000193)&0xffffffff
    return f'{h:08x}'
def lam(out='web/vo'):
    x=array.array('h',subprocess.run(['ffmpeg','-loglevel','error','-i',f'{out}/{fnv("xi")}.mp3','-f','s16le','-ac','1','-ar','24000','-'],capture_output=True,check=True).stdout)
    n=240; w=[x[i:i+n] for i in range(0,len(x)-n,n)]
    zc=[sum((a<0)!=(b<0) for a,b in zip(f,f[1:])) for f in w]; e=[math.sqrt(sum(v*v for v in f)/n) for f in w]; m=max(e)
    k=next(i for i in range(len(w)-3) if all(zc[j]<22 and e[j]>.4*m for j in range(i,i+3)))+1
    s=k*n/24000
    for t in('i','y'):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{s:.3f}','-i',f'{out}/{fnv("xi")}.mp3','-af','atempo=0.8,afade=t=in:d=0.03,alimiter=limit=0.95','-ar','24000','-ac','1','-b:a','48k',f'{out}/{fnv(t)}.mp3'],check=True)
    print('âm i cắt từ',round(s,3),'giây')
if __name__=='__main__': lam()
