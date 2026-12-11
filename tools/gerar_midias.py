# Gera as 5 mídias que faltam: SVG, PNG, GIF, WAV (2 qualidades) e MIDI + MP3.
# Rode na raiz do projeto: python3 tools/gerar_midias.py   (precisa de NumPy, SciPy, Pillow, mido, espeakng-loader e FFmpeg)
import ctypes, wave, subprocess, numpy as np, mido
from scipy.signal import resample_poly
from PIL import Image, ImageDraw, ImageFont
import espeakng_loader as E

ACC=(8,126,139); INK=(23,48,66); BG=(244,248,251); GRID=(213,226,233)
FB="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; FR="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def grava_wav(caminho, x, sr, bits=16):
    x=np.clip(x,-1,1)
    w=wave.open(caminho,"wb"); w.setnchannels(1); w.setframerate(sr); w.setsampwidth(bits//8)
    d=(x*32767).astype("<i2") if bits==16 else ((x*127)+128).astype("u1")
    w.writeframes(d.tobytes()); w.close()

# ---------- 3. ÁUDIO: narração sintetizada (espeak-ng, pt-br) ----------
TEXTO=("Olá! Nesta narração vamos falar de áudio digital. O som é uma onda contínua. "
"Para guardá-la no computador, medimos a onda muitas vezes por segundo. Isso se chama amostragem. "
"Um CD faz quarenta e quatro mil e cem medidas por segundo. "
"Depois, cada medida é arredondada para um número. Isso se chama quantização. "
"Com dezesseis bits, existem mais de sessenta e cinco mil níveis. "
"No telefone, a taxa é de oito mil hertz, e por isso a voz fica abafada.")
lib=ctypes.CDLL(E.get_library_path()); buf=[]
CB=ctypes.CFUNCTYPE(ctypes.c_int,ctypes.POINTER(ctypes.c_short),ctypes.c_int,ctypes.c_void_p)
def cb(w,n,ev):
    if w and n>0: buf.append(np.ctypeslib.as_array(w,shape=(n,)).copy())
    return 0
cbf=CB(cb)
lib.espeak_Initialize.restype=ctypes.c_int
sr0=lib.espeak_Initialize(2,0,E.get_data_path().rsplit("/espeak-ng-data",1)[0].encode(),0)
lib.espeak_SetSynthCallback(cbf); lib.espeak_SetVoiceByName(b"pt-br")
lib.espeak_SetParameter(1,150,0)
b=TEXTO.encode("utf-8"); lib.espeak_Synth(b,len(b)+1,0,1,0,1,None,None); lib.espeak_Synchronize()
voz=np.concatenate(buf).astype(float)/32768; voz/=abs(voz).max()/0.85
voz44=resample_poly(voz,44100,sr0)
grava_wav("audio/narracao.wav",voz44,44100,16)
v8=resample_poly(voz44,80,441)                       # 44.100 -> 8.000 Hz
grava_wav("audio/narracao_8k_8bit.wav",v8,8000,8)
print("narração:",len(voz44)/44100,"s")

# ---------- 1. IMAGEM VETORIAL: anatomia da onda (SVG escrito à mão por código) ----------
x0,T,A,cy=70,200,85,150
pts=" ".join(f"{x0+i:.0f},{cy-A*np.sin(2*np.pi*i/T):.1f}" for i in range(0,3*T+1,4))
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 340" font-family="Inter,Arial,sans-serif">
<title>Anatomia de uma onda sonora</title>
<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#173042"/></marker></defs>
<rect width="760" height="340" rx="14" fill="#f4f8fb"/>
<line x1="{x0}" y1="{cy}" x2="730" y2="{cy}" stroke="#173042" stroke-width="1.5" marker-end="url(#a)"/>
<line x1="{x0}" y1="30" x2="{x0}" y2="270" stroke="#173042" stroke-width="1.5"/>
<line x1="{x0}" y1="{cy-A}" x2="730" y2="{cy-A}" stroke="#bbb" stroke-dasharray="5 5"/>
<polyline points="{pts}" fill="none" stroke="#087e8b" stroke-width="3.5" stroke-linejoin="round"/>
<line x1="{x0+T//4}" y1="{cy-2}" x2="{x0+T//4}" y2="{cy-A+2}" stroke="#173042" stroke-width="2" marker-start="url(#a)" marker-end="url(#a)"/>
<text x="{x0+T//4+10}" y="{cy-A//2+5}" font-size="15" font-weight="600" fill="#173042">Amplitude (A)</text>
<line x1="{x0+T//4}" y1="{cy-A-14}" x2="{x0+T//4+T}" y2="{cy-A-14}" stroke="#173042" stroke-width="2" marker-start="url(#a)" marker-end="url(#a)"/>
<text x="{x0+T//4+T//2}" y="{cy-A-22}" font-size="15" font-weight="600" text-anchor="middle" fill="#173042">Período (T)</text>
<text x="730" y="{cy+22}" font-size="13" text-anchor="end" fill="#555">tempo (s)</text>
<text x="{x0-8}" y="{cy-A+4}" font-size="12" text-anchor="end" fill="#555">+1</text>
<text x="{x0-8}" y="{cy+A+4}" font-size="12" text-anchor="end" fill="#555">−1</text>
<text x="{x0-8}" y="{cy+4}" font-size="12" text-anchor="end" fill="#555">0</text>
<rect x="470" y="272" width="250" height="56" rx="10" fill="#fff" stroke="#087e8b" stroke-width="1.5"/>
<text x="595" y="298" font-size="20" font-weight="600" text-anchor="middle" fill="#173042">f = 1 / T</text>
<text x="595" y="318" font-size="12" text-anchor="middle" fill="#555">frequência em Hz = ciclos por segundo</text>
</svg>'''
open("img/onda.svg","w",encoding="utf-8").write(svg)

# ---------- 2. IMAGEM MATRICIAL: forma de onda ampliada até as amostras (PNG feito com Pillow) ----------
N=64; e=np.convolve(voz44**2,np.ones(2000)/2000,"same"); c=int(np.argmax(e)); seg=voz44[c:c+N]
W,H=960,440; im=Image.new("RGB",(W,H),BG); d=ImageDraw.Draw(im); f=ImageFont.truetype(FR,14); fb=ImageFont.truetype(FB,18)
l,r,t,bm=70,930,60,380; cy=(t+bm)//2; hh=(bm-t)//2-10
for k in range(-4,5): d.line([(l,cy-k*hh//4),(r,cy-k*hh//4)],fill=GRID)
for i in range(0,N,8): x=l+i*(r-l)/(N-1); d.line([(x,t),(x,bm)],fill=GRID); d.text((x-8,bm+8),str(i),font=f,fill=(90,90,90))
d.line([(l,cy),(r,cy)],fill=INK,width=2)
P=[(l+i*(r-l)/(N-1),cy-seg[i]/max(abs(seg).max(),1e-9)*hh) for i in range(N)]
d.line(P,fill=(119,207,211),width=2)
for x,y in P: d.line([(x,cy),(x,y)],fill=ACC,width=2); d.ellipse([x-5,y-5,x+5,y+5],fill=ACC,outline=INK)
d.text((l,16),"Forma de onda ampliada: cada ponto é uma amostra (64 amostras = 1,5 ms)",font=fb,fill=INK)
d.text((l-10,bm+30),"número da amostra",font=f,fill=(90,90,90)); d.text((8,t-4),"+1",font=f,fill=(90,90,90)); d.text((8,bm-14),"−1",font=f,fill=(90,90,90))
im.save("img/forma_de_onda.png",optimize=True)

# ---------- 5. ANIMAÇÃO: onda -> amostragem -> quantização (GIF de 4 s) ----------
quadros=[]; fn=ImageFont.truetype(FB,20); fs=ImageFont.truetype(FR,15)
def onda(x,ph): return np.sin((x+ph)/48)
for q in range(50):
    ph=q*5; im=Image.new("RGB",(640,360),BG); d=ImageDraw.Draw(im); y=lambda v:200-100*v
    for k in range(-3,4): d.line([(0,y(k/3.5)),(640,y(k/3.5))],fill=GRID)
    et=0 if q<16 else 1 if q<32 else 2
    d.line([(x,y(onda(x,ph))) for x in range(0,641,2)],fill=(235,190,175) if et else ACC,width=3)
    xs=range(10,640,30); prog=min(1,(q-16)/10) if et>=1 else 0; mix=min(1,(q-32)/8) if et==2 else 0
    for i,x in enumerate(xs):
        if et==0 or (i/len(xs)>prog and et==1): continue
        v=onda(x,ph); vq=round((v+1)/2*7)/7*2-1; vv=v+(vq-v)*mix
        if et==2: d.line([(x,y(0)+0),(x,y(vv))],fill=(200,200,190),width=1); d.line([(x-15,y(vv)),(x+15,y(vv))],fill=INK,width=3)
        d.ellipse([x-5,y(vv)-5,x+5,y(vv)+5],fill=ACC if et==2 else INK)
    d.text((20,16),["1  Som analógico: onda contínua","2  Amostragem: medir em intervalos iguais","3  Quantização: 3 bits = 8 níveis"][et],font=fn,fill=INK)
    d.text((20,330),"tempo →",font=fs,fill=(110,110,110)); quadros.append(im)
quadros[0].save("img/amostragem.gif",save_all=True,append_images=quadros[1:],duration=80,loop=0,optimize=True)

# ---------- 4. MÚSICA MIDI (mido) + renderização em MP3 ----------
mid=mido.MidiFile(ticks_per_beat=480); tr=mido.MidiTrack(); mid.tracks.append(tr)
tr.append(mido.MetaMessage("track_name",name="Melodia",time=0)); tr.append(mido.MetaMessage("set_tempo",tempo=mido.bpm2tempo(100),time=0))
tr.append(mido.Message("program_change",program=0,time=0))
mel=[(60,1),(64,1),(67,1),(64,1),(69,1),(67,1),(64,1),(62,1),(60,.5),(62,.5),(64,1),(60,2)]
for n,dur in mel:
    tr.append(mido.Message("note_on",note=n,velocity=90,time=0)); tr.append(mido.Message("note_off",note=n,velocity=0,time=int(480*dur*.95)))
mid.save("midi/melodia.mid")
# renderiza o próprio arquivo .mid com um sintetizador simples
m2=mido.MidiFile("midi/melodia.mid"); SR=44100; t_s=0; ev=[]
for msg in m2:
    t_s+=msg.time
    if msg.type=="note_on" and msg.velocity>0: ev.append([t_s,msg.note,msg.velocity,None])
    elif msg.type=="note_off" or (msg.type=="note_on" and msg.velocity==0):
        for e_ in reversed(ev):
            if e_[1]==msg.note and e_[3] is None: e_[3]=t_s; break
out=np.zeros(int((t_s+1.5)*SR))
for ini,n,vel,fim in ev:
    dur=fim-ini+0.6; tt=np.arange(int(dur*SR))/SR; fr=440*2**((n-69)/12)
    s=sum(np.sin(2*np.pi*fr*k*tt)/k**1.5 for k in range(1,7))
    env=np.minimum(tt/0.01,1)*np.exp(-2.2*tt); a=int(ini*SR); out[a:a+len(s)]+=s*env*vel/127
grava_wav("/tmp/melodia.wav",out/abs(out).max()*0.85,SR,16)
subprocess.run("ffmpeg -y -loglevel error -i /tmp/melodia.wav -codec:a libmp3lame -b:a 128k audio/melodia.mp3",shell=True,check=True)
print("ok")
