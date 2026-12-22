# Original music-box melody for the film. Usage: python3 music.py out.wav
import sys, wave, numpy as np
SR=44100; T=21; L=np.zeros(SR*T); rng=np.random.default_rng(3)
f=lambda m:440*2**((m-69)/12)
def note(m,t,v,d=2.6,soft=False):
    n=int(SR*d); i=int(SR*t); x=np.arange(n)/SR
    parts=[(1,1,1.6),(2,.35,2.4),(3,.10,4)] if soft else [(1,1,2.0),(2,.22,3),(4,.20,6),(6.2,.05,12)]
    y=sum(a*np.sin(2*np.pi*f(m)*k*x)*np.exp(-x*r) for k,a,r in parts)*np.minimum(1,x/(.012 if soft else .003))*np.minimum(1,(d-x)/.1)
    e=min(len(L),i+n); L[i:e]+=v*y[:e-i]
b=.40; ch=[(50,57,62,66),(47,54,59,62),(43,50,55,59),(45,52,57,61)]
mel=[78,None,81,None,86,85,81,None, 83,None,78,None,74,None,76,78, 79,None,83,None,86,None,83,81, 81,None,76,None,79,78,76,None]
for bar in range(6):
    c=ch[bar%4] if bar<5 else ch[0]
    for k in range(8):
        t=.3+(bar*8+k)*b
        if bar==5 and k>0: break
        note(c[[0,1,2,3,2,1,2,3][k]],t,.20,2.4,True)
        m=mel[(bar%4)*8+k]
        if bar>0 and m: note(m,t+rng.uniform(0,.012),.20)
for k,m in enumerate((62,66,69,74,78,86)): note(m,.3+40*b+k*.09,.2,4)
out=np.stack([L,L],1)
for c,ds in enumerate(((.11,.23,.37,.53),(.13,.27,.41,.59))):
    for q,d in enumerate(ds): n=int(d*SR); out[n:,c]+=L[:-n]*.30*.68**q
out[-SR*2:]*=np.linspace(1,0,SR*2)[:,None]; out*=.8/abs(out).max()
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
