const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// ---------- Navegação não-linear + progresso ----------
const seen=new Set();
function go(n){$$('.mod').forEach(m=>m.classList.toggle('on',m.id==='m'+n));
 $$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.m==n));
 seen.add(+n);$$('#nav button').forEach(b=>b.classList.toggle('done',seen.has(+b.dataset.m)));$('#pt').textContent=seen.size+' de 5 módulos visitados';$('#pb').style.width=seen.size*20+'%';scrollTo(0,0)}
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
$('#fa').onchange=e=>{const f=e.target.files[0];if(f)$('#pa').src=URL.createObjectURL(f)};
const sc=$('#sc').getContext('2d');
function scope(){const W=640,H=150;sc.clearRect(0,0,W,H);sc.strokeStyle='#1a73e8';sc.lineWidth=2;sc.beginPath();
 if(on&&an){const d=new Uint8Array(an.fftSize);an.getByteTimeDomainData(d);for(let i=0;i<600;i++)sc.lineTo(i*W/600,d[i]/255*H)}
 else{sc.moveTo(0,H/2);sc.lineTo(W,H/2)}sc.stroke();requestAnimationFrame(scope)}scope();
// ---------- Módulo 2: diagrama SVG + animação ----------
const TX=['Etapa 1: o microfone gera uma tensão elétrica que varia continuamente. Por ser SVG, este desenho pode ser ampliado sem perder nitidez.',
'Etapa 2: a amostragem mede a onda em intervalos regulares. Pelo teorema de Nyquist, a taxa deve ser pelo menos o dobro da maior frequência.',
'Etapa 3: a quantização arredonda cada medida para um de 2ⁿ níveis. Menos bits = mais degraus e mais ruído.',
'Etapa 4: cada nível vira um número binário (PCM). O fluxo de bits por segundo é a taxa de bits (bitrate).'];
$$('#dg g').forEach(g=>g.onclick=()=>{$$('#dg g').forEach(x=>x.classList.remove('on'));g.classList.add('on');$('#dgt').textContent=TX[g.dataset.s]});
let run=true,ph=0;const cv=$('#cv').getContext('2d');
$('#pz').onclick=()=>{run=!run;$('#pz').textContent=run?'Pausar':'Continuar'};
function anim(){const n=+$('#ns').value,B=+$('#bs').value,L=2**B,W=640,H=260,M=H/2,P=320;
 $('#nv').textContent=n;$('#bv').textContent=B+' ('+L+' níveis)';
 $('#ad').textContent=n<=2?'Atenção, aliasing: amostras insuficientes, a onda não pode ser reconstruída.':n<6?'Poucas amostras: a forma da onda se perde.':'Boa amostragem. Agora reduza os bits para ver os degraus.';
 const f=x=>Math.sin((x+ph)*2*Math.PI/P),q=v=>Math.round((v+1)/2*(L-1))/(L-1)*2-1,Y=v=>M-v*100;
 cv.clearRect(0,0,W,H);cv.lineWidth=2;cv.strokeStyle='#1a73e8';cv.beginPath();for(let x=0;x<=W;x+=2)cv.lineTo(x,Y(f(x)));cv.stroke();
 const st=P/n;cv.strokeStyle='#d93025';cv.beginPath();
 for(let x=0;x<W;x+=st){const v=q(f(x));cv.lineTo(x,Y(v));cv.lineTo(x+st,Y(v))}cv.stroke();
 cv.fillStyle='#e37400';for(let x=0;x<=W;x+=st){cv.beginPath();cv.arc(x,Y(f(x)),4,0,7);cv.fill()}
 if(run)ph+=1.2;requestAnimationFrame(anim)}anim();
// ---------- Módulo 3: inspetor de pixels ----------
const rc=$('#rc'),rx=rc.getContext('2d'),im=new Image();im.src='img/foto_original.png';
function px(){if(!im.width)return;const k=+$('#k').value,w=Math.max(1,Math.floor(480/k)),h=Math.max(1,Math.floor(300/k)),t=document.createElement('canvas');
 t.width=w;t.height=h;t.getContext('2d').drawImage(im,0,0,w,h);rx.imageSmoothingEnabled=false;rx.drawImage(t,0,0,480,300);
 $('#kv').textContent=k;$('#ri').textContent='Matriz exibida: '+w+' × '+h+' pixels ('+(w*h).toLocaleString('pt-BR')+' no total)'}
im.onload=px;$('#k').oninput=px;$('#ff').onchange=e=>{const f=e.target.files[0];if(f)im.src=URL.createObjectURL(f)};
// ---------- Módulo 4: teclado MIDI + vídeo ----------
const N=[60,62,64,65,67,69,71,72],NM=['Dó','Ré','Mi','Fá','Sol','Lá','Si','Dó'],log=[];
function note(m,d=.4){const c=ctx(),o=c.createOscillator(),g=c.createGain(),tp=$('#tb').value;o.type=tp;
 o.frequency.value=440*2**((m-(tp==='sawtooth'?81:69))/12);g.gain.setValueAtTime(.25,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);
 o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+d);
 log.unshift('Note On  canal 1  nota '+m+' (0x'+m.toString(16)+')  vel 90  | status 0x90');if(log.length>6)log.pop();$('#mon').textContent=log.join('\n')}
N.forEach((m,i)=>{const b=document.createElement('button');b.textContent=NM[i];b.onclick=()=>note(m);$('#kb').append(b)});
$('#mp').onclick=()=>[60,62,64,65,67,65,64,62,60,64,67,72].forEach((m,i)=>setTimeout(()=>note(m,.35),i*400));
$$('.ch').forEach(b=>b.onclick=()=>{$('#vd').currentTime=+b.dataset.t;$('#vd').play()});
$('#fv').onchange=e=>{const f=e.target.files[0];if(f)$('#vd').src=URL.createObjectURL(f)};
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
