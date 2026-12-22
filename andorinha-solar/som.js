'use strict';
/* Todo o som do jogo, sintetizado na hora: efeitos, músicas próprias, ambiente, passos e vozes.
   Barramentos: efeitos, música e ambiente, com eco comum e um limitador na saída. */
const SOM=(()=>{
let ac=null,B={},BUF={},vol={m:.8,s:.8},t0={},nv=0,gf=1;
const mtof=n=>440*2**((n-69)/12),rnd=(a,b)=>a+Math.random()*(b-a),PI2=Math.PI*2;
/* ---------- montagem ---------- */
function ruido(c,s,cor){const n=c.sampleRate*s|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0,m=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(cor==='marrom'){l=(l+.02*w)/1.02;d[i]=l*3.5}else if(cor==='rosa'){m=.985*m+w*.12;d[i]=m*.9+w*.12}else d[i]=w}/* emenda sem estalo */const f=n*.06|0;for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*k+d[n-f+i]*(1-k)}return b}
function sala(c,s,k){const n=c.sampleRate*s|0,b=c.createBuffer(2,n,c.sampleRate);for(let q=0;q<2;q++){const d=b.getChannelData(q);let l=0;for(let i=0;i<n;i++){const t=i/n,w=(Math.random()*2-1)*Math.pow(1-t,k);const a=.25+.7*(1-t);l+=(w-l)*a;d[i]=l*(i<300?i/300:1)}}return b}
function monta(c){ac=c;const g=(v,d)=>{const x=c.createGain();x.gain.value=v;d&&x.connect(d);return x},lim=c.createDynamicsCompressor();lim.threshold.value=-7;lim.knee.value=5;lim.ratio.value=16;lim.attack.value=.002;lim.release.value=.16;const teto=c.createWaveShaper();{const n=1025,a=new Float32Array(n);for(let i=0;i<n;i++){const x=i/512-1;a[i]=Math.tanh(x*1.15)*.93}teto.curve=a}const saida=g(.92,c.destination);lim.connect(teto);teto.connect(saida);
 B={out:g(1,lim)};B.sfx=g(1,B.out);B.mus0=g(1,B.out);B.mus=g(1,B.mus0);/* abaixa a música nas pancadas */B.amb=g(1,B.out);const cv=c.createConvolver();cv.buffer=sala(c,2.1,2.6);const vr=g(.55,B.out);cv.connect(vr);B.eco=g(1,cv);B.ecoM=g(1,cv);
 /* camadas da música, abertas pela tensão da cena */for(const k of['base','ritmo','baixo','lead'])B[k]=g(k==='base'?1:0,B.mus);
 BUF.b=ruido(c,2);BUF.r=ruido(c,3,'rosa');BUF.m=ruido(c,4,'marrom');BUF.k={};volumes();return B}
function volumes(){if(!ac)return;const t=ac.currentTime;B.sfx.gain.setTargetAtTime(vol.s*1.1,t,.02);B.amb.gain.setTargetAtTime(vol.s*.75,t,.02);B.mus0.gain.setTargetAtTime(vol.m*.95,t,.02);B.ecoM.gain.setTargetAtTime(vol.m*.7,t,.02);B.eco.gain.setTargetAtTime(vol.s,t,.02)}
/* ---------- vozes ---------- */
function sai(n,o,t,d){let x=n;if(o.pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=o.pan;x.connect(p);x=p}x.connect(o.bus||B.sfx);if(o.eco){const g=ac.createGain();g.gain.value=o.eco;x.connect(g);g.connect(o.bus&&o.bus!==B.sfx?B.ecoM:B.eco)}}
function env(g,t,d,v,a=.004,s){v*=gf;const p=g.gain;p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);if(s!=null){p.setTargetAtTime(v*s,t+a,.05);p.setTargetAtTime(0,t+d,.045)}else p.exponentialRampToValueAtTime(Math.max(1e-4,v*.001),t+Math.max(d,a+.01))}
/* oscilador: frequência, início, duração, volume */
function osc(f,t,d,v,o={}){const x=ac.createOscillator(),g=ac.createGain();x.type=o.w||'sine';x.frequency.setValueAtTime(f,t);if(o.f2)x.frequency.exponentialRampToValueAtTime(Math.max(12,o.f2),t+(o.df||d));if(o.vib){const l=ac.createOscillator(),q=ac.createGain();l.frequency.value=o.vf||5.5;q.gain.value=f*o.vib;l.connect(q);q.connect(x.frequency);l.start(t);l.stop(t+d+.3)}if(o.det)x.detune.value=o.det;env(g,t,d,v,o.a,o.s);let n=x;if(o.lp){const q=ac.createBiquadFilter();q.type=o.ft||'lowpass';q.Q.value=o.q||.7;q.frequency.setValueAtTime(o.lp,t);if(o.lp2)q.frequency.exponentialRampToValueAtTime(o.lp2,t+d);x.connect(q);n=q}n.connect(g);sai(g,o,t,d);x.start(t);x.stop(t+d+(o.s!=null?.35:.03));nv++;return x}
function nz(t,d,v,f,o={}){const x=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();x.buffer=BUF[o.cor||'b'];x.playbackRate.value=o.r||1;q.type=o.ft||'lowpass';q.Q.value=o.q||.7;q.frequency.setValueAtTime(f,t);if(o.f2)q.frequency.exponentialRampToValueAtTime(o.f2,t+(o.df||d));env(g,t,d,v,o.a,o.s);x.connect(q);q.connect(g);sai(g,o,t,d);x.loop=true;x.start(t,Math.random()*1.4);x.stop(t+d+(o.s!=null?.35:.03));nv++}
/* metal e sino: modulação de frequência */
function fm(f,t,d,v,o={}){const c=ac.createOscillator(),m=ac.createOscillator(),i=ac.createGain(),g=ac.createGain();c.frequency.setValueAtTime(f,t);if(o.f2)c.frequency.exponentialRampToValueAtTime(o.f2,t+d);m.frequency.value=f*(o.r||1.41);i.gain.setValueAtTime(f*(o.i||2),t);i.gain.exponentialRampToValueAtTime(f*.02+.01,t+d*(o.di||.6));m.connect(i);i.connect(c.frequency);env(g,t,d,v,o.a);c.connect(g);sai(g,o,t,d);c.start(t);m.start(t);c.stop(t+d+.03);m.stop(t+d+.03);nv++}
/* corda dedilhada (Karplus-Strong), guardada por nota */
function corda(n,t,v,o={}){const k=n+(o.dur||1.4)*100+(o.br||0);let b=BUF.k[k];if(!b){const s=ac.sampleRate,L=s*(o.dur||1.4)|0,p=s/mtof(n),N=Math.floor(p),fr=p-N;b=ac.createBuffer(1,L,s);const d=b.getChannelData(0),y=new Float32Array(N+1);let l=0;for(let i=0;i<=N;i++){const w=Math.random()*2-1;l+=(w-l)*(o.br||.55);y[i]=l}let j=0,z=0;const am=Math.pow(.001,1/(mtof(n)*(o.dur||1.4)*.9));for(let i=0;i<L;i++){const a=y[j],c=y[(j+1)%(N+1)],e=(a*(1-fr)+c*fr);const x=(e*.5+z*.5)*am;z=e;d[i]=e*Math.min(1,(L-i)/(s*.08));y[j]=x;j=(j+1)%(N+1)}let m=0;for(let i=0;i<L;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<L;i++)d[i]/=m||1;BUF.k[k]=b}const x=ac.createBufferSource(),g=ac.createGain();x.buffer=b;g.gain.value=v*gf;x.connect(g);sai(g,o,t);x.start(t);nv++}
const baixa=(q,s)=>{if(!ac)return;const p=B.mus.gain,t=ac.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(q,t,.015);p.setTargetAtTime(1,t+s*.35,s*.5)};

/* ---------- efeitos ---------- */
const escala=[0,2,4,7,9,12,14,16,19,21,24],TOM=[67,71,74,78];
const FX={
/* voo */
shot(t){const d=rnd(.94,1.06);osc(1500*d,t,.09,.075,{w:'sawtooth',f2:260,lp:4200,lp2:700});osc(760*d,t,.07,.09,{w:'triangle',f2:150});nz(t,.035,.07,5200,{ft:'highpass'})},
hit(t){const d=rnd(.85,1.2);fm(520*d,t,.09,.11,{r:2.76,i:2.4});nz(t,.05,.13,2600*d,{ft:'bandpass',q:1.2})},
boom(t){const d=rnd(.85,1.12);nz(t,.9,.5,2600*d,{f2:90,cor:'r',a:.002,eco:.22});nz(t,.12,.36,1800,{ft:'highpass'});osc(120*d,t,.55,.5,{f2:30});for(let i=0;i<4;i++)nz(t+.09+Math.random()*.4,.05,.12*Math.random()+.03,rnd(1500,4500),{ft:'bandpass',q:3,pan:rnd(-.6,.6)});baixa(.62,.6)},
hurt(t){osc(240,t,.32,.24,{w:'sawtooth',f2:62,lp:1700,lp2:300});nz(t,.2,.34,1900,{f2:300});fm(180,t,.3,.18,{r:1.7,i:4});baixa(.45,.9)},
get(t){[0,4,7,12].forEach((n,i)=>{osc(mtof(76+n),t+i*.045,.22,.085,{w:'triangle',eco:.25});osc(mtof(88+n),t+i*.045,.12,.028)})},
semente(t){const n=escala[Math.random()*5|0];osc(mtof(84+n),t,.14,.07,{w:'triangle',eco:.3});osc(mtof(91+n),t+.04,.16,.05,{eco:.3})},
spin(t){nz(t,.5,.3,420,{ft:'bandpass',q:1.3,f2:3600,cor:'r',a:.05,eco:.12});osc(180,t,.4,.08,{w:'triangle',f2:760,a:.05})},
pulse(t){osc(46,t,1.5,.55,{f2:210,df:.3,a:.01});nz(t,1.6,.4,240,{f2:5200,df:.5,cor:'r',eco:.5});[0,7,12,16].forEach((n,i)=>osc(mtof(60+n),t+.06*i,1.3,.07,{w:'triangle',eco:.6}));baixa(.4,1.6)},
warn(t){for(let i=0;i<2;i++){osc(466,t+i*.24,.18,.12,{w:'square',lp:2100,a:.008});osc(349,t+i*.24,.18,.1,{w:'square',lp:1500,a:.008})}},
ting(t){fm(1720*rnd(.95,1.05),t,.3,.13,{r:2.41,i:1.6,eco:.2});nz(t,.03,.12,6000,{ft:'highpass'})},
lock(t){[0,5].forEach((n,i)=>osc(mtof(84+n),t+i*.06,.07,.08,{w:'square',lp:3500}));nz(t+.1,.55,.2,700,{ft:'bandpass',q:1.4,f2:3000,cor:'r'})},
bell(t){[[72,.16],[79,.1],[84,.08],[91,.05]].forEach(([n,v],i)=>fm(mtof(n),t+i*.07,1.6,v,{r:3.5,i:1.1,di:.3,eco:.5}))},
jump(t){osc(170,t,.22,.17,{f2:460,w:'triangle'});nz(t,.18,.12,900,{f2:2600,ft:'bandpass'})},
click(t){osc(980,t,.045,.065,{w:'triangle',f2:720});nz(t,.018,.05,4200,{ft:'highpass'})},
passa(t){osc(620,t,.03,.022,{w:'triangle'})},
turbo(t){nz(t,.8,.26,300,{ft:'bandpass',q:.8,f2:2400,cor:'r',a:.06});osc(70,t,.6,.2,{f2:160,w:'sawtooth',lp:500})},
/* armas a pé */
tiro(t){const d=rnd(.95,1.05);nz(t,.07,.26,3600*d,{f2:700,cor:'b'});osc(480*d,t,.09,.22,{w:'triangle',f2:95});osc(1900*d,t,.05,.05,{w:'square',f2:600,lp:5000});nz(t+.05,.2,.05,1400,{cor:'r',eco:.3})},
arco(t){osc(420,t,.4,.15,{w:'triangle',f2:880,vib:.03,vf:17});nz(t,.4,.13,1200,{ft:'bandpass',q:2,f2:2600});fm(900,t,.2,.07,{r:2,i:1,eco:.3})},
lanca(t){fm(1180,t,.6,.17,{r:1.5,i:3,f2:560,eco:.4});nz(t,.12,.25,5200,{f2:900});osc(200,t,.25,.2,{f2:60})},
rajada(t){const d=rnd(.85,1.2);nz(t,.045,.2,3000*d,{f2:900,cor:'r'});osc(330*d,t,.045,.12,{w:'square',f2:120,lp:1800})},
neve(t){osc(210,t,.16,.26,{f2:70});nz(t,.16,.2,900,{f2:300,cor:'r'});fm(1500,t+.03,.25,.04,{r:2.7,i:1,eco:.3})},
troca(t){nz(t,.03,.16,3200,{ft:'bandpass',q:3});nz(t+.07,.04,.2,1900,{ft:'bandpass',q:3});fm(700,t+.07,.08,.08,{r:2.3,i:1.5})},
ric(t){osc(2300,t,.2,.09,{f2:900,w:'triangle',vib:.05,vf:30,eco:.2})},
faca(t){const d=rnd(.9,1.15);nz(t,.17,.24,1100*d,{ft:'bandpass',q:1.1,f2:4600*d,a:.03});osc(700*d,t+.02,.1,.03,{f2:1500})},
talho(t){const d=rnd(.9,1.12);nz(t,.08,.3,2400*d,{f2:500});fm(300*d,t,.12,.17,{r:1.9,i:3});osc(110,t,.13,.28,{f2:48})},
fim(t){osc(90,t,.35,.42,{f2:34});nz(t,.22,.3,3600,{f2:300});[0,7,12].forEach((n,i)=>osc(mtof(74+n),t+.03+i*.04,.35,.07,{w:'triangle',eco:.4}));baixa(.5,.5)},
lua(t){nz(t,.4,.2,2200,{ft:'bandpass',q:2.4,f2:700,a:.03});fm(560,t,.45,.1,{r:1.5,i:1.6,f2:300,eco:.4})},
gancho(t){for(let i=0;i<5;i++)nz(t+i*.022,.02,.14,2800+i*400,{ft:'bandpass',q:5});osc(300,t,.2,.13,{w:'sawtooth',f2:900,lp:1600})},
rola(t){nz(t,.3,.2,600,{ft:'bandpass',q:.9,f2:1500,cor:'r',a:.05});nz(t+.26,.06,.13,500,{cor:'r'})},
asa(t){nz(t,.7,.3,350,{ft:'bandpass',q:.9,f2:1700,cor:'r',a:.12,eco:.2});for(let i=0;i<2;i++)nz(t+.12+i*.16,.13,.2,500,{cor:'r',a:.04});[0,4,7].forEach((n,i)=>osc(mtof(67+n),t+i*.05,.5,.05,{w:'triangle',eco:.5}))},
mergulho(t){nz(t,.4,.3,3800,{ft:'bandpass',q:1.4,f2:400,cor:'r'});osc(900,t,.35,.12,{w:'triangle',f2:140})},
perfeita(t){[0,7,14].forEach((n,i)=>osc(mtof(81+n),t+i*.03,.5,.07,{w:'triangle',eco:.6}));nz(t,.5,.1,5200,{ft:'highpass',a:.1})},
/* coisas e recompensas */
moeda(t,n=0){const b=83+escala[Math.min(10,n)];osc(mtof(b),t,.07,.1,{w:'square',lp:5200});osc(mtof(b+5),t+.065,.3,.1,{w:'square',lp:5200,lp2:1500,eco:.25});fm(mtof(b+17),t+.065,.2,.03,{r:2,i:.6})},
concha(t){[0,4,9,12,16].forEach((n,i)=>osc(mtof(72+n),t+i*.09,.7,.09,{vib:.006,eco:.6}))},
bau(t){nz(t,.35,.14,260,{ft:'bandpass',q:6,f2:520});nz(t+.3,.08,.25,700,{cor:'r'});[0,4,7,12,16].forEach((n,i)=>corda(64+n,t+.34+i*.07,.24,{eco:.35}));baixa(.4,1.3)},
pote(t){for(let i=0;i<5;i++)fm(rnd(900,2600),t+i*.018*Math.random()*3,.09,.075,{r:2.3,i:2,pan:rnd(-.3,.3)});nz(t,.12,.26,2400,{f2:500})},
come(t){for(let i=0;i<3;i++)nz(t+i*.1,.05,.18,1500+i*200,{ft:'bandpass',q:2});[0,5,9].forEach((n,i)=>osc(mtof(69+n),t+.28+i*.07,.35,.07,{w:'triangle',eco:.3}))},
compra(t){fm(1300,t,.09,.09,{r:2,i:1});fm(1750,t+.08,.35,.1,{r:2,i:1,eco:.3});nz(t,.04,.12,4500,{ft:'highpass'})},
nivel(t){[60,64,67,72,76,79].forEach((n,i)=>{corda(n,t+i*.075,.26,{eco:.35});osc(mtof(n+12),t+i*.075,.5,.045,{w:'triangle',eco:.4})});baixa(.35,1.5)},
vitoria(t){[[67,0],[72,.14],[76,.28],[79,.42],[84,.66]].forEach(([n,d],i)=>{for(const[k,v]of[[0,.13],[-12,.07],[i>2?-5:4,.05]])osc(mtof(n+k),t+d,i>3?1.3:.24,v,{w:'sawtooth',lp:2600,lp2:900,a:.012,eco:.35})});nz(t+.66,1.2,.12,6500,{ft:'highpass',eco:.3});osc(65,t+.66,.5,.4,{f2:40});baixa(.2,2.4)},
farol(t,i=0){const b=60+[0,2,4][i];[0,7,12,16,19].forEach((n,k)=>fm(mtof(b+n),t+k*.1,2.2,.09,{r:2,i:.9,eco:.7}));nz(t,1.4,.18,400,{ft:'bandpass',f2:3400,cor:'r',a:.4,eco:.4});baixa(.35,2)},
portao(t){nz(t,1.3,.3,220,{cor:'m',a:.15,s:.7});for(let i=0;i<7;i++)fm(150+i*6,t+i*.14,.12,.1,{r:1.7,i:3});fm(220,t+1.1,1.2,.2,{r:1.41,i:2,eco:.5});baixa(.45,1.8)},
passo(t,s='terra'){const d=rnd(.85,1.2),p=rnd(-.12,.12);if(s==='madeira'){osc(170*d,t,.07,.13,{f2:90,pan:p});nz(t,.03,.07,1900*d,{ft:'bandpass',q:2,pan:p})}else if(s==='pedra'){nz(t,.035,.11,2700*d,{ft:'bandpass',q:1.6,pan:p,eco:.12});osc(130*d,t,.04,.07,{f2:80})}else if(s==='relva'){nz(t,.1,.07,3000*d,{ft:'bandpass',q:.8,f2:1500,a:.02,pan:p});osc(95*d,t,.05,.08,{f2:60})}else if(s==='neve'){for(let i=0;i<4;i++)nz(t+i*.02,.03,.085,1300*d+i*300,{ft:'bandpass',q:2.5,pan:p});osc(90,t,.06,.07,{f2:55})}else if(s==='agua'){nz(t,.22,.12,1100*d,{ft:'bandpass',q:1.2,f2:2600,a:.02,pan:p});osc(500*d,t+.05,.08,.04,{f2:900})}else{nz(t,.085,.1,1000*d,{f2:400,cor:'r',a:.006,pan:p});osc(100*d,t,.05,.08,{f2:58})}},
/* inimigos */
alerta(t){osc(520,t,.07,.09,{w:'square',lp:2400});osc(780,t+.08,.12,.09,{w:'square',lp:2800})},
morteiro(t){osc(150,t,.26,.38,{f2:44});nz(t,.18,.28,1100,{f2:200,cor:'r'});osc(420,t+.05,.8,.05,{f2:1300,w:'triangle'})},
bomba(t){nz(t,.55,.42,1700,{f2:110,cor:'r',eco:.2});osc(105,t,.36,.42,{f2:32});nz(t,.05,.24,2600,{ft:'highpass'});baixa(.7,.4)},
gelo(t){for(let i=0;i<3;i++)fm(rnd(2200,3800),t+i*.02,.14,.045,{r:1.73,i:1.4,eco:.2});nz(t,.06,.14,5200,{ft:'highpass'})},
vidro(t){for(let i=0;i<14;i++)fm(rnd(1400,4800),t+Math.random()*.34,rnd(.12,.5),.05,{r:rnd(1.4,2.9),i:1.8,pan:rnd(-.7,.7),eco:.35});nz(t,.35,.36,3200,{ft:'highpass',f2:1200});osc(90,t,.4,.34,{f2:35});baixa(.4,1)},
rugido(t){for(const[f,d]of[[78,0],[82,11],[117,-9]])osc(f,t,1.2,.17,{w:'sawtooth',f2:f*.58,det:d,lp:900,lp2:260,vib:.05,vf:23,a:.09,eco:.35});nz(t,1.1,.26,500,{ft:'bandpass',q:1,f2:230,cor:'r',a:.1});baixa(.35,1.5)},
tonto(t){fm(330,t,1.3,.2,{r:1.41,i:2.6,eco:.5});for(let i=0;i<5;i++)osc(1150+i%2*240,t+.2+i*.13,.12,.045,{w:'triangle'})},
cava(t){nz(t,1.5,.42,170,{cor:'m',a:.12,s:.8});for(let i=0;i<10;i++)nz(t+i*.13,.09,.13,rnd(300,800),{ft:'bandpass',q:2,cor:'r'})},
corda(t){for(let i=0;i<15;i++){nz(t+i*.24,.02,.14,2100+i*40,{ft:'bandpass',q:5});nz(t+i*.24+.09,.02,.08,1500+i*40,{ft:'bandpass',q:5})}},
ponteiro(t){nz(t,3.2,.16,700,{ft:'bandpass',q:4,f2:1100,a:.3,s:.9});osc(92,t,3.2,.13,{w:'sawtooth',lp:480,vib:.02,vf:7,a:.3,s:.9})},
sinao(t){fm(98,t,2.6,.3,{r:1.41,i:2.2,eco:.6});fm(196,t,1.7,.12,{r:2.76,i:1.4,eco:.4})},
tique(t){nz(t,.018,.18,2600,{ft:'bandpass',q:6});nz(t,.012,.1,5200,{ft:'highpass'})},
queda(t){osc(330,t,1.1,.18,{w:'triangle',f2:70});[67,63,60,55].forEach((n,i)=>corda(n,t+.15+i*.2,.26,{eco:.5}));baixa(.15,2.6)},
tom(t,i=0){fm(mtof(TOM[i%4]),t,1.5,.2,{r:3.01,i:.8,di:.25,eco:.6});osc(mtof(TOM[i%4]-12),t,1.1,.12,{w:'triangle',eco:.3})},
certo(t){osc(mtof(79),t,.12,.09,{w:'triangle',eco:.2});osc(mtof(86),t+.09,.3,.1,{w:'triangle',eco:.3})},
erro(t){osc(196,t,.18,.14,{w:'square',lp:1100});osc(185,t+.16,.32,.14,{w:'square',lp:900})},
rebobina(t){nz(t,1.1,.28,4200,{ft:'bandpass',q:2,f2:350,cor:'r',a:.05});osc(1500,t,1,.12,{f2:140,w:'triangle',vib:.08,vf:14,eco:.4});[84,79,76,72,67].forEach((n,i)=>osc(mtof(n),t+i*.09,.2,.07,{w:'triangle'}));baixa(.2,1.6)}};
/* cada um fala com sílabas do seu tamanho: altura, velocidade, corpo */
const VOZ={breu:[165,.085,700],jaci:[260,.07,950],ponteiro:[210,.095,820],nevasca:[320,.07,1150],nino:[430,.06,1450],mare:[230,.1,780],tico:[520,.06,1800,'square'],zeca:[140,.09,620],lume:[300,.085,1000],ferrugem:[190,.08,760],cobre:[82,.11,430,'sawtooth'],ermitao:[70,.13,380,'sawtooth'],broca:[62,.11,420,'sawtooth'],relogio:[110,.12,520,'square'],mamute:[52,.15,330,'sawtooth']};
const VOG=[[800,1150],[500,1900],[330,2300],[550,900],[380,800]];
function fala(w,x=''){if(!ac||ac.state==='suspended')return;const[f,d,c,ti]=VOZ[w]||[220,.08,900],n=Math.min(11,Math.max(3,x.length/7|0)),t=agora();for(let i=0;i<n;i++){const u=t+.02+i*d*rnd(.9,1.12),[a,b]=VOG[(x.charCodeAt(i*3%x.length)||i)%5],h=f*(1+.16*Math.sin(i*1.9+x.length))*(i===n-1&&/\?/.test(x)?1.3:1);for(const[q,v]of[[a,.16],[b,.055]])osc(h,u,d*.95,v,{w:ti||'sawtooth',f2:h*.94,lp:q*(c/900)**.35,q:7,ft:'bandpass',a:.012})}}
const MIN={hit:.03,shot:.05,boom:.05,passo:.09,semente:.04,talho:.03,gelo:.05,bomba:.05,ting:.05,alerta:.2,rajada:.04,rugido:.8,bell:.12,warn:.25,ric:.05,tique:.05};
/* quanto cada efeito precisa subir ou descer para aparecer por cima da música sem cansar */
const GA={shot:1.8,hit:1.8,faca:2.8,talho:1.6,fim:1.2,tiro:1.8,rajada:2.2,arco:1.4,pote:1.9,passo:1.7,rola:2.2,gancho:1.9,corda:2.6,tique:1.9,semente:1.6,get:1.4,spin:1.8,jump:1.5,click:1.7,lock:1.4,troca:1.7,gelo:1.4,come:1.7,turbo:1.3,mergulho:1.8,ric:1.5,hurt:1.6,lua:1.5,alerta:1.4,certo:1.4,pulse:.85,sinao:.85,cava:1.2};
const faz=(n,t,a)=>{gf=GA[n]||1;try{FX[n](t,a)}finally{gf=1}};
const agora=()=>ac.currentTime+.004;
function fx(n,a){if(!ac||ac.state==='suspended'||!FX[n]||vol.s<=0)return;const t=ac.currentTime;if(t-(t0[n]??-9)<(MIN[n]||.02))return;t0[n]=t;faz(n,agora(),a)}

/* ---------- música ---------- */
const ESC={jonio:[0,2,4,5,7,9,11],menor:[0,2,3,5,7,8,10],dorico:[0,2,3,5,7,9,10],lidio:[0,2,4,6,7,9,11],mixo:[0,2,4,5,7,9,10],baiao:[0,2,4,6,7,9,10],frigio:[0,1,3,5,7,8,10],hijaz:[0,1,4,5,7,8,10],harm:[0,2,3,5,7,8,11]};
/* mel: 1 a 9 e a, b, c são graus; - segura a nota; . é pausa. Dois compassos por frase; a forma é A A B A */
const TEMAS={
titulo:{bpm:88,r:62,e:'baiao',ac:[1,1,4,1,6,2,5,1],a:'5---3-5-6---5---3---1-3-2-------',b:'8---7-6-5---6---5-3-2-3-1-------',st:'calmo',tim:'flauta'},
recife:{bpm:112,r:62,e:'baiao',ac:[1,7,1,7,4,1,2,1],a:'5.5.6.5.3.1.3.5-7-6-5.3.5-------',b:'8.8.9.8.7.5.7.8-9.8.7.6.5-------',st:'baiao',tim:'rabeca'},
canion:{bpm:100,r:64,e:'dorico',ac:[1,4,1,7,3,4,1,1],a:'1..3..5-7..5..4-3..4..3-1-------',b:'8..7..5-a..9..7-8..7..4-5-------',st:'cristal',tim:'vidro'},
feira:{bpm:146,r:65,e:'jonio',ac:[1,6,2,5,1,6,2,5],a:'5.3.5.8.7.6.5.3.4.2.4.6.5-------',b:'8.8.9.a.9.8.7.6.5.6.7.9.8-------',st:'frevo',tim:'metal'},
abismo:{bpm:80,r:57,e:'menor',ac:[1,6,4,1,3,7,4,5],a:'5-------3---2---1-------....5---',b:'8---7---5-------6---5---3-------',st:'fundo',tim:'vidro'},
dunas:{bpm:104,r:57,e:'hijaz',ac:[1,2,1,7,1,2,7,1],a:'5-65434-3.2.1.2-3-432.1.1-------',b:'8-98765-6.5.4.3-5-654.3.2-------',st:'areia',tim:'palheta'},
gelo:{bpm:116,r:67,e:'lidio',ac:[1,2,6,5,1,2,3,1],a:'3.5.8.7.5---3.4.5---3---2-------',b:'a.9.8.7.8---5.6.7---5---3-------',st:'caixinha',tim:'sino'},
anel:{bpm:108,r:59,e:'menor',ac:[1,6,3,7,1,6,4,5],a:'1---5---8---7-5-6---5---3-------',b:'a---9---8---7---8-7-5---5-------',st:'espaco',tim:'synth'},
forja:{bpm:126,r:52,e:'frigio',ac:[1,1,2,1,1,6,2,1],a:'1.1.2.1.5.4.2.1.1.1.2.4.5-------',b:'8.8.9.8.6.5.4.5.6.5.4.2.1-------',st:'forja',tim:'synth'},
porto:{bpm:132,r:57,e:'mixo',ac:[1,7,4,1,1,7,4,5],a:'5-3-1-3-5---6-5-4-3-1-2-3-------',b:'8---7---6-5-4---5-6-7---8-------',st:'espaco',tim:'synth'},
tempestade:{bpm:142,r:52,e:'harm',ac:[1,4,6,5,1,4,7,1],a:'1-3-5---6-5-4---3-4-5---5-------',b:'8---7-8-9---8---6-5-4-3-5-------',st:'epico',tim:'metal'},
chefe:{bpm:150,r:50,e:'harm',ac:[1,1,6,5,1,1,2,5],a:'1.1.3.1.5.1.6.5.1.1.3.1.7-8-----',b:'8.7.8.5.6.5.6.3.4.3.4.6.5-------',st:'epico',tim:'metal'},
final:{bpm:160,r:52,e:'frigio',ac:[1,2,1,7,6,7,1,2],a:'8.8.7.8.9---8.7.5.5.4.5.6-5-----',b:'c---b---a---9---8.9.8.7.5-------',st:'epico',tim:'metal'}};
let tema='',quer=null,passo=0,prox=0,frase=0,tensao=0,tensaoQ=0,lento=1,evs={};
const compila=x=>{const l=[];for(let i=0;i<x.length;i++){const c=x[i];if(c==='.'||c==='-')continue;let n=1;while(x[i+n]==='-')n++;l[i]=[parseInt(c,16)-1,n]}return l};
const altura=(T,g)=>{const e=ESC[T.e],n=e.length;return T.r+e[((g%n)+n)%n]+12*Math.floor(g/n)};
function toca(n){if(n===tema&&!quer||quer===n)return;if(!TEMAS[n])n='titulo';quer=n;if(!ac||!tema){tema=n;quer=null;passo=0;return}const t=ac.currentTime;B.mus.gain.cancelScheduledValues(t);B.mus.gain.setTargetAtTime(0,t,.12);prox=Math.max(prox,t+.45);passo=0;setTimeout(()=>{if(quer){tema=quer;quer=null}if(ac)B.mus.gain.setTargetAtTime(1,ac.currentTime,.02)},380)}
const kick=(t,v=.5)=>{osc(135,t,.2,v,{f2:43,df:.09,bus:B.ritmo});nz(t,.012,v*.25,3000,{bus:B.ritmo})},caixa=(t,v=.2,f=1900)=>{nz(t,.14,v,f,{ft:'bandpass',q:.7,bus:B.ritmo});osc(195,t,.08,v*.6,{w:'triangle',f2:130,bus:B.ritmo})},prato=(t,v=.05,d=.035)=>nz(t,d,v,7600,{ft:'highpass',bus:B.ritmo,pan:.2}),
 ganza=(t,v)=>nz(t,.05,v,5200,{ft:'bandpass',q:1.2,a:.012,bus:B.base,pan:-.25}),trian=(t,v,ab)=>fm(3350,t,ab?.4:.06,v,{r:1.48,i:.8,bus:B.base,pan:.35}),zab=(t,v,f=84)=>{osc(f*1.6,t,.26,v,{f2:f*.62,df:.08,bus:B.ritmo});nz(t,.02,v*.3,900,{bus:B.ritmo})},bacal=(t,v)=>nz(t,.03,v,2400,{ft:'bandpass',q:4,bus:B.ritmo,pan:.15}),agogo=(t,v,h)=>fm(h?1320:880,t,.14,v,{r:1.51,i:.9,bus:B.ritmo,pan:-.35}),surdo=(t,v)=>osc(92,t,.34,v,{f2:52,df:.12,bus:B.ritmo});
const BAT={
calmo(i,t){if(i%4===2)ganza(t,.03);if(i===0||i===10)trian(t,.02,1)},
baiao(i,t,f){if(i===0||i===6)zab(t,.42);if(i===10)zab(t,.22,110);if(i===3||i===11||i===14)bacal(t,.13);trian(t,i%4===2?.032:.014,i%4===2);if(i%2===0)ganza(t,i%4?.022:.035);if(f&&i>11)caixa(t,.08+.03*(i-11))},
cristal(i,t,f){if(i===0||i===7||i===10)zab(t,.32,72);if(i===4||i===12)bacal(t,.12);if([0,3,6,9,12].includes(i))fm([1568,2093,1760,2637,2349][i/3],t,.35,.016,{r:3.5,i:.5,bus:B.base,pan:.4,eco:.5});if(i%2)ganza(t,.022);if(f&&i>12)zab(t,.2,110)},
frevo(i,t,f){if(i%8===4)surdo(t,.4);if(i%8===0)surdo(t,.2);const c=[.13,.03,.03,.1,.03,.03,.11,.03,.03,.1,.03,.03,.13,.04,.09,.05][i];nz(t,.07,c*1.15,2300,{ft:'bandpass',q:.8,bus:B.ritmo});if(i%4===2)prato(t,.05);if(f&&i>7)caixa(t,.06+.012*i)},
fundo(i,t){if(i===0)osc(52,t,1.5,.3,{f2:41,a:.03,bus:B.ritmo});if(i===6||i===13)osc(rnd(480,900),t,.12,.03,{f2:rnd(1000,1700),bus:B.base,eco:.6,pan:rnd(-.6,.6)});if(i===8)bacal(t,.05)},
areia(i,t,f){if(i===0||i===3||i===8)zab(t,i?.26:.4,78);if(i===6||i===11||i===14)bacal(t,.13);nz(t,.02,i%2?.02:.045,i%4===0?2100:3100,{ft:'bandpass',q:6,bus:B.base,pan:i%4<2?.3:-.3});if(f&&i>11)bacal(t,.12)},
caixinha(i,t){if(i===0||i===8)zab(t,.28,70);if(i%4===2)fm(2637,t,.12,.02,{r:2.7,i:.6,bus:B.base,pan:.3});if(i===4||i===12)nz(t,.09,.07,3600,{ft:'bandpass',q:1,bus:B.ritmo,eco:.2});if(i%2===0)ganza(t,.018)},
espaco(i,t,f){if(i%8===0||i===11)kick(t,.42);if(i===4||i===12)caixa(t,.17,2400);if(i%2)prato(t,.035);if(f&&i>12)caixa(t,.12)},
forja(i,t,f){if(i%4===0)kick(t,.5);if(i===4||i===12)fm(210,t,.18,.17,{r:1.41,i:5,bus:B.ritmo,eco:.15});if(i===7||i===14)fm(640,t,.1,.06,{r:2.2,i:3,bus:B.ritmo,pan:.3});if(i%2)prato(t,.04);if(f&&i%2)caixa(t,.13)},
epico(i,t,f){if([0,3,8,11].includes(i))kick(t,i%8?.36:.52);if(i===4||i===12)caixa(t,.24);if(i%2===0)prato(t,i%4?.05:.03);if(f&&i>9)osc(150-i*4,t,.2,.28,{f2:60,bus:B.ritmo})}};
const LEAD={
rabeca(f,t,d,v){for(const q of[-7,6])osc(f,t,d,v*.42,{w:'sawtooth',det:q,a:.035,s:.85,vib:.007,lp:2600,q:1.4,bus:B.lead,eco:.3})},
flauta(f,t,d,v){osc(f*2,t,d,v*.75,{w:'triangle',a:.05,s:.85,vib:.006,bus:B.base,eco:.5});nz(t,d,v*.05,f*4,{ft:'bandpass',q:4,a:.05,bus:B.base})},
vidro(f,t,d,v){fm(f*2,t,Math.max(.7,d*1.6),v*.8,{r:3.01,i:.7,di:.25,bus:B.lead,eco:.6})},
metal(f,t,d,v){for(const q of[-5,5])osc(f,t,d,v*.45,{w:'sawtooth',det:q,a:.018,s:.7,lp:3400,lp2:1300,bus:B.lead,eco:.25});osc(f*2,t,d,v*.16,{w:'square',a:.02,s:.6,lp:2600,bus:B.lead})},
palheta(f,t,d,v){osc(f,t,d,v*.55,{w:'square',a:.03,s:.85,vib:.012,vf:6,lp:1900,q:2,bus:B.lead,eco:.35});osc(f*2,t,d,v*.14,{w:'sawtooth',a:.03,s:.7,lp:2600,bus:B.lead})},
sino(f,t,d,v){fm(f*2,t,Math.max(.9,d*1.8),v*.7,{r:3.5,i:.8,di:.3,bus:B.lead,eco:.55});osc(f*4,t,.4,v*.16,{bus:B.lead,eco:.5})},
synth(f,t,d,v){for(const q of[-9,0,9])osc(f,t,d,v*.3,{w:'sawtooth',det:q,a:.012,s:.75,lp:2900,lp2:1400,q:2,bus:B.lead,eco:.35})}};
const BX={baiao:[0,,,4,,,0,,,,4,,7,,4,],calmo:[0,,,,,,,,4,,,,,,,],cristal:[0,,,,,,,0,,,4,,,,,],frevo:[0,,,,4,,,,0,,,,4,,2,],fundo:[0,,,,,,,,,,,,,,,],areia:[0,,,0,,,1,,0,,,,4,,,],caixinha:[0,,,,4,,,,7,,,,4,,,],espaco:[0,,0,,7,,0,,0,,0,,7,,4,],forja:[0,0,,0,0,,0,,0,0,,0,1,,0,],epico:[0,,0,0,,0,0,,0,,0,0,7,,4,]};
function nota(t,q){const T=TEMAS[tema],i=passo%16,comp=(passo>>4),se=comp%32,par=se%8,g=T.ac[par]-1,vol0=1;
 /* forma de 32 compassos: apresentação, melodia, resposta, respiro */const meio=se>=16&&se<20,A=evs[tema]||(evs[tema]={a:compila(T.a),b:compila(T.b)}),canta=!meio&&!(se<2),usaB=(se>=8&&se<12)||(se>=20&&se<28),fill=par===7;
 BAT[T.st](i,t,fill&&tensao>.5);
 /* baixo */const b=(BX[T.st]||BX.calmo)[i];if(b!=null&&!meio){const f=mtof(altura(T,g+b)-24+(T.r<56?12:0));osc(f,t,q*2.6,.26,{w:'triangle',a:.008,bus:B.baixo});osc(f,t,q*2.2,.11,{w:'sawtooth',lp:620,lp2:200,bus:B.baixo})}
 /* cama de acordes, muito leve */if(i===0){const d=q*15.5;for(const k of[0,2,4])osc(mtof(altura(T,g+k)-(T.r>62?12:0)),t,d,.019,{w:'sawtooth',det:k*3-6,lp:760,a:.35,s:.8,bus:B.base,eco:.3,pan:(k-2)*.25})}
 /* dedilhado */const pad=T.st==='epico'||T.st==='forja'?[0,,2,,4,,2,,0,,2,,4,,2,]:T.st==='espaco'?[0,2,4,7,4,2,4,7,0,2,4,7,4,2,4,7]:[0,,,2,,,4,,2,,4,,7,,4,],k=pad[i];if(k!=null){const n=altura(T,g+k)+(T.r<60?12:0);if(T.st==='espaco'||T.st==='forja')osc(mtof(n),t,q*1.5,.03,{w:'square',lp:1500,lp2:500,bus:B.base,eco:.25,pan:Math.sin(passo)*.3});else if(T.st==='caixinha'||T.st==='cristal'||T.st==='fundo')fm(mtof(n+12),t,.8,.035,{r:3.5,i:.5,di:.2,bus:B.base,eco:.45,pan:Math.sin(passo)*.35});else corda(n,t,.13,{bus:B.base,eco:.16,pan:-.18,dur:1.2})}
 /* melodia */if(canta){const ev=(usaB?A.b:A.a)[passo%32];if(ev){const f=mtof(altura(T,ev[0])),d=ev[1]*q*.94,v=.12;LEAD[T.tim](f,t,d,v);/* resposta em terças na segunda metade */if(se>=24&&tensao>.4)LEAD[T.tim](mtof(altura(T,ev[0]-2)),t,d,v*.5)}}
 passo++}
/* camadas: calma toca só a base e um fio de melodia; perigo abre tudo */
function camadas(dt){tensao+=(tensaoQ-tensao)*Math.min(1,dt*1.4);const t=ac.currentTime,s=(a,b)=>{const k=Math.max(0,Math.min(1,(tensao-a)/(b-a)));return k*k*(3-2*k)},p=(k,v)=>B[k].gain.setTargetAtTime(v,t,.12);p('ritmo',.12+.88*s(.25,.75));p('baixo',.45+.55*s(.1,.6));p('lead',.42+.58*s(.2,.7));p('base',1.05-.25*s(.5,1))}
let ultimo=0;
function tick(){if(!ac||ac.state!=='running'||!tema)return;const t=ac.currentTime,dt=Math.min(.2,t-ultimo);ultimo=t;camadas(dt);ambTick(t,dt);if(vol.m<=0){prox=t+.1;return}if(prox<t-.25)prox=t+.05;const T=TEMAS[tema];while(prox<t+.16){if(!quer)nota(prox,60/T.bpm/4/lento);prox+=60/T.bpm/4/lento}}

/* ---------- ambiente contínuo ---------- */
/* mar, vento e zumbido por lugar; bichos e estalos soltos por cima */
const AMB={recife:{mar:.5,vento:.1,vf:420,bicho:'ave'},canion:{mar:.24,vento:.26,vf:620,bicho:'vidro'},feira:{vento:.24,vf:500,bicho:'ave'},abismo:{fundo:.6,vento:.05,vf:200,bicho:'bolha'},dunas:{mar:.16,vento:.34,vf:760,bicho:'grilo'},gelo:{mar:.14,vento:.42,vf:900,bicho:'neve'},anel:{fundo:.34,vento:.03,vf:180,bicho:'metal'},forja:{fundo:.5,vento:.12,vf:260,bicho:'metal'},porto:{fundo:.32,vento:.03,vf:180,bicho:'metal'},tempestade:{mar:.2,vento:.5,vf:520,bicho:'trovao'},nada:{}};
let cont=null,lugar='recife',agua=1,solto=2,motor=0,motQ=[0,1];
function liga(){const l=(b,ft,f,q,r=1)=>{const x=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain();x.buffer=BUF[b];x.loop=true;x.playbackRate.value=r;k.type=ft;k.frequency.value=f;k.Q.value=q;g.gain.value=0;x.connect(k);k.connect(g);g.connect(B.amb);x.start();return{x,k,g}};cont={mar:l('r','lowpass',700,.4,.8),mar2:l('r','bandpass',1900,.5,.6),vento:l('r','bandpass',500,2.2,.7),fundo:l('m','lowpass',160,.7,.7),jato:l('r','bandpass',380,.6)};const o=[0,1].map(i=>{const a=ac.createOscillator();a.type='sawtooth';a.frequency.value=58;a.detune.value=i*14;a.start();return a}),k=ac.createBiquadFilter(),g=ac.createGain();k.frequency.value=320;g.gain.value=0;o.forEach(a=>a.connect(k));k.connect(g);g.connect(B.amb);cont.mot={o,k,g}}
const BICHO={ave(t){const p=rnd(-.8,.8),f=rnd(2300,3600),n=2+Math.random()*4|0;for(let i=0;i<n;i++)osc(f*(1+.12*(i%2)),t+i*rnd(.09,.14),.08,.022,{f2:f*rnd(.8,1.3),bus:B.amb,pan:p})},gaivota(t){const p=rnd(-.8,.8);for(let i=0;i<3;i++)osc(1250,t+i*.26,.2,.022,{w:'triangle',f2:820,bus:B.amb,pan:p,vib:.03,vf:26})},
 vidro(t){const p=rnd(-.8,.8);for(let i=0;i<3;i++)fm(mtof(88+escala[Math.random()*8|0]),t+i*rnd(.1,.35),1.6,.018,{r:3.5,i:.6,bus:B.amb,pan:p})},bolha(t){const p=rnd(-.8,.8);for(let i=0;i<5;i++)osc(rnd(350,700),t+i*.07,.07,.035,{f2:rnd(900,1500),bus:B.amb,pan:p})},grilo(t){const p=rnd(-.8,.8);for(let i=0;i<9;i++)osc(4100,t+i*.055,.03,.012,{bus:B.amb,pan:p})},neve(t){nz(t,2.2,.05,1500,{ft:'bandpass',q:9,f2:1150,a:.7,bus:B.amb,pan:rnd(-.7,.7)})},metal(t){fm(rnd(90,170),t,2.2,.05,{r:1.41,i:2,a:.2,bus:B.amb,pan:rnd(-.8,.8)})},trovao(t){nz(t,2.8,.4,420,{f2:60,cor:'m',a:.06,bus:B.amb});nz(t+.2,1.9,.25,200,{cor:'m',a:.1,bus:B.amb})}};
function ambTick(t,dt){if(!cont)liga();const a=AMB[lugar]||AMB.nada,s=(p,v,k=.35)=>p.setTargetAtTime(v,t,k),onda=.55+.45*Math.sin(t*.62)*Math.sin(t*.23+1),raj=.5+.5*Math.sin(t*.31)*Math.sin(t*.13+2);s(cont.mar.g.gain,(a.mar||0)*agua*(.35+.5*onda)*.5);s(cont.mar2.g.gain,(a.mar||0)*agua*onda*onda*.2);s(cont.mar.k.frequency,420+onda*600);s(cont.vento.g.gain,(a.vento||0)*(.4+.8*raj)*.55);s(cont.vento.k.frequency,(a.vf||400)*(.7+.7*raj));s(cont.fundo.g.gain,(a.fundo||0)*.6);
 motor+=(motQ[0]-motor)*Math.min(1,dt*3);const v=motQ[1];s(cont.mot.g.gain,motor*.055*(.7+v*.5),.08);s(cont.mot.o[0].frequency,54+v*34,.12);s(cont.mot.o[1].frequency,54+v*34,.12);s(cont.mot.k.frequency,220+v*330,.12);s(cont.jato.g.gain,motor*.075*v,.1);s(cont.jato.k.frequency,240+v*460,.12);
 if(a.bicho&&(solto-=dt)<0){solto=rnd(2.6,7.5);(a.bicho==='ave'&&Math.random()<.35*agua?BICHO.gaivota:BICHO[a.bicho])(t+.05)}}
return{fx,fala,toca,tick,monta,volumes,TEMAS,FX,VOZ,AMB,
 liga(){if(ac){if(ac.state!=='running')ac.resume?.();return}try{const c=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});monta(c);c.resume?.();prox=c.currentTime+.1}catch(e){ac=null}},
 volume(m,s){vol.m=m;vol.s=s;volumes()},tenso(v){tensaoQ=v},lugar(k){lugar=AMB[k]?k:'nada'},agua(v){agua=v},motor(a,v){motQ=[a,v]},dorme(v){if(ac)v?ac.suspend?.():ac.resume?.()},
 estado:()=>({tema,quer,passo,tensao,lugar,nv,on:!!ac,ac:ac?.state}),
 /* para medir fora do tempo real: grava um tema ou um efeito num contexto de ensaio */
 async ensaio(o){const g=[ac,B,BUF,cont,tema,passo,prox,tensao,vol,nv],c=new OfflineAudioContext(2,44100*o.s,44100);BUF={};cont=null;vol={m:.8,s:.8};monta(c);let r;try{if(o.tema){tema=o.tema;passo=(o.comp||0)*16;tensao=tensaoQ=o.t??1;const s=(a,b)=>{const k=Math.max(0,Math.min(1,(tensao-a)/(b-a)));return k*k*(3-2*k)};B.ritmo.gain.value=.12+.88*s(.25,.75);B.baixo.gain.value=.45+.55*s(.1,.6);B.lead.gain.value=.42+.58*s(.2,.7);const q=60/TEMAS[tema].bpm/4;for(let t=.05;t<o.s-.2;t+=q)nota(t,q)}if(o.fx){t0={};for(const[n,t,a]of o.fx)faz(n,t,a)}if(o.amb){lugar=o.amb;for(let t=0;t<1;t++)ambTick(0,.1)}r=await c.startRendering()}finally{[ac,B,BUF,cont,tema,passo,prox,tensao,vol,nv]=g}return r}}})();
