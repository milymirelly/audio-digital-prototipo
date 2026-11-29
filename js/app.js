// Navegação não-linear
const show=id=>{document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===id));
 document.querySelectorAll('#menu button').forEach(b=>b.classList.toggle('on',b.dataset.s===id));scrollTo(0,0)};
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>show(b.dataset.s));
document.querySelectorAll('[data-go]').forEach(a=>a.onclick=()=>show(a.dataset.go));
// MIDI (mesmas notas do arquivo melodia.mid, tocadas via WebAudio)
document.getElementById('playMidi').onclick=()=>{const c=new AudioContext(),n=[60,62,64,65,67,65,64,62,60,64,67,72];
 n.forEach((m,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=440*2**((m-69)/12);
 g.gain.setValueAtTime(.3,c.currentTime+i*.5);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+i*.5+.45);
 o.connect(g).connect(c.destination);o.start(c.currentTime+i*.5);o.stop(c.currentTime+i*.5+.5)})};
// Animação interativa: amostragem
const cv=document.getElementById('cv'),x=cv.getContext('2d'),sr=document.getElementById('sr');let ph=0;
function draw(){const n=+sr.value;document.getElementById('vl').textContent=n;const W=cv.width,H=cv.height,cyc=W/3,f=t=>H/2-80*Math.sin((t+ph)*2*Math.PI/cyc);
 x.clearRect(0,0,W,H);x.lineWidth=3;x.strokeStyle='#50dcff';x.beginPath();for(let t=0;t<=W;t+=2)x.lineTo(t,f(t));x.stroke();
 const step=cyc/n,pts=[];for(let t=0;t<=W;t+=step)pts.push([t,f(t)]);
 x.strokeStyle='#ffa94d';x.beginPath();pts.forEach(p=>x.lineTo(p[0],p[1]));x.stroke();
 x.fillStyle='#ffc83c';pts.forEach(p=>{x.beginPath();x.arc(p[0],p[1],4,0,7);x.fill()});
 document.getElementById('dica').textContent=n<6?'⚠ Poucas amostras: a onda reconstruída fica irreconhecível (aliasing).':n<12?'Razoável: começa a lembrar a onda original.':'Ótima fidelidade!';
 ph+=1.5;requestAnimationFrame(draw)}draw();
// Quiz: sorteia 5 de 16
let Q,i,ac;const box=document.getElementById('qbox');
function start(){Q=[...BANCO].sort(()=>Math.random()-.5).slice(0,5);i=0;ac=0;ask()}
function ask(){const[q,o,c]=Q[i];box.innerHTML=`<p><b>Pergunta ${i+1}/5</b></p><p>${q}</p>`;
 o.forEach((t,k)=>{const b=document.createElement('button');b.className='opt';b.textContent=t;b.onclick=()=>{
  box.querySelectorAll('.opt').forEach((e,j)=>{e.disabled=true;if(j===c)e.classList.add('ok')});
  if(k===c)ac++;else b.classList.add('no');
  const n=document.createElement('button');n.textContent=i<4?'Próxima ➜':'Ver resultado';n.onclick=()=>{++i<5?ask():end()};box.append(n)};box.append(b)})}
function end(){const p=ac/5*100;box.innerHTML=`<h3>Resultado</h3><p>Você acertou ${ac} de 5 — <b>${p}%</b> de aproveitamento.</p>`;
 const b=document.createElement('button');b.textContent='🔄 Refazer (novas perguntas)';b.onclick=start;box.append(b)}
start();
