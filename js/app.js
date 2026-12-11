const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// ---------- Navegação não-linear + progresso ----------
const seen=new Set();
function go(n){$$('.mod').forEach(m=>m.classList.toggle('on',m.id==='m'+n));
 $$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.m==n));
 seen.add(+n);$$('#nav button').forEach(b=>b.classList.toggle('done',seen.has(+b.dataset.m)));$('#pt').textContent=seen.size+' de 5 módulos';$('#pb').style.width=seen.size*20+'%';scrollTo(0,0)}
$$('#nav button').forEach(b=>b.onclick=()=>go(b.dataset.m));
$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));go(1);
let ac;const ctx=()=>ac||(ac=new AudioContext());
// ---------- Módulo 1: oscilador com taxa de amostragem escolhida ----------
const wave=(t,p)=>t==='sine'?Math.sin(2*Math.PI*p):t==='square'?(p<.5?1:-1):t==='triangle'?4*Math.abs(p-.5)-1:2*p-1;
let src,gn,an,on=false;
function stop(){if(src){try{src.stop()}catch(e){}src=null}}
function build(){stop();const c=ctx(),sr=+$('#fs').value,f=+$('#fr').value,w=$('#wf').value;
 const b=c.createBuffer(1,sr,sr),d=b.getChannelData(0);for(let i=0;i<sr;i++)d[i]=wave(w,(i*f/sr)%1);
 src=c.createBufferSource();src.buffer=b;src.loop=true;gn=c.createGain();gn.gain.value=$('#am').value/100;
 an=an||c.createAnalyser();an.fftSize=2048;src.connect(gn).connect(an).connect(c.destination);src.start()}
$('#pl').onclick=()=>{on=!on;if(on)build();else stop();$('#pl').textContent=on?'Desligar':'Ligar som'};
['fr','wf','fs'].forEach(i=>$('#'+i).oninput=()=>{$('#frv').textContent=$('#fr').value;if(on)build()});
$('#am').oninput=()=>{$('#amv').textContent=$('#am').value;if(gn)gn.gain.value=$('#am').value/100};
const sc=$('#sc').getContext('2d');
function scope(){const W=640,H=150;sc.clearRect(0,0,W,H);sc.strokeStyle='#087e8b';sc.lineWidth=2;sc.beginPath();
 if(on&&an){const d=new Uint8Array(an.fftSize);an.getByteTimeDomainData(d);for(let i=0;i<600;i++)sc.lineTo(i*W/600,d[i]/255*H)}
 else{sc.moveTo(0,H/2);sc.lineTo(W,H/2)}sc.stroke();requestAnimationFrame(scope)}scope();
// ---------- Módulo 2: diagrama SVG + animação ----------
const TX=['Etapa 1: o microfone gera uma tensão elétrica que varia continuamente.',
'Etapa 2: a amostragem mede a onda em intervalos regulares. Pelo teorema de Nyquist, a taxa deve ser pelo menos o dobro da maior frequência.',
'Etapa 3: a quantização arredonda cada medida para um de 2ⁿ níveis. Menos bits = mais degraus e mais ruído.',
'Etapa 4: cada nível vira um número binário (PCM). O fluxo de bits por segundo é a taxa de bits (bitrate).'];
$$('#dg g').forEach(g=>g.onclick=()=>{$$('#dg g').forEach(x=>x.classList.remove('on'));g.classList.add('on');$('#dgt').textContent=TX[g.dataset.s]});
// ---------- Módulo 2: calculadora de tamanho ----------
function calc(){const f=+$('#cf').value,b=+$('#cb').value,c=+$('#cc').value,m=+$('#cm').value;$('#cmv').textContent=m;
 const kbps=f*b*c/1000,mb=f*b/8*c*60*m/1e6,mp3=128000/8*60*m/1e6,fm=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1});
 $('#cr').innerHTML='Taxa de bits = '+f.toLocaleString('pt-BR')+' × '+b+' × '+c+' = <b>'+fm(kbps)+' kbps</b><br>Tamanho de '+m+' min sem compressão (WAV): <b>'+fm(mb)+' MB</b><br>O mesmo tempo em MP3 a 128 kbps: <b>'+fm(mp3)+' MB</b> (cerca de '+fm(mb/mp3)+' vezes menor)'}
['cf','cb','cc','cm'].forEach(i=>$('#'+i).oninput=calc);calc();
// ---------- Módulo 4: teclado MIDI e capítulos do vídeo ----------
const N=[60,62,64,65,67,69,71,72],NM=['Dó','Ré','Mi','Fá','Sol','Lá','Si','Dó'],log=[];
function note(m,d=.4){const c=ctx(),o=c.createOscillator(),g=c.createGain(),tp=$('#tb').value;o.type=tp;
 o.frequency.value=440*2**((m-(tp==='sawtooth'?81:69))/12);g.gain.setValueAtTime(.25,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);
 o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+d);
 log.unshift('Note On  canal 1  nota '+m+' (0x'+m.toString(16)+')  vel 90  | status 0x90');if(log.length>6)log.pop();$('#mon').textContent=log.join('\n')}
N.forEach((m,i)=>{const b=document.createElement('button');b.textContent=NM[i];b.onclick=()=>note(m);$('#kb').append(b)});
$$('.ch').forEach(b=>b.onclick=()=>{$('#vd').currentTime=+b.dataset.t;$('#vd').play()});
// ---------- Espaços de mídia: mostram instruções enquanto o arquivo não existe ----------
$$('.slot').forEach(s=>{const m=s.querySelector('img,audio');if(!m)return;const falta=()=>s.classList.add('vazio');
 const p=m.tagName==='IMG'?new Image():new Audio();p.onerror=falta;if(p.preload!==undefined)p.preload='metadata';p.src=m.getAttribute('src');m.addEventListener('error',falta)});
// ---------- Módulo 5: quiz (5 sorteadas do banco) ----------
let Q,qi,ac2,err;const box=$('#qbox');$('#qi').textContent='Banco: '+BANCO.length+' perguntas · 5 sorteadas a cada tentativa.';
function start(){Q=[...BANCO].sort(()=>Math.random()-.5).slice(0,5);qi=0;ac2=0;err=[];ask()}
function ask(){const[q,o,c]=Q[qi];box.innerHTML='<p><b>Pergunta '+(qi+1)+' de 5</b></p><p>'+q+'</p>';
 o.forEach((t,k)=>{const b=document.createElement('button');b.className='opt';b.textContent=t;b.onclick=()=>{
  $$('.opt').forEach((e,j)=>{e.disabled=true;if(j===c)e.classList.add('ok')});
  if(k===c)ac2++;else{b.classList.add('no');err.push(q+' → '+o[c])}
  const n=document.createElement('button');n.textContent=qi<4?'Próxima →':'Ver resultado';n.onclick=()=>++qi<5?ask():end();box.append(n)};box.append(b)})}
function end(){const p=ac2*20;box.innerHTML='<h3>Resultado: '+p+'% de acerto</h3><p>'+ac2+' de 5 corretas. '+(p>=80?'Excelente!':p>=60?'Bom, revise alguns pontos.':'Revise os módulos e tente de novo.')+'</p>'+
 (err.length?'<p class="tip">Para revisar:</p><ul>'+err.map(e=>'<li>'+e+'</li>').join('')+'</ul>':'');
 const a=document.createElement('button');a.textContent='Nova tentativa';a.onclick=start;const r=document.createElement('button');r.textContent='Rever módulo 1';r.onclick=()=>go(1);box.append(a,' ',r)}
start();
