# Laboratório de Áudio Digital para Sistemas Multimídia

Software educacional interativo sobre **áudio digital**, feito para a disciplina de Sistemas Multimídia (Unidade 2). O site funciona direto no navegador, sem instalar nada, e o aluno pode estudar os módulos em qualquer ordem.

**Acesse:** https://milymirelly.github.io/audio-digital-prototipo/

## Como o site funciona

O menu lateral tem 5 módulos que podem ser abertos em qualquer ordem (navegação não-linear). Uma barra de progresso no topo mostra quantos módulos já foram visitados.

| Módulo | Conteúdo | Recursos interativos |
|---|---|---|
| 1. O som e a onda | Frequência, amplitude e timbre | Oscilador com escolha de timbre e de taxa de amostragem, osciloscópio em tempo real e players de áudio |
| 2. Do analógico ao digital | Amostragem, Nyquist, quantização e codificação PCM | Diagrama vetorial clicável e animação com controle de amostras e de bits |
| 3. Formatos e pixels | WAV, FLAC, MP3/AAC e MIDI; imagem matricial | Tabela comparativa e inspetor de pixels com controle de pixelização |
| 4. MIDI e vídeo | Mensagens MIDI e vídeo digital | Teclado MIDI com 3 timbres, monitor de mensagens, melodia e vídeo com capítulos |
| 5. Quiz final | Avaliação dos conteúdos | 5 perguntas sorteadas de um banco de 17, com percentual de acerto e revisão dos erros |

## As 6 mídias do protótipo

| Mídia | Onde aparece | Arquivo / técnica |
|---|---|---|
| Imagem matricial | Módulo 3 | `img/foto_original.png` e `img/foto_baixa_resolucao.png` |
| Imagem vetorial | Módulo 2 | Diagrama em SVG no código da página e `img/onda.svg` |
| Áudio digitalizado | Módulo 1 | `audio/tom_44k_16bit.wav`, `audio/tom_8k_8bit.wav` e oscilador em tempo real |
| Música (MIDI) | Módulo 4 | `midi/melodia.mid` e teclado MIDI interativo |
| Vídeo | Módulo 4 | `video/amostragem.mp4` |
| Animação | Módulo 2 | Animação em Canvas de amostragem e quantização |

## Quiz

- Banco com 17 perguntas (arquivo `js/quiz.js`).
- A cada tentativa, 5 perguntas são sorteadas.
- Ao final, o sistema mostra o percentual de acerto e lista o que foi errado, com a resposta certa.
- O botão "Nova tentativa" sorteia outras 5 perguntas.

## Ferramentas utilizadas

- **HTML5, CSS3 e JavaScript** para a estrutura, o visual e a interatividade.
- **Web Audio API** para o oscilador, o osciloscópio e o teclado MIDI.
- **Canvas** para a animação de amostragem e quantização e para o inspetor de pixels.
- **SVG** para o diagrama vetorial.
- **Python (NumPy, Pillow) e FFmpeg** para gerar as mídias de exemplo (script em `tools/gerar_midias.py`).
- **Google Fonts** (Bricolage Grotesque e Figtree) para a tipografia.
- **Git e GitHub Pages** para versionar e publicar o site.

## Estrutura do projeto

```
audio-digital-prototipo/
├── index.html          página única com os 5 módulos
├── css/style.css       visual do site
├── js/app.js           navegação, áudio, animações, MIDI e quiz
├── js/quiz.js          banco de perguntas
├── img/                imagem matricial e imagem vetorial
├── audio/              arquivos WAV
├── midi/               arquivo MIDI
├── video/              vídeo em MP4
├── tools/              script que gera as mídias de exemplo
└── README.md
```

## Como executar

**Online:** abra o endereço do site, no topo deste arquivo.

**No computador:** baixe o repositório (Code → Download ZIP), extraia e abra o `index.html` no navegador. O áudio só começa depois de um clique, regra dos navegadores.

## Como editar

- **Textos e módulos:** `index.html`
- **Cores e fontes:** `css/style.css`
- **Perguntas do quiz:** `js/quiz.js`. Cada pergunta segue o formato `["pergunta", ["opção A","opção B","opção C","opção D"], índice_da_correta]`, com o índice começando em 0.
- **Mídias:** substitua os arquivos das pastas `img`, `audio`, `midi` e `video` mantendo os mesmos nomes.
