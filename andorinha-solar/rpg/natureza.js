'use strict';
/* Natureza da ilha: folhas, árvores, capim, pedras, corais e o chão, tudo gerado em código. */
const NT=(()=>{
const uV={uT:{value:0}};/* tempo do vento */
/* ---------- texturas desenhadas ---------- */
const tela=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
/* espalha a cor das bordas para dentro do transparente: sem halo escuro nos mipmaps */
const semHalo=(x,n)=>{const d=x.getImageData(0,0,n,n),a=d.data;let r=0,g=0,b=0,k=0;for(let i=0;i<a.length;i+=4)if(a[i+3]>200){r+=a[i];g+=a[i+1];b+=a[i+2];k++}r/=k;g/=k;b/=k;for(let i=0;i<a.length;i+=4){const w=a[i+3]/255;a[i]=a[i]*w+r*(1-w);a[i+1]=a[i+1]*w+g*(1-w);a[i+2]=a[i+2]*w+b*(1-w)}x.putImageData(d,0,0)};
const folheto=(x,px,py,a,l,w,c)=>{x.save();x.translate(px,py);x.rotate(a);x.fillStyle=c;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(w,-l*.45,0,-l);x.quadraticCurveTo(-w,-l*.45,0,0);x.fill();x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=1;x.beginPath();x.moveTo(0,0);x.lineTo(0,-l*.9);x.stroke();x.restore()};
let tufo,flor,palma,capa;
function texturas(){if(tufo)return;rng=semente(9);
 /* ramo de folhas miúdas, como as do flamboyant */
 tufo=tela(512,(x,n)=>{for(let k=0;k<17;k++){const a=R(0,6.28),r=R(0,.2)*n,bx=n/2+Math.cos(a)*r,by=n/2+Math.sin(a)*r,d=a+R(-.7,.7),L=n*R(.2,.29);x.strokeStyle='#8a8a6a';x.lineWidth=2;x.beginPath();x.moveTo(bx,by);x.lineTo(bx+Math.cos(d)*L,by+Math.sin(d)*L);x.stroke();for(let i=1;i<15;i++){const t=i/15,px=bx+Math.cos(d)*L*t,py=by+Math.sin(d)*L*t,g=170+R(-45,70)|0,s=(1-Math.abs(t-.5)*.9)*n*.062;for(const q of[-1,1])folheto(x,px,py,d+PI/2+q*1.05,s,s*.34,`rgb(${g},${g},${g})`)}}semHalo(x,n)});
 flor=tela(512,(x,n)=>{for(let k=0;k<74;k++){const a=R(0,6.28),r=Math.sqrt(rng())*.4*n,px=n/2+Math.cos(a)*r,py=n/2+Math.sin(a)*r,s=n*R(.035,.058),g=150+R(0,95)|0;for(let i=0;i<5;i++)folheto(x,px,py,a+i*1.257,s,s*.62,`rgb(${g+10},${g},${g})`);x.fillStyle='rgba(255,240,190,.9)';x.beginPath();x.arc(px,py,s*.16,0,7);x.fill()}semHalo(x,n)});
 palma=tela(512,(x,n)=>{x.fillStyle='#b8b48a';x.fillRect(n*.488,0,n*.024,n);for(let i=0;i<58;i++){const y=n-i/58*n*.97,l=n*.44*Math.sin(Math.min(1,(i+4)/58*1.12)*PI*.86+.25);for(const q of[-1,1]){const g=160+R(-45,60)|0;folheto(x,n/2,y,q*(1.2-i/58*.55)+R(-.06,.06),Math.max(20,l),n*.017,`rgb(${g},${g},${g})`)}}semHalo(x,n)})}
/* ---------- folhagem: luz atravessa a folha e o vento mexe as pontas ---------- */
function folhagem(m,o={}){m.customProgramCacheKey=()=>'folha'+(o.v||0)+(o.luz||0)+(o.some||0);m.onBeforeCompile=s=>{s.uniforms.uVt=uV.uT;s.vertexShader='uniform float uVt;attribute float bal;varying float vB;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {vB=bal;vec3 o0=vec3(0.);
 #ifdef USE_INSTANCING
 o0=instanceMatrix[3].xyz;
 #endif
 vec3 q=position+o0;float g=sin(uVt*.9+o0.x*.06+o0.z*.05)*.5+.5;transformed+=vec3(sin(uVt*1.7+q.x*.35+q.z*.2),sin(uVt*2.3+q.x*.6)*.35,cos(uVt*1.4+q.z*.4+q.y*.2))*bal*${(o.v||.12).toFixed(3)}*(.45+g);${o.some?`transformed*=smoothstep(${o.some}.,${(o.some*.72)|0}.,distance(o0,cameraPosition));`:''}}`);
 s.fragmentShader='varying float vB;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);').replace('#include <opaque_fragment>',`
 #if NUM_DIR_LIGHTS > 0
 {vec3 Ls=directionalLights[0].direction;float tl=pow(max(dot(normalize(-vViewPosition),Ls),0.),2.5)*.9+max(0.,dot(-normal,Ls))*.35;outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*directionalLights[0].color*tl*${(o.luz||.32).toFixed(2)};}
 #endif
 #include <opaque_fragment>`)};return m}
const profund=(map,v)=>{const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.45,side:2});folhagem.call(null,d,{v});const f=d.onBeforeCompile;d.onBeforeCompile=s=>{const fs=s.fragmentShader;f(s);s.fragmentShader=fs};d.customProgramCacheKey=()=>'prof'+v;return d};
/* ---------- malhas ---------- */
class Malha{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.b=[];this.i=[]}
 v(p,n,u,c,b){this.p.push(...p);this.n.push(...n);this.u.push(...u);this.c.push(...c);this.b.push(b);return this.b.length-1}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('bal',new T.Float32BufferAttribute(this.b,1));g.setIndex(this.i);return g}}
const V3=(x,y,z)=>new T.Vector3(x,y,z);
/* tubo que acompanha uma curva, com raio variável */
function tubo(m,pts,raio,lados,cor){const c=new T.CatmullRomCurve3(pts),n=Math.max(4,pts.length*3),a=V3(),b=V3(),up=V3(.13,.2,.97).normalize();let base=m.b.length;for(let i=0;i<=n;i++){const t=i/n,p=c.getPoint(t),d=c.getTangent(t);a.crossVectors(d,up).normalize();b.crossVectors(d,a);const r=raio(t);for(let j=0;j<=lados;j++){const q=j/lados*6.2832,k=1+.1*Math.sin(q*3+t*7)+.06*Math.sin(q*5-t*13),x=Math.cos(q)*k,y=Math.sin(q)*k,nx=a.x*x+b.x*y,ny=a.y*x+b.y*y,nz=a.z*x+b.z*y;m.v([p.x+nx*r,p.y+ny*r,p.z+nz*r],[nx,ny,nz],[j/lados,t*n/4],cor,0);if(i&&j){const e=base+i*(lados+1)+j,f=e-lados-1;m.i.push(f-1,e-1,f,f,e-1,e)}}}return c}
const cort=(m,p,ax,ay,s,n,c,b)=>{/* cartão de folhas com normal da copa */const q=[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]].map(([x,y,u,w])=>m.v([p.x+(ax.x*x+ay.x*y)*s,p.y+(ax.y*x+ay.y*y)*s,p.z+(ax.z*x+ay.z*y)*s],[n.x,n.y,n.z],[u,w],c,b));m.i.push(q[0],q[1],q[2],q[0],q[2],q[3])};
/* flamboyant: tronco baixo, galhos abertos e copa em guarda-sol com falhas */
function flamboyant(s,A){rng=semente(s);const tr=new Malha,fo=new Malha,fl=new Malha,H=A||R(5.2,6.6),w=[.62,.56,.52],topo=V3(R(-.9,.9),H,R(-.9,.9));tubo(tr,[V3(0,-1,0),V3(R(-.3,.3),H*.35,R(-.3,.3)),V3(topo.x*.7,H*.72,topo.z*.8),topo],t=>.95*(1-t*.42)+(t<.14?(.14-t)*4.5:0),12,w);
 for(let i=0;i<6;i++){const a=i*1.047+R(-.3,.3);tubo(tr,[V3(Math.cos(a)*.5,.9,Math.sin(a)*.5),V3(Math.cos(a)*1.2,.15,Math.sin(a)*1.2),V3(Math.cos(a)*2.3,-.6,Math.sin(a)*2.3)],t=>.34*(1-t*.6),6,w)}
 const pontas=[];const n=5;for(let i=0;i<n;i++){const a=i*6.283/n+R(-.35,.35),r=R(3.4,5),h=H+R(2.6,4.2),p1=V3(topo.x+Math.cos(a)*r*.45,H+R(1,1.8),topo.z+Math.sin(a)*r*.45),p2=V3(topo.x+Math.cos(a)*r,h,topo.z+Math.sin(a)*r);tubo(tr,[V3(topo.x,H-.6,topo.z),p1,p2],t=>.5*(1-t*.62),8,w);for(let j=0;j<4;j++){const b=a+(j-1.5)*.52+R(-.18,.18),q=r+R(1.6,4),e=V3(topo.x+Math.cos(b)*q,h+R(.6,2.2)-q*.12,topo.z+Math.sin(b)*q),m0=p1.clone().lerp(p2,.55+j*.13);tubo(tr,[m0,m0.clone().lerp(e,.5).add(V3(0,.4,0)),e],t=>.2*(1-t*.72),5,w);pontas.push(e);if(j%2)pontas.push(m0.clone().lerp(e,.55).add(V3(0,1.1,0)))}}for(let i=0;i<5;i++)pontas.push(V3(topo.x+R(-2.2,2.2),H+R(4.4,5.4),topo.z+R(-2.2,2.2)));
 const c0=V3(topo.x,H-1.5,topo.z),n0=V3(),ax=V3(),ay=V3(),q=V3();for(const e of pontas)for(let k=0;k<11;k++){q.set(e.x+R(-1.9,1.9),e.y+R(-.65,.95),e.z+R(-1.9,1.9));n0.copy(q).sub(c0).setY((q.y-c0.y)*1.25).normalize();/* deitada na copa, com inclinação ao acaso */ax.set(R(-1,1),R(-.45,.45),R(-1,1)).normalize();ay.crossVectors(n0,ax).add(V3(R(-.5,.5),R(-.4,.4),R(-.5,.5))).normalize();ax.crossVectors(ay,n0).normalize();const alto=clamp((q.y-H-1.2)/4.4,0,1),luz=.42+.58*alto+R(-.1,.1),f=k%11<6&&alto>.22;cort(f?fl:fo,q,ax,ay,R(1.05,1.65),n0,f?[luz,luz*R(.82,1.1),luz]:[luz*.9,luz,luz*.8],.6+alto)}
 rng=Math.random;return{tronco:tr.geo(),folha:fo.geo(),flor:fl.geo()}}
/* coqueiro: tronco curvo com anéis e folhas arqueadas */
function coqueiro(s){rng=semente(s);const tr=new Malha,fo=new Malha,H=R(12,15),d=R(2.4,4.6),w=[.66,.58,.48],c=tubo(tr,[V3(0,-1.2,0),V3(d*.12,H*.3,0),V3(d*.45,H*.68,.2),V3(d,H,.3)],t=>(.52*(1-t*.45)+(t<.14?((.14-t)/.14)**2*.75:0))*(1+.05*Math.sin(t*150)),10,w),o=c.getPoint(1);
 for(let i=0;i<19;i++){const a=i*2.399,e=.95-i/19*1.5+R(-.12,.12),L=R(5.8,7.2),dx=Math.cos(a),dz=Math.sin(a),n=9;let x=0,y=0,g=e;const l0=fo.b.length,la=1.55,luz=R(.62,1)-(i>14?.18:0),seca=i>17;for(let j=0;j<=n;j++){const t=j/n,p=[o.x+dx*x,o.y+.1+y,o.z+dz*x],k=la*(.75+.25*Math.sin(t*PI)),dobra=-.42*k,nx=-dx*Math.sin(g),ny=Math.cos(g),nz=-dz*Math.sin(g);for(const q of[-1,0,1]){fo.v([p[0]-dz*q*k*.88,p[1]+Math.abs(q)*dobra,p[2]+dx*q*k*.88],[nx*.8-dz*q*.45,ny,nz*.8+dx*q*.45],[.5+q*.5,t],seca?[luz,.75*luz,.42*luz]:[luz*.78,luz,luz*.55],t*t*3)}if(j){const b=l0+j*3;fo.i.push(b-3,b-2,b,b,b-2,b+1,b-2,b-1,b+1,b+1,b-1,b+2)}x+=Math.cos(g)*L/n;y+=Math.sin(g)*L/n;g-=(.19+t*.13)}}
 for(let i=0;i<6;i++){const a=i*1.05,g=new T.SphereGeometry(.36,10,8).translate(o.x+Math.cos(a)*.55,o.y-.45-i%2*.25,o.z+Math.sin(a)*.55),p=g.attributes.position,nn=g.attributes.normal,b=tr.b.length;for(let k=0;k<p.count;k++)tr.v([p.getX(k),p.getY(k),p.getZ(k)],[nn.getX(k),nn.getY(k),nn.getZ(k)],[0,0],[.5,.52,.22],0);for(let k=0;k<g.index.count;k++)tr.i.push(b+g.index.getX(k))}
 rng=Math.random;return{tronco:tr.geo(),folha:fo.geo()}}
/* moita de capim: lâminas curvas, escuras na base */
function capim(s,n,h,larg,c0,c1){rng=semente(s);const m=new Malha;for(let i=0;i<n;i++){const a=R(0,6.28),r=Math.sqrt(rng())*.62,x=Math.cos(a)*r,z=Math.sin(a)*r,d=R(0,6.28),H=h*R(.55,1.1),incl=R(.15,.6)*H*.75,w=larg*R(.7,1.2),dx=Math.cos(d),dz=Math.sin(d),k=R(.82,1.12),b=m.b.length;for(let j=0;j<4;j++){const t=j/3,y=H*(t-.1*t*t),o=incl*t*t,l=w*(1-t*.92);const c=c0.map((q,i)=>(q+(c1[i]-q)*Math.pow(t,.8))*k);for(const q of[-1,1])m.v([x+dx*o-dz*q*l,y-.08,z+dz*o+dx*q*l],[dx*.25*t,1,dz*.25*t],[q*.5+.5,t],c,t*t*2.2);if(j)m.i.push(b+j*2-2,b+j*2-1,b+j*2,b+j*2,b+j*2-1,b+j*2+1)}}rng=Math.random;return m.geo()}
/* três florzinhas de pétalas curvas; o talo e o miolo vão à parte porque a cor da pétala varia */
function florzinha(){rng=semente(31);const pe=new Malha,ta=new Malha;for(let i=0;i<3;i++){const a=i*2.1+.3,r=.2+i*.05,x=Math.cos(a)*r,z=Math.sin(a)*r,H=.8+i*.13,tx=Math.cos(a)*.35,tz=Math.sin(a)*.35;
 for(let k=0;k<6;k++){const f=k*1.047+i*.4,c=Math.cos(f),d=Math.sin(f),b=pe.b.length,L=.17,w=.062,P=(l,q,h)=>[x+c*l-d*q+tx*h*.1,H+h-tx*(c*l-d*q)-tz*(d*l+c*q),z+d*l+c*q],n=[tx-c*.3,1,tz-d*.3],e=[.62,.5,.55],m=[.95,.93,.94],t=[1,1,1];pe.v(P(.02,0,0),n,[0,0],e,2);pe.v(P(L*.55,-w,.035),n,[0,0],m,2);pe.v(P(L*.6,0,.012),n,[0,0],[.84,.8,.82],2);pe.v(P(L*.55,w,.035),n,[0,0],m,2);pe.v(P(L,-w*.45,.02),n,[0,0],t,2);pe.v(P(L,w*.45,.02),n,[0,0],t,2);pe.i.push(b,b+2,b+1,b,b+3,b+2,b+1,b+2,b+4,b+2,b+5,b+4,b+2,b+3,b+5)}
 {const b=ta.b.length,am=[.98,.66,.1];ta.v([x,H+.055,z],[0,1,0],[0,0],[1,.78,.2],2);for(let k=0;k<6;k++)ta.v([x+Math.cos(k*1.047)*.042,H+.008,z+Math.sin(k*1.047)*.042],[Math.cos(k*1.047),.5,Math.sin(k*1.047)],[0,0],am,2);for(let k=0;k<6;k++)ta.i.push(b,b+1+(k+1)%6,b+1+k)}
 {const b=ta.b.length;for(let j=0;j<3;j++)for(const q of[-1,0,1]){const t=j/2;ta.v([x*(.35+.65*t*t)+q*.012,-.05+t*(H+.05),z*(.35+.65*t*t)+(q?.0:.014)],[q*.6,.6,.6],[0,0],[.16+t*.14,.3+t*.2,.07],t*t*2)}for(let j=0;j<2;j++)for(let q=0;q<2;q++){const k=b+j*3+q;ta.i.push(k,k+1,k+3,k+1,k+4,k+3)}}
 for(const q of[-1,1]){const b=ta.b.length,f=a+q*1.3,c=Math.cos(f),d=Math.sin(f);ta.v([x*.4,.05,z*.4],[0,1,0],[0,0],[.12,.24,.05],0);ta.v([x*.4+c*.14-d*.035,.24,z*.4+d*.14+c*.035],[0,1,0],[0,0],[.24,.42,.1],.4);ta.v([x*.4+c*.14+d*.035,.24,z*.4+d*.14-c*.035],[0,1,0],[0,0],[.24,.42,.1],.4);ta.v([x*.4+c*.3,.26,z*.4+d*.3],[0,1,0],[0,0],[.34,.52,.14],.8);ta.i.push(b,b+1,b+2,b+1,b+3,b+2)}}
 rng=Math.random;return{petala:pe.geo(),talo:ta.geo()}}
/* pedra lascada: esfera cortada por planos, com cantos vivos */
function pedraGeo(s,det=9,alt=1){rng=semente(s);const g=new T.IcosahedronGeometry(1,det),p=g.attributes.position,cortes=[...Array(15)].map(()=>[V3(R(-1,1),R(-.7,1),R(-1,1)).normalize(),R(.62,.93)]),mp=new Map,pos=[],ix=[],v=V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=[v.x,v.y,v.z].map(q=>Math.round(q*2e3)).join();let j=mp.get(k);if(j==null){j=pos.length/3;mp.set(k,j);v.normalize();for(const[n,d]of cortes){const e=v.dot(n)-d;if(e>0)v.addScaledVector(n,-e*.93)}const r=1+.035*(Math.sin(v.x*7+v.y*5)+Math.sin(v.y*9-v.z*6)+Math.sin(v.z*8+v.x*4));pos.push(v.x*r,v.y*r*alt,v.z*r)}ix.push(j)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setIndex(ix);q.computeVertexNormals();rng=Math.random;return q}
/* ---------- materiais de pedra e coral ---------- */
const N3=`
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){return n3(p)*.5+n3(p*2.03+7.)*.25+n3(p*4.1+3.)*.125+n3(p*8.3)*.0625;}
`;
/* relevo por diferença finita: nítido e sem quadriculado */
const RELEVO=`{float a0=alt3(vPp);if(uQual>.5){float e=clamp(length(fwidth(vPp))*.8,.012,.2);vec3 gr=(vec3(alt3(vPp+vec3(e,0,0)),alt3(vPp+vec3(0,e,0)),alt3(vPp+vec3(0,0,e)))-a0)/e;vec3 nw=vNw;gr-=nw*dot(gr,nw);vec3 pn=normalize(nw-gr*faceDirection);normal=normalize((viewMatrix*vec4(pn,0.)).xyz)*faceDirection;}}`;
function mineral(m,o){const id=JSON.stringify(o);m.customProgramCacheKey=()=>'min'+id;m.onBeforeCompile=s=>{s.uniforms.uQual=uQual;s.vertexShader='varying vec3 vPp,vNw;\n'+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
 {vec4 wq=vec4(transformed,1.);vec3 nq=objectNormal;
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;
 #endif
 vPp=(modelMatrix*wq).xyz;vNw=normalize(mat3(modelMatrix)*nq);}`);
 s.fragmentShader='varying vec3 vPp,vNw;uniform float uQual;\n'+N3+(o.cer?`float alt3(vec3 p){float n=n3(p*1.15+4.)*1.+n3(p*2.6)*.3;return abs(sin(n*${(o.cer).toFixed(1)}))*.13+n3(p*9.)*.02;}`:o.furo?`float alt3(vec3 p){vec3 q=p*3.2;vec3 i=floor(q),f=fract(q)-.5;float r=length(f+(vec3(h3(i),h3(i+3.),h3(i+7.))-.5)*.35);return smoothstep(.16,.34,r)*.09+f3(p*1.5)*.2;}`:o.casca?`float alt3(vec3 p){float f=abs(n3(p*vec3(2.6,.45,2.6))-.5);return smoothstep(0.,.14,f)*.09+f3(p*vec3(2.,.8,2.))*.2+n3(p*8.)*.02;}`:o.fibra?`float alt3(vec3 p){vec3 q=p*${o.fibra};return n3(q)*.09+n3(q*2.7+3.)*.05;}`:`float alt3(vec3 p){float e=p.y*1.15+f3(p*.32)*3.4;float es=abs(fract(e)-.5)*2.;float fr=abs(n3(p*vec3(.9,.35,.9)+9.)-.5);return f3(p*1.1)*.55+smoothstep(.0,.35,es)*.16*n3(p*.5)+smoothstep(0.,.05,fr)*.1+n3(p*7.)*.035;}`)+'\n'+s.fragmentShader
 .replace('#include <color_fragment>','#include <color_fragment>\n float hA=alt3(vPp);'+(o.cer?`diffuseColor.rgb*=mix(vec3(.3,.42,.34),vec3(1.18,1.08,.95),smoothstep(.02,.1,hA));diffuseColor.rgb*=.8+f3(vPp*.8)*.45;`:o.furo?`diffuseColor.rgb*=mix(.42,1.12,smoothstep(.06,.24,hA));diffuseColor.rgb*=.75+f3(vPp*1.4)*.55;`:o.casca?`diffuseColor.rgb*=.3+hA*3.;`:o.fibra?`diffuseColor.rgb*=mix(.42,1.25,smoothstep(.02,.12,hA))*(.8+f3(vPp*.7)*.4);`:`diffuseColor.rgb*=.42+hA*1.15;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,.98,.76),smoothstep(.45,.65,f3(vPp*.4+20.)));
  ${o.musgo?`float mu=smoothstep(.35,.8,vNw.y+(f3(vPp*1.3)-.45)*.9);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05,.09,.025),vec3(.17,.23,.06),f3(vPp*3.)),mu*${o.musgo.toFixed(2)});`:''}`)+(o.mar?`diffuseColor.rgb*=mix(.32,1.,smoothstep(${(o.mar-1.4).toFixed(2)},${(o.mar+.9).toFixed(2)},vPp.y+f3(vPp*.5)*1.6));`:''))
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+RELEVO)};return m}
/* ---------- chão da ilha: areia ondulada, relva e trilha de seixos ---------- */
function solo(m){m.customProgramCacheKey=()=>'solo';m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uQual,uVt:uV.uT,uAo:uV.uAo,uAoV:uV.uAoV,uAlto:uV.uAlto});s.vertexShader='attribute vec3 zona;varying vec3 vPp,vNw,vZn;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvPp=(modelMatrix*vec4(transformed,1.)).xyz;vNw=normalize(objectNormal);vZn=zona;');
 s.fragmentShader='varying vec3 vPp,vNw,vZn;uniform float uQual,uVt;\n'+AOF+NOISE+`
 vec2 seixo(vec2 p){/* distância à borda e cor de cada pedrinha */vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 k=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(hs(i+g),hs(i+g+17.))*.75;float d=length(g+o-f);if(d<a){b=a;a=d;k=i+g;}else if(d<b)b=d;}return vec2(b-a,hs(k+5.));}
 float areia(vec2 p){float w=p.y*1.5+fb(p*.16)*7.;return (sin(w)*.5+.5)*.045*smoothstep(.35,.6,ns(p*.09+3.))+fb(p*1.7)*.05+ns(p*13.)*.008;}
 float alt3(vec3 q){vec2 p=q.xz;float g=vZn.x,t=vZn.y;float h=areia(p);h=mix(h,fb(p*2.6)*.16+ns(p*9.)*.05,g);if(t>.02){vec2 s1=seixo(p*1.05+fb(p*.4));float falha=smoothstep(.36,.56,ns(p*.33+9.));h=mix(h,h*.5+smoothstep(.02,.32,s1.x)*.17*falha,t);}return h;}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 p=vPp.xz;float g=vZn.x,t=vZn.y;float n=fb(p*.9),f=fb(p*4.7);
 vec3 ar=diffuseColor.rgb*(.84+f*.3)*(.93+ns(p*24.)*.14);
 vec3 gr=diffuseColor.rgb*(.42+n*.95)*(.72+f*.6);gr=mix(gr,gr*vec3(1.35,1.12,.62),smoothstep(.5,.72,fb(p*.21+40.))*.6)*vec3(.8,.78,.74);gr=mix(gr,ar*vec3(.62,.52,.38),smoothstep(.56,.74,fb(p*.55+11.))*.55);
 diffuseColor.rgb=mix(ar,gr,g);
 if(t>.02){vec2 s1=seixo(p*1.05+fb(p*.4));float falha=smoothstep(.36,.56,ns(p*.33+9.));vec3 pd=mix(vec3(.36,.30,.25),vec3(.62,.54,.44),s1.y)*(.75+f*.5);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.62,pd,smoothstep(.02,.16,s1.x)),t*falha);}
 /* areia molhada: mais escura e lisa, com o limite que a onda deixou */
 float mare=-1.02+sin(uVt*.55)*.13+(ns(p*.25+uVt*.05)-.5)*.35;float mo=1.-smoothstep(mare+.12,mare+.55+n*.3,vPp.y);diffuseColor.rgb*=mix(1.,.52,mo);
 diffuseColor.rgb*=.9+.2*n;
 {vec2 ao=aoV(p);float lo=max(1.-uAlto,smoothstep(26.,40.,distance(vPp,cameraPosition)-6.));diffuseColor.rgb*=mix(vec3(1.),vec3(.34,.33,.36),ao.r)*mix(vec3(1.),vec3(.5,.52,.6),ao.g*lo);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.16,mo*.85);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+RELEVO.replace('clamp(length(fwidth(vPp))*.8,.012,.2)','clamp(length(fwidth(vPp))*.8,.02,.35)').replace('vec3 pn=normalize(nw-gr','gr*=1.-mo*.8;vec3 pn=normalize(nw-gr'))};return m}
/* sombra de contato e das copas, pintada uma vez para a ilha toda: serve a perto, a longe e ao modo leve */
uV.uAo={value:null};uV.uAoV={value:new T.Vector4(0,0,1,1)};uV.uCp={value:new T.Vector2};uV.uMp={value:null};uV.uMv={value:new T.Vector4(0,0,1,1)};uV.uAlto={value:1};
const AOF='uniform sampler2D uAo;uniform vec4 uAoV;uniform float uAlto;vec2 aoV(vec2 w){return texture2D(uAo,(w-uAoV.xy)/uAoV.zw).rg;}\n';
/* tapete de relva que acompanha o jogador: denso perto, nada longe */
function tapete(n,lado,geo){rng=semente(77);const g=new T.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(geo.index);const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([rng()*lado,rng()*lado,rng()*6.283,R(.7,1.35)],i*4);g.setAttribute('gi',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;rng=Math.random;
 const m=new T.MeshStandardMaterial({vertexColors:true,side:2,roughness:.85,envMapIntensity:.3});m.customProgramCacheKey=()=>'tapete';m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uVt:uV.uT,uAo:uV.uAo,uAoV:uV.uAoV,uAlto:uV.uAlto,uCp:uV.uCp,uMp:uV.uMp,uMv:uV.uMv});
  s.vertexShader='attribute vec4 gi;attribute float bal;uniform float uVt;uniform vec2 uCp;uniform sampler2D uMp;uniform vec4 uMv;varying vec3 vTi;\n'+AOF+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;{const float T=${lado.toFixed(1)};vec2 q=mod(gi.xy-uCp,T)-T*.5+uCp;vec4 m=texture2D(uMp,(q-uMv.xy)/uMv.z);float d=distance(q,uCp);float h=fract(gi.x*7.13+gi.y*3.7);float e=gi.w*smoothstep(h*.55+.18,h*.55+.42,m.g)*(1.-smoothstep(T*.3,T*.49,d));float c=cos(gi.z),s=sin(gi.z);transformed=vec3(position.x*c-position.z*s,position.y,position.x*s+position.z*c)*e;
  float g=sin(uVt*.9+q.x*.06+q.y*.05)*.5+.5;transformed.xz+=vec2(sin(uVt*1.7+q.x*.35+q.y*.2),cos(uVt*1.4+q.y*.4))*bal*.13*(.4+g)*e;transformed+=vec3(q.x,e<.05?-50.:m.r-.05,q.y);
  vec2 ao=aoV(q);float to=sin(q.x*.31+sin(q.y*.23)*2.)*.5+.5;vTi=mix(vec3(.86,1.,.78),vec3(1.22,1.02,.62),to*.7+h*.3)*(.8+h*.35)*(1.-ao.r*.6)*(1.-ao.g*mix(.5,.0,uAlto));}`);
  s.fragmentShader='varying vec3 vTi;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=vTi;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);').replace('#include <opaque_fragment>',`
 #if NUM_DIR_LIGHTS > 0
 {vec3 Ls=directionalLights[0].direction;float tl=pow(max(dot(normalize(-vViewPosition),Ls),0.),2.5)*.9+.1;outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*directionalLights[0].color*tl*.6;}
 #endif
 #include <opaque_fragment>`)};
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.userData.tapete=n;return o}
/* o que fica entre a lente e o piloto (ou o chefe) se desfaz em pontos */
uV.uTela={value:new T.Vector2(1,1)};uV.uVe={value:new T.Vector4(0,0,0,0)};uV.uVe2={value:new T.Vector4(0,0,0,0)};
const DIS=`{float dz=1./gl_FragCoord.w;vec2 sp=gl_FragCoord.xy/uTela.y;float k=1.-smoothstep(3.2,5.6,dz);
 if(uVe.w>0.)k=max(k,(1.-smoothstep(uVe.w,uVe.w*1.9,length((sp-uVe.xy)*vec2(1.,.72))))*step(dz,uVe.z-1.2));
 if(uVe2.w>0.)k=max(k,(1.-smoothstep(uVe2.w,uVe2.w*1.6,length(sp-uVe2.xy)))*step(dz,uVe2.z-4.));
 if(k>.01){float d=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(d<k*1.02)discard;}}`;
function desfaz(m){if(m.userData.desfaz)return;m.userData.desfaz=1;const f=m.onBeforeCompile,c=m.customProgramCacheKey.call(m);m.customProgramCacheKey=()=>'des'+c;m.onBeforeCompile=(s,r)=>{f.call(m,s,r);Object.assign(s.uniforms,{uTela:uV.uTela,uVe:uV.uVe,uVe2:uV.uVe2});s.fragmentShader='uniform vec2 uTela;uniform vec4 uVe,uVe2;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+DIS)};m.needsUpdate=true}
return{desfaz,tapete,uV,texturas,folhagem,profund,flamboyant,coqueiro,capim,florzinha,pedraGeo,mineral,solo,get tufo(){return tufo},get flor(){return flor},get palma(){return palma}}})();
