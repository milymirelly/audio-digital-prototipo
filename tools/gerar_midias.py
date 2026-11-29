import numpy as np, wave, struct, subprocess, os
from PIL import Image, ImageDraw
def tone(rate):
    tt=np.arange(int(rate*2))/rate
    return (0.6*np.sin(2*np.pi*440*tt)+0.25*np.sin(2*np.pi*880*tt))*np.minimum(1,(2-tt)*3)
for name,rate,bits in [("tom_44k_16bit.wav",44100,16),("tom_8k_8bit.wav",8000,8)]:
    yy=tone(rate); w=wave.open("audio/"+name,"wb"); w.setnchannels(1); w.setframerate(rate); w.setsampwidth(bits//8)
    w.writeframes((yy*32000).astype('<i2').tobytes() if bits==16 else ((yy*100)+128).astype('u1').tobytes()); w.close()
def vlq(n):
    b=[n&0x7f]; n>>=7
    while n: b.append((n&0x7f)|0x80); n>>=7
    return bytes(reversed(b))
tr=b'\x00\xff\x51\x03\x07\xa1\x20\x00\xc0\x00'
for n in [60,62,64,65,67,65,64,62,60,64,67,72]: tr+=b'\x00\x90'+bytes([n,90])+vlq(240)+b'\x80'+bytes([n,0])+vlq(0)
tr+=b'\x00\xff\x2f\x00'
open("midi/melodia.mid","wb").write(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(tr))+tr)
W,H=480,300; a=np.zeros((H,W,3),'u1'); x=np.linspace(0,1,W); yv=np.linspace(0,1,H)[:,None]
a[...,0]=(40+180*x)[None,:]; a[...,1]=(60+150*yv)*np.ones((1,W)); a[...,2]=200-120*x[None,:]*yv
im=Image.fromarray(a); d=ImageDraw.Draw(im)
for i in range(0,W,6):
    h=int(60+50*np.sin(i/20)*np.sin(i/57)); d.line([i,H//2-h,i,H//2+h],fill=(255,255,255),width=3)
im.save("img/foto_original.png"); im.resize((40,25),Image.NEAREST).resize((480,300),Image.NEAREST).save("img/foto_baixa_resolucao.png")
os.makedirs("/tmp/fr",exist_ok=True)
for f in range(90):
    im=Image.new("RGB",(640,360),(18,24,48)); d=ImageDraw.Draw(im)
    g=lambda i:180-int(110*np.sin((i+f*6)/40))
    d.line([(i,g(i)) for i in range(0,640,2)],fill=(80,220,255),width=3)
    n=4+f//10
    for k in range(n*8):
        px=int(k*640/(n*8)); d.ellipse([px-4,g(px)-4,px+4,g(px)+4],fill=(255,200,60))
    d.text((12,10),"Amostragem: mais pontos = melhor fidelidade (%d)"%(n*8),fill=(255,255,255)); im.save("/tmp/fr/f%03d.png"%f)
subprocess.run("ffmpeg -y -loglevel error -framerate 30 -i /tmp/fr/f%03d.png -i audio/tom_44k_16bit.wav -t 3 -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest video/amostragem.mp4",shell=True)
