"""Google đọc "ưu" và một số tiếng (cứu, lưu, hưu...) thành "iu". Dựng lại: trộn phổ từ tiếng có vần ư sang tiếng có vần u
cùng âm đầu, cùng thanh, cùng giọng (bộ mã hoá giọng WORLD). Cần pip install pyworld."""
import subprocess, os, numpy as np, pyworld as pw
from am_i import fnv
O='web/vo'
def pcm(t): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'{O}/{fnv(t)}.mp3','-f','s16le','-ac','1','-ar','24000','-'],capture_output=True,check=True).stdout,'<i2').astype(float)/32768
def an(t):
    x=pcm(t);f,tt=pw.harvest(x,24000);f=pw.stonemask(x,f,tt,24000);s=pw.cheaptrick(x,f,tt,24000,fft_size=2048);a=pw.d4c(x,f,tt,24000,fft_size=2048);v=np.where(f>0)[0]
    g=max(np.split(v,np.where(np.diff(v)>6)[0]+1),key=len);return f,s,a,g[0],g[-1]
def morph(ts,out,knots):
    A=[an(t) for t in ts];f0,s0,a0,b0,e0=A[0];n=len(f0);n=int(b0+(e0-b0)*1.12)+(n-e0);F=np.zeros(n);S=np.zeros((n,1025));P=np.ones((n,1025));L=n-(len(f0)-e0)-b0
    for i in range(n):
        if i<b0:F[i],S[i],P[i]=0,s0[i],a0[i];continue
        u=(i-b0)/L;k=min(u,1);w=np.zeros(len(ts))
        for j in range(len(ts)): w[j]=1
        pos=np.interp(k,knots,range(len(ts)));w=np.clip(1-np.abs(np.arange(len(ts))-pos),0,1)
        ls=0;lf=0;ap=0
        for (f,s,a,b,e),q in zip(A,w):
            if q==0:continue
            j=min(len(f)-1,int(round(b+(e-b)*u)));ls=ls+q*np.log(s[j]+1e-16);ap=ap+q*a[j];lf+=q*np.log(f[j] if f[j]>0 else f[max(b,min(e,j))] or 200)
        S[i]=np.exp(ls);P[i]=ap;F[i]=np.exp(lf) if u<=1 else 0
    y=pw.synthesize(F,S,P,24000);y=y/np.abs(y).max()*.8;r=(y*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar','24000','-ac','1','-i','-','-af','afade=t=in:d=0.01,apad=pad_dur=0.06','-b:a','48k',f'{O}/{fnv(out)}.mp3'],input=r,check=True)
def lam():
    U=[.25,.72]
    for o,a,b in [('bưu','bư','bu'),('cứu','cứ','cú'),('hưu','hư','hu'),('hữu','hữ','hũ'),('lưu','lư','lu'),('ngưu','ngư','ngu'),('sưu','sư','su')]:
        morph([a,b],o,U)
    morph(['khứ','khớ','khú'],'khướu',[.1,.45,.85])
    morph(['ư','u'],'ưu',U)
if __name__=='__main__': lam()
