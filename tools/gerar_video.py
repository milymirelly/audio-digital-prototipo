# VÍDEO (única mídia gerada por código): o Python desenha 180 quadros (6 s a 30 quadros/s)
# e o FFmpeg junta tudo com uma trilha sonora simples. Rode na raiz do projeto: python3 tools/gerar_video.py
import numpy as np, subprocess, tempfile, wave
from PIL import Image, ImageDraw, ImageFont

# --- trilha sonora: arpejo Dó-Mi-Sol-Dó calculado com seno + harmônicos ---
SR = 44100
def nota(freq, dur):
    t = np.arange(int(SR * dur)) / SR
    return sum(np.sin(2*np.pi*freq*k*t) / k for k in range(1, 6)) * np.exp(-3*t)
som = np.concatenate([nota(f, 0.6) for f in (523, 659, 784, 1047)])
pasta = tempfile.mkdtemp()
w = wave.open(f"{pasta}/trilha.wav", "wb"); w.setnchannels(1); w.setframerate(SR); w.setsampwidth(2)
w.writeframes((som / abs(som).max() * 0.8 * 32767).astype("<i2").tobytes()); w.close()

# --- quadros ---
fonte = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 19)
TEXTOS = ["1  Som analógico: uma onda contínua",
          "2  Amostragem: medir em intervalos iguais",
          "3  Quantização: 3 bits = 8 níveis"]
for f in range(180):
    etapa = f // 60                                              # 0, 1 ou 2 (2 segundos cada)
    quadro = Image.new("RGB", (640, 360), (16, 30, 43)); d = ImageDraw.Draw(quadro)
    onda = lambda x: np.sin((x + f * 4) / 50)                    # a onda se move para a esquerda
    y = lambda v: 190 - 100 * v
    d.line([(x, y(onda(x))) for x in range(0, 641, 2)], fill=(77, 208, 200), width=3)
    for x in range(0, 641, 40):
        v = onda(x)
        if etapa == 2: v = round((v + 1) / 2 * 7) / 7 * 2 - 1    # quantização: 8 níveis
        if etapa >= 1: d.ellipse([x-5, y(v)-5, x+5, y(v)+5], fill=(250, 249, 245))
    d.text((20, 20), TEXTOS[etapa], font=fonte, fill=(250, 249, 245))
    quadro.save(f"{pasta}/q{f:03d}.png")
    if f == 100: quadro.save("video/capa.png")
subprocess.run(f"ffmpeg -y -loglevel error -framerate 30 -i {pasta}/q%03d.png -stream_loop -1 -i {pasta}/trilha.wav "
               "-t 6 -c:v libx264 -pix_fmt yuv420p -c:a aac video/amostragem.mp4", shell=True, check=True)
