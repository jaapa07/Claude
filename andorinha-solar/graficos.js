'use strict';
/* Motor gráfico: céu, água e terreno por shader, sombras, partículas e brilho (bloom). */
const NOISE=`
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;
const SKYF=`
uniform vec3 uA,uB,uSun,uDir;uniform float uSpace,uCloud,uT,uDeep,uAbre;
vec3 skyBase(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(uB,uA,smoothstep(0.,.6,pow(h,.8)));if(uAbre>.5){/* céu aberto de fim de tarde: laranja no horizonte, depois creme, azul claro e azul fundo */float q=max(dot(normalize(d.xz+1e-5),normalize(uDir.xz)),0.);c=mix(mix(vec3(.82,.70,.62),uB*vec3(1.08,.92,.74),q*q),vec3(.42,.66,.86),smoothstep(.0,.2,h+(1.-q)*.05));c=mix(c,uA,smoothstep(.12,.62,h));}if(uDeep>.5){float a=d.x/(d.y+.45);c+=vec3(.1,.42,.42)*pow(max(sin(a*13.+uT*.25)*.5+.5,0.)*(sin(a*29.-uT*.4)*.25+.75),3.)*smoothstep(-.05,.45,d.y)*.8;}float s=max(dot(d,uDir),0.);
 c+=uSun*(pow(s,9.)*.085+pow(s,90.)*.16)*(1.-uDeep*.6);return c;}`;
function Graficos(canvas){
/* resposta de filme (curva AgX): luz forte desbota para o branco como numa câmera, sem estourar a cor */
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 c){
 const mat3 A=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956),B=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);
 const mat3 I=mat3(.856627153,.137318973,.111898213,.095121241,.761241991,.076799419,.048251606,.101439036,.811302368),O=mat3(1.127100582,-.141329763,-.141329763,-.110606643,1.157823702,-.110606643,-.016493939,-.016493939,1.251936407);
 c=I*(A*(c*toneMappingExposure));c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 q=c*c,r=q*q;c=15.5*r*q-40.14*r*c+31.96*r-6.868*q*c+.4298*q+.1191*c-.00232;
 c=pow(max(c,0.),vec3(1.42));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.36);c=pow(max(O*c,0.),vec3(2.2));return clamp(B*c,0.,1.);}`);

 const ren=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 ren.toneMapping=T.CustomToneMapping;ren.toneMappingExposure=1.62;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.1,1800);scene.fog=new T.Fog('#fff',90,290);
 const hemi=new T.HemisphereLight('#fff','#456',.55),sunL=new T.DirectionalLight('#fff',3);sunL.castShadow=true;sunL.shadow.mapSize.set(1024,1024);sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.05;
 Object.assign(sunL.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:140});
 const fill=new T.DirectionalLight('#bfe4ff',.7);fill.position.set(10,14,30);scene.add(hemi,sunL,sunL.target,fill);
 const U={uA:{value:new T.Color},uB:{value:new T.Color},uSun:{value:new T.Color},uDir:{value:new T.Vector3(-.2,.2,-1).normalize()},uSpace:{value:0},uCloud:{value:1},uT:{value:0},uDeep:{value:0},uAbre:{value:0},uYaw:{value:0},uRid:{value:0},uShift:{value:new T.Vector2},g1:{value:new T.Color},g2:{value:new T.Color},uFog:{value:new T.Color},uQual};
 /* céu */
 const skyM=new T.ShaderMaterial({side:1,depthWrite:false,depthTest:false,fog:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+SKYF+`uniform float uYaw,uRid,uQual;uniform vec2 uShift;uniform vec3 g1,uFog;varying vec3 d;
 float rid(float a,float k){float n=fb(vec2(a*k,k));if(uRid>1.5)n=n*.35+.75*abs(fract(a*k*1.7+ns(vec2(a*k*.6,2.)))-.5)*(.5+ns(vec2(floor(a*k*1.7),k)));return n;}
 void main(){vec3 v=normalize(d);float c=cos(uYaw),s=sin(uYaw);v=vec3(v.x*c-v.z*s,v.y,v.x*s+v.z*c);vec3 k=skyBase(v);float sd=dot(v,uDir);
  if(uSpace>.5){/* sem emenda ao virar a nave */vec2 q=v.xy*vec2(3.4,4.6)+v.z*vec2(2.1,-2.7);float n=fb(q*1.3+4.),m=fb(q*2.6-n*2.);k+=mix(vec3(.5,.12,.45),vec3(.08,.35,.55),m)*pow(n,3.)*1.6;vec2 g=q*42.;float st=hs(floor(g));float r=length(fract(g)-.5);k+=step(.975,st)*smoothstep(.35,.0,r)*(1.+sin(uT*2.+st*900.)*.5)*2.;}
  else if(uCloud>0.&&v.y>.015){vec2 p=v.xz/(v.y+.12)*1.25+uT*.012;float n=fb(p+fb(p*1.7)*.7);float a=smoothstep(.47+uAbre*.045,.8-uAbre*.08,n)*smoothstep(.015,.16,v.y)*uCloud;float lit=smoothstep(.0,.35,fb(p+uDir.xz*.22)-n+.2);vec3 cl=mix(mix(mix(uA,uB,.55)*.72,vec3(.50,.52,.62),uAbre),uSun*mix(1.12,1.3,uAbre),lit*.75+pow(max(sd,0.),6.)*.25);k=mix(k,cl,a*.85);}
  k+=uSun*(smoothstep(.9985,.99895,sd)*1.7)*(1.-uDeep);
  /* serras ao longe, em duas camadas com paralaxe */
  if(uRid>.5&&v.y<.3){float az=atan(v.x,-v.z),em=smoothstep(2.5,3.1416,abs(az))*.5;for(int i=0;i<2;i++){if(i==1&&uQual<.5)break;float fi=float(i),sx=uShift.x*(1.+fi*1.6)+fi*4.,rr=rid(az+sx,3.+fi*2.);if(em>0.)rr=mix(rr,rid(az-sign(az)*6.2832+sx,3.+fi*2.),em);float h=(.035+.17*rr)*(1.-fi*.38);float m=smoothstep(h,h-.004,v.y);vec3 rc=mix(uFog,mix(g1,uA,.35),.2+fi*.2);rc=mix(uFog,rc,smoothstep(-.01,h,v.y));k=mix(k,rc+uSun*pow(max(sd,0.),10.)*.12,m);}}gl_FragColor=vec4(k,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
 const sky=new T.Mesh(new T.SphereGeometry(900,32,20),skyM);sky.renderOrder=-9;sky.frustumCulled=false;scene.add(sky);
 /* chão e água */
 const V={...U,uP:{value:new T.Vector2},uFR:{value:new T.Vector2},uL:{value:new T.Color},uAmp:{value:1},uWall:{value:0},uWater:{value:0},uLava:{value:0},uRail:{value:1},uSnow:{value:0},uNuv:{value:0},uFundo:{value:null},uTr:uTex.rocha,uOn,uIlha:{value:new T.Vector4(0,0,1,0)},uShip:{value:new T.Vector3}};
 const HF=NOISE+`uniform vec2 uP;uniform float uAmp,uWall,uWater,uRail,uT;
 uniform float uNuv;uniform sampler2D uFundo;uniform vec4 uIlha;/* x0, z0, lado, ligado */
 float fundo(vec2 w){vec2 q=(w-uIlha.xy)/uIlha.z;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return -9.;return texture2D(uFundo,q).r;}
 float hg(vec2 w){if(uNuv>.5){vec2 q=w*.016+uT*.006;float b=1.-abs(fb(q)*2.-1.),c=1.-abs(fb(q*2.7+4.)*2.-1.);return (b*b*1.9+c*c*.8)*uAmp-13.;}
 float e=uRail>.5?smoothstep(14.,58.,abs(w.x)):.6;float n;
  if(uWater>.5)n=sin(w.x*.11+w.y*.09+uT*1.1)*.6+sin(w.y*.19-w.x*.07-uT*1.3)*.45+(ns(w*.12+uT*.35)-.5)*1.4;
  else n=(fb(w*.035)-.45)*3.6+(ns(w*.16)-.5)*.5;
  return n*uAmp*(.22+e)*(uIlha.w>.5?smoothstep(-1.,-7.,fundo(w)):1.)+(uWater>.5?0.:e*uWall)-1.2+(uIlha.w>.5?sin(uT*.55)*.13+.05:0.);}`;
 const gM=new T.ShaderMaterial({side:2,uniforms:V,vertexShader:HF+`uniform float uYaw;varying vec2 w;varying vec3 vp;void main(){float c=cos(uYaw),s=sin(uYaw);vec3 p=position;w=vec2(p.x*c-p.z*s,p.x*s+p.z*c)+uP;p.y=hg(w);vp=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:HF+SKYF.replace('uCloud,uT,uDeep','uCloud,uDeep')+`uniform float uYaw,uLava,uSnow,uQual,uOn;uniform sampler2D uTr;
  float hR(vec2 p){return texture2D(uTr,p*.052).a*.62+texture2D(uTr,p.yx*.23+.31).a*.38;}
  uniform vec3 g1,g2,uFog,uL,uShip;uniform vec2 uFR;varying vec2 w;varying vec3 vp;
  void main(){float dist=length(vp-cameraPosition),near=exp(-dist*.012);float c=cos(uYaw),s=sin(uYaw);vec3 vd=normalize(vp-cameraPosition);vd=vec3(vd.x*c-vd.z*s,vd.y,vd.x*s+vd.z*c);
   float e=.35+dist*.012,h=hg(w),hx=hg(w+vec2(e,0)),hz=hg(w+vec2(0,e));vec3 n=normalize(vec3(h-hx,e,h-hz));vec3 col;
   if(uWater>.5&&uLava<.5){vec2 q=w*.55;float t=uT*.9;vec2 r=vec2(fb(q+vec2(t,t*.4))-fb(q+vec2(t+.35,t*.4)),fb(q*1.1-vec2(t*.5,t))-fb(q*1.1-vec2(t*.5,t-.35)));n=normalize(n+vec3(r.x,0.,r.y)*(.35+near*1.5)*(uIlha.w>.5?.42:.5));
    float lg=0.;{/* ao longe as ondas viram média: sem manchas, com faixas largas de vento */lg=smoothstep(16.,uIlha.w>.5?110.:190.,dist);vec3 nl=normalize(vec3((fb(w*vec2(.05,.16)+t*.12)-.5)*.16,1.,(fb(w*vec2(.045,.13)-t*.1+9.)-.5)*.2));n=normalize(mix(n,nl,lg*.93));}
    float fr=.03+.97*pow(1.-max(dot(n,-vd),0.),5.);fr*=mix(1.,.5+.3*fb(w*vec2(.012,.045)+uT*.02),lg);vec3 rf=reflect(vd,n);rf.y=abs(rf.y);/* fundo visto por refração: bancos de areia e recife mudam com o ângulo */
    vec2 bp=w+vd.xz/max(-vd.y,.12)*2.6+n.xz*2.;float bk=0.,bt=.5,ca=0.;if(uQual>.5){bk=smoothstep(.42,.72,fb(bp*.055));bt=fb(bp*.42);ca=pow(1.-abs(ns(bp*.5+uT*.4)-ns(bp*.5-uT*.33+5.)),10.);}
    vec3 deep=mix(g1*.4,g2,clamp(h*.24+.3,0.,1.)*.55);deep=mix(deep,g2*(.75+bt*.55)+ca*.22*uL,bk*.75*near+bk*.2);col=deep*(.55+.6*max(dot(n,uDir),0.))*(.6+.4*uL);col=mix(col,skyBase(rf),clamp(fr,0.,.8));
    float sp=max(dot(rf,uDir),0.);col+=uSun*(pow(sp,420.)*4.5+pow(sp,50.)*.26);float foam=smoothstep(.55,.74,fb(w*.16+uT*.05))*smoothstep(.45,.62,fb(w*1.5+uT*.16)*.7+ns(w*5.+uT*.3)*.3)*smoothstep(.3,1.2,h+1.2);col=mix(col,vec3(.92)*(.5+.5*uL),foam*.55*near);
    if(uIlha.w>.5){/* praia: o fundo de areia aparece e some com a profundidade */
     vec2 rf2=vd.xz/max(-vd.y,.22)*.45*min(1.,near*1.4)+n.xz*.5;float fd=fundo(w+rf2),pr=max(h-fd,0.),raso=max(h-fundo(w),0.);float cs=pow(1.-abs(ns(w*.62+uT*.45)-ns(w*.62-uT*.38+5.)),9.)*smoothstep(0.,1.2,pr);
     vec3 ar=vec3(.80,.62,.40)*(.62+fb((w+rf2)*.7)*.6)*uL*(.62+cs*.7);vec3 tr=exp(-pr*vec3(.62,.17,.15));vec3 lag=mix(vec3(.02,.36,.36),vec3(.01,.15,.23),smoothstep(3.,9.,pr))*uL*.62;vec3 sob=ar*tr+lag*(1.-tr.r);
     if(lg>0.){/* reta de sol na água */float az=max(dot(normalize(vd.xz),normalize(uDir.xz)),0.);float ci=ns(w*vec2(.9,1.5)+vec2(uT*1.3,-uT*.9))*ns(w*vec2(1.7,.8)-vec2(uT,uT*.7));col+=uSun*(pow(az,90.)*(.22+smoothstep(.42,.62,ci)*.85*exp(-dist*.004)))*lg;}
     float pt=smoothstep(13.,5.,pr);vec3 rc=skyBase(rf);sob=mix(sob,mix(rc,vec3(.30,.55,.58)*uL,.35),clamp(fr,0.,.5));sob+=uSun*(pow(sp,420.)*4.+pow(sp,50.)*.2);col=mix(col,sob,pt);
     /* espuma: renda na beira e linhas que chegam com a onda */
     float rd=fb(w*1.15+vec2(uT*.07,-uT*.05)),rd2=ns(w*3.1+uT*.12);float b0=smoothstep(.34,.02,raso-rd*.22)*smoothstep(.34,.62,rd*.75+rd2*.35);float fz=fract(raso*.62+uT*.095+fb(w*.05)*.55);float li=smoothstep(.0,.05,fz)*smoothstep(.2,.05,fz)*smoothstep(3.1,.7,raso)*smoothstep(.36,.62,rd*.8+rd2*.3);
     col=mix(col,vec3(1.,.96,.9)*(.5+.5*uL),clamp(b0*.9+li*.75,0.,.92)*exp(-dist*.004));}}
   else if(uNuv>.5){float t=clamp((h+13.)/(uAmp*2.3),0.,1.),wr=fb(w*.11+uT*.03)*.6+fb(w*.34)*.4;float l=clamp(dot(n,normalize(uDir+vec3(0.,.5,0.)))*.5+.5+(wr-.45)*.7,0.,1.);col=mix(mix(g1,uA,.45)*.55,g2*uL,smoothstep(.3,.95,l*.5+t*.55));col+=uSun*pow(max(dot(vd,uDir),0.),5.)*(1.-t)*.3;}
   else{float d=fb(w*.5),d2=fb(w*2.3);float q=.12;vec3 dn=vec3(fb((w+vec2(q,0))*2.3)-d2,0.,fb((w+vec2(0,q))*2.3)-d2);n=normalize(n-dn*near*2.6);col=mix(g1,g2,clamp((h+1.2)/(uAmp*2.+.1)*.45+d*.75,0.,1.));col*=.72+d2*.55;
    if(uOn>.5){/* rocha e areia de foto: cor, relevo fino e fendas */vec3 tA=texture2D(uTr,w*.052).rgb*2.,tB=texture2D(uTr,w.yx*.23+.31).rgb*2.;float k=uSnow>.5?.45:.85;col*=mix(vec3(1.),tA*mix(vec3(1.),tB,near),k);float h0=hR(w),q2=.09+dist*.004;vec3 dr=vec3(hR(w+vec2(q2,0))-h0,0.,hR(w+vec2(0,q2))-h0)/q2;n=normalize(n-dr*.42*k*exp(-dist*.02));col*=mix(1.,.62+h0*.76,k*near);}float hh=h+1.2;float st=fb(vec2(hh*.9+fb(w*.06)*2.4,3.));float sl=smoothstep(.93,.62,n.y);col=mix(col,mix(g1*.62,g2*1.08,st),sl*(uSnow>.5?.45:.8));col=mix(col,mix(col,uB,.4)*1.05,smoothstep(.5,.75,fb(w*.028+7.))*.45);col*=.8+.28*smoothstep(.3,.6,fb(w*.09+2.));
    float l=max(dot(n,normalize(uDir+vec3(0.,.55,0.))),0.);col=col*(l*uL*1.25+mix(uB,uA,.5)*.38);
    if(uSnow>.5){col+=pow(max(dot(reflect(vd,n),uDir),0.),24.)*uSun*.25;col+=step(.985,hs(floor(w*9.)))*near*.5*uSun;}
    if(uLava>.5){float v=abs(fb(w*.16+uT*.03)-.47);float k=smoothstep(.075,.0,v)+smoothstep(.55,.72,fb(w*.05+9.))*.8;col=mix(col*.8,vec3(2.3,.42,.05)*(.5+d*.9),clamp(k,0.,1.));}
    if(uDeep>.5){float a=ns(w*.4+uT*.5),b=ns(w*.4-uT*.4+7.);col+=pow(1.-abs(a-b),9.)*vec3(.12,.5,.5)*near;}}
   float sh=length((vp.xz-uShip.xz)*vec2(.42,.8));col*=1.-(1.-smoothstep(.35,1.25,sh))*.5*clamp(1.2-uShip.y*.055,.25,1.);
   col=mix(col,uFog,smoothstep(uFR.x,uFR.y,dist));gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const gg=new T.PlaneGeometry(1,1,150,190).rotateX(-PI/2);{const p=gg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)*2,z=p.getZ(i)+.5;p.setX(i,Math.sign(x)*(Math.abs(x)*60+x*x*340));p.setZ(i,40-(z*150+z*z*470))}}
 const ga=new T.PlaneGeometry(1100,1100,220,220).rotateX(-PI/2);
 const ground=new T.Mesh(gg,gM);ground.frustumCulled=false;scene.add(ground);
 /* brilhos e fumaça */
 const N=900,pos=new Float32Array(N*3),col=new Float32Array(N*3),siz=new Float32Array(N),pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));pg.setAttribute('color',new T.BufferAttribute(col,3));pg.setAttribute('size',new T.BufferAttribute(siz,1));
 const uS={value:600},pts=new T.Points(pg,new T.ShaderMaterial({uniforms:{uS},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute vec3 color;attribute float size;uniform float uS;varying vec3 c;void main(){vec4 m=modelViewMatrix*vec4(position,1.);c=color*smoothstep(5.,13.,-m.z);gl_PointSize=min(size*uS/max(-m.z,1.),260.);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,r);gl_FragColor=vec4(c*(a*a*1.1+smoothstep(.3,0.,r)*.9),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);
 const pp=[...Array(N)].map(()=>({l:0,m:1,s:1,g:0,x:0,y:0,z:0,a:0,b:0,c:0,r:1,G:1,B:1}));let pi=0;const cc=new T.Color;
 const spark=(p,vx,vy,vz,life,size,color,g=0,hdr=1)=>{const q=pp[pi];pi=(pi+1)%N;cc.set(color);Object.assign(q,{x:p.x,y:p.y,z:p.z,a:vx,b:vy,c:vz,l:life,m:life,s:size,g,r:cc.r*hdr,G:cc.g*hdr,B:cc.b*hdr})};
 function burst(p,n,cols,pow=14,s=1){for(let i=0;i<n;i++){const a=R(0,PI*2),y=R(-1,1),k=Math.sqrt(1-y*y),v=R(.25,1)*pow;spark(p,Math.cos(a)*k*v,y*v,Math.sin(a)*k*v,R(.3,.85),R(.5,1.4)*s,pick(cols),-9,1.8)}}
 function parts(dt,dz,th){smokes(dt,dz,th);const c=Math.cos(th),s=Math.sin(th);for(let i=0;i<N;i++){const q=pp[i];if(q.l>0){q.l-=dt;q.b+=q.g*dt;q.x+=q.a*dt;q.y+=q.b*dt;q.z+=q.c*dt+dz;if(th){const x=q.x*c+q.z*s;q.z=-q.x*s+q.z*c;q.x=x}const k=Math.max(0,q.l/q.m);pos[i*3]=q.x;pos[i*3+1]=q.y;pos[i*3+2]=q.z;col[i*3]=q.r*k;col[i*3+1]=q.G*k;col[i*3+2]=q.B*k*k;siz[i]=q.s*(1.4-k*.6)}else siz[i]=0}for(const k in pg.attributes)pg.attributes[k].needsUpdate=true}
 const SN=220,sp=new Float32Array(SN*3),sc=new Float32Array(SN*4),ss=new Float32Array(SN),sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('tint',new T.BufferAttribute(sc,4));sg.setAttribute('size',new T.BufferAttribute(ss,1));
 const smk=new T.Points(sg,new T.ShaderMaterial({uniforms:{uS},transparent:true,depthWrite:false,vertexShader:'attribute vec4 tint;attribute float size;uniform float uS;varying vec4 c;varying float r;void main(){vec4 m=modelViewMatrix*vec4(position,1.);c=tint;c.a*=smoothstep(4.,12.,-m.z);r=float(gl_VertexID)*1.7;gl_PointSize=min(size*uS/max(-m.z,1.),300.);gl_Position=projectionMatrix*m;}',fragmentShader:NOISE+'varying vec4 c;varying float r;void main(){vec2 p=gl_PointCoord-.5;float n=fb(p*5.+r);float a=smoothstep(.5,.08,length(p)+(n-.45)*.35)*c.a;if(a<.01)discard;gl_FragColor=vec4(c.rgb*(.7+n*.7-p.y*.5),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));smk.frustumCulled=false;smk.renderOrder=4;scene.add(smk);
 const sq=[...Array(SN)].map(()=>({l:0,m:1}));let si=0;const puff=(p,vx,vy,vz,life,size,color,al)=>{cc.set(color);Object.assign(sq[si],{x:p.x,y:p.y,z:p.z,a:vx,b:vy,c:vz,l:life,m:life,s:size,r:cc.r,g:cc.g,h:cc.b,o:al});si=(si+1)%SN};
 function smokes(dt,dz,th){const c=Math.cos(th),s=Math.sin(th);for(let i=0;i<SN;i++){const q=sq[i];if(q.l<=0){ss[i]=0;continue}q.l-=dt;const f=1-dt*1.5;q.a*=f;q.b*=f;q.x+=q.a*dt;q.y+=q.b*dt;q.z+=q.c*dt+dz;if(th){const x=q.x*c+q.z*s;q.z=-q.x*s+q.z*c;q.x=x}const k=Math.max(0,q.l/q.m);sp.set([q.x,q.y,q.z],i*3);sc.set([q.r,q.g,q.h,q.o*Math.min(1,k*1.6)],i*4);ss[i]=q.s*(1.9-k)}for(const k in sg.attributes)sg.attributes[k].needsUpdate=true}
 /* ar: neve, bolhas, brasas, chuva, poeira */
 const AN=420,ag=new T.BufferGeometry(),ap=new Float32Array(AN*3);for(let i=0;i<AN;i++){ap[i*3]=R(-40,40);ap[i*3+1]=R(-4,34);ap[i*3+2]=R(-90,10)}ag.setAttribute('position',new T.BufferAttribute(ap,3));
 const dot=document.createElement('canvas');dot.width=dot.height=32;{const x=dot.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,32,32)}
 const am=new T.PointsMaterial({map:new T.CanvasTexture(dot),size:.3,transparent:true,depthWrite:false,opacity:.7}),air=new T.Points(ag,am);air.frustumCulled=false;scene.add(air);
 const AIR={mist:['#fff',.16,0,.35],bubble:['#bffff6',.3,3,.6],dust:['#ffe9c0',.24,.5,.5],snow:['#fff',.38,-6,.95],star:['#dfe6ff',.18,0,.8],ember:['#ffa04a',.34,5,1],rain:['#d5fff8',.22,-46,.55]};let ay=0;
 function airTick(dt,dz,vx,cy){mistTick(dz);for(let i=0;i<AN;i++){let x=ap[i*3]-vx*dt*.25+(ay&&Math.abs(ay)<9?Math.sin(U.uT.value*2+i)*dt*2:0),y=ap[i*3+1]+ay*dt,z=ap[i*3+2]+dz;if(z>10)z-=100;if(y<cy-22)y+=44;if(y>cy+22)y-=44;if(x>40)x-=80;if(x<-40)x+=80;ap[i*3]=x;ap[i*3+1]=y;ap[i*3+2]=z}ag.attributes.position.needsUpdate=true}
 /* bancos de névoa entre os planos */
 const mt=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');for(let i=0;i<46;i++){const a=R(50,206),b=R(48,88),r=R(18,46),g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,128)}return new T.CanvasTexture(c)})();
 const mm=new T.SpriteMaterial({map:mt,transparent:true,depthWrite:false,opacity:.5,fog:false}),ms=[...Array(16)].map((_,i)=>{const s=new T.Sprite(mm);s.position.set(R(-120,120),R(1,9),-i*16-50);s.scale.set(R(80,140),R(12,26),1);scene.add(s);return s});
 function mist(Z){const on=!Z.space&&Z.kind!=='arena';ms.forEach(s=>s.visible=on);mm.color.set(Z.fog[0]);mm.opacity=Z.air==='bubble'?.35:Z.id==='forja'?.4:.6}
 function mistTick(dz){for(const s of ms){s.position.z+=dz*.9;if(s.position.z>-34){s.position.z-=256;s.position.x=R(-120,120)}}}
 /* pós-processamento */
 let high=true,nit=1,rt,ba,bb,sa,sb,ra,oa,ob;const sv=new T.Vector3;const tri=new T.Mesh(new T.PlaneGeometry(2,2)),fs=new T.Scene(),oc=new T.OrthographicCamera(-1,1,1,-1,0,1);tri.frustumCulled=false;fs.add(tri);
 const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(f,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
 const mB=mk('uniform sampler2D t;varying vec2 u;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(8.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.02,1.9,l),1.);}',{t:{value:null}}),
 mG=mk('uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.384).rgb+texture2D(t,u-d*1.384).rgb)*.316;c+=(texture2D(t,u+d*3.23).rgb+texture2D(t,u-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T.Vector2}}),
 mR=mk('uniform sampler2D t;uniform vec2 s;varying vec2 u;void main(){vec2 d=(s-u)/22.,p=u;vec3 c=vec3(0.);float w=1.;for(int i=0;i<22;i++){p+=d;c+=min(texture2D(t,p).rgb,vec3(1.6))*w;w*=.94;}gl_FragColor=vec4(c/12.*exp(-length((s-u)*vec2(1.5,1.))*1.7),1.);}',{t:{value:null},s:{value:new T.Vector2}}),
 /* oclusão de ambiente: escurece frestas, cantos e o encontro dos objetos com o chão */
 mO=mk(`uniform sampler2D z;uniform vec2 nf,th,px;uniform float raio;varying vec2 u;
 vec3 P(vec2 q){float d=texture2D(z,q).r;float e=nf.x*nf.y/(nf.y-d*(nf.y-nf.x));return vec3((q*2.-1.)*th*e,-e);}
 void main(){vec3 p=P(u);float e=-p.z;if(e>170.){gl_FragColor=vec4(1.,e,0.,1.);return;}
  vec3 r=P(u+vec2(px.x,0))-p,l=p-P(u-vec2(px.x,0)),t=P(u+vec2(0,px.y))-p,b=p-P(u-vec2(0,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
  float R0=raio*(1.+e*.012),a=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),s=0.;vec2 k=min(R0/(e*th*2.),vec2(.16));
  for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;vec3 v=P(u+vec2(cos(a),sin(a))*k*f)-p;a+=2.39996;float d2=dot(v,v);s+=max(0.,dot(v,n)-.012*e-.02)/(d2+.06)*smoothstep(R0*R0*1.6,0.,d2);}
  gl_FragColor=vec4(mix(clamp(1.-s*R0*.21,0.,1.),1.,smoothstep(70.,170.,e)),e,0.,1.);}`,{z:{value:null},nf:{value:new T.Vector2},th:{value:new T.Vector2},px:{value:new T.Vector2},raio:{value:1.7}}),
 mOb=mk('uniform sampler2D t;uniform vec2 px;varying vec2 u;void main(){vec2 c=texture2D(t,u).rg;float s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 q=texture2D(t,u+(vec2(x,y)+.5)*px).rg;float k=1./(1.+abs(q.y-c.y)*6./(1.+c.y*.04));s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}',{t:{value:null},px:{value:new T.Vector2}}),
 mC=new T.ShaderMaterial({vertexShader:VS,depthTest:false,depthWrite:false,uniforms:{t:{value:null},a:{value:null},b:{value:null},r:{value:null},o:{value:null},k:{value:0},g:{value:0},px:{value:new T.Vector2}},fragmentShader:'uniform sampler2D t,a,b,r,o;uniform float k,g;uniform vec2 px;varying vec2 u;void main(){vec3 c0=texture2D(t,u).rgb,c1=texture2D(t,u+vec2(px.x,0.)).rgb,c2=texture2D(t,u-vec2(px.x,0.)).rgb,c3=texture2D(t,u+vec2(0.,px.y)).rgb,c4=texture2D(t,u-vec2(0.,px.y)).rgb;/* nitidez sem halo */vec3 mi=min(c0,min(min(c1,c2),min(c3,c4))),ma=max(c0,max(max(c1,c2),max(c3,c4))),c=clamp(c0+(c0*4.-c1-c2-c3-c4)*.2,mi,ma);float ao=texture2D(o,u).r;ao=mix(ao,1.,smoothstep(.9,2.2,max(c.r,max(c.g,c.b))));c*=mix(vec3(ao*ao*.55+ao*.45),vec3(1.),vec3(.12,.05,0.));c+=texture2D(a,u).rgb*.36+texture2D(b,u).rgb*.36+texture2D(r,u).rgb*k;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.04);c=mix(c*vec3(.95,1.,1.07),c*vec3(1.05,1.,.95),smoothstep(.1,.8,l));vec2 q=u-.5;c*=1.-dot(q,q)*.55;c*=1.+(fract(sin(dot(gl_FragCoord.xy+g,vec2(12.9898,78.233)))*43758.5453)-.5)*.035;gl_FragColor=vec4(max(c,0.),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const pass=(m,to)=>{tri.material=m;ren.setRenderTarget(to);ren.render(fs,oc)};
 const blur=(src,x,y)=>{for(let i=0;i<2;i++){mG.uniforms.t.value=(i?x:src).texture;mG.uniforms.d.value.set((1+i)/x.width,0);pass(mG,y);mG.uniforms.t.value=y.texture;mG.uniforms.d.value.set(0,(1+i)/x.height);pass(mG,x)}};
 const tela=new T.Vector2(1,1);
 function size(){const w=innerWidth,h=innerHeight;if(!w||!h)return;ren.setPixelRatio(high?Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?2:1.5)*nit:Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:1.25)*(nit<.5?.75:1));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const b=ren.getDrawingBufferSize(new T.Vector2);uS.value=b.y*.8;tela.copy(b);
  [rt,ba,bb,sa,sb,ra,oa,ob].forEach(r=>{r&&r.depthTexture&&r.depthTexture.dispose();r&&r.dispose()});rt=null;if(high){const o={type:T.HalfFloatType},q=k=>new T.WebGLRenderTarget(Math.max(2,b.x/k|0),Math.max(2,b.y/k|0),{...o,depthBuffer:false});rt=new T.WebGLRenderTarget(b.x,b.y,{...o,samples:4});rt.depthTexture=new T.DepthTexture(b.x,b.y,T.UnsignedIntType);oa=q(2);ob=q(2);ba=q(4);bb=q(4);sa=q(16);sb=q(16);ra=q(4)}}
 function render(){if(!rt){ren.setRenderTarget(null);ren.render(scene,cam);return}ren.setRenderTarget(rt);ren.render(scene,cam);const sh=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;mB.uniforms.t.value=rt.texture;pass(mB,ba);blur(ba,ba,bb);mB.uniforms.t.value=ba.texture;mG.uniforms.t.value=ba.texture;mG.uniforms.d.value.set(0,0);pass(mG,sa);blur(sa,sa,sb);mO.uniforms.z.value=rt.depthTexture;mO.uniforms.nf.value.set(cam.near,cam.far);{const h=Math.tan(cam.fov*PI/360);mO.uniforms.th.value.set(h*cam.aspect,h)}mO.uniforms.px.value.set(1/oa.width,1/oa.height);mOb.uniforms.px.value.copy(mO.uniforms.px.value);pass(mO,oa);mOb.uniforms.t.value=oa.texture;pass(mOb,ob);mC.uniforms.o.value=ob.texture;mC.uniforms.px.value.set(1/rt.width,1/rt.height);mC.uniforms.g.value=(U.uT.value*60%97|0);const yw=U.uYaw.value,ud=U.uDir.value;sv.set(ud.x*Math.cos(yw)+ud.z*Math.sin(yw),ud.y,-ud.x*Math.sin(yw)+ud.z*Math.cos(yw)).multiplyScalar(500).add(cam.position).project(cam);const vis=sv.z<1&&Math.abs(sv.x)<1.6&&Math.abs(sv.y)<1.6&&!U.uDeep.value;if(vis){mR.uniforms.t.value=ba.texture;mR.uniforms.s.value.set(sv.x*.5+.5,sv.y*.5+.5);pass(mR,ra);mC.uniforms.r.value=ra.texture}mC.uniforms.k.value=vis?.13:0;Object.assign(mC.uniforms.t,{value:rt.texture});mC.uniforms.a.value=ba.texture;mC.uniforms.b.value=sa.texture;pass(mC,null);ren.shadowMap.autoUpdate=sh}
 /* troca de mundo */
 const pm=new T.PMREMGenerator(ren),es=new T.Scene(),em=new T.Mesh(sky.geometry,skyM);es.add(em);let env;
 function world(Z){const deep=Z.air==='bubble'?1:0,arena=Z.kind==='arena';U.uA.value.set(Z.sky[0]);U.uB.value.set(Z.sky[1]);U.uSun.value.set(Z.sun);U.uSpace.value=Z.space?1:0;U.uCloud.value=deep?0:Z.id==='tempestade'?1.15:.95;U.uDeep.value=deep;U.uDir.value.set(deep?-.1:-.2,deep?.8:Z.id==='recife'?.17:.27,-1).normalize();
  U.uRid.value=Z.space?0:Z.decor==='crystal'||Z.decor==='ice'?2:1;V.g1.value.set(Z.gnd[0]);V.g2.value.set(Z.gnd[1]);V.uFog.value.set(Z.fog[0]);V.uFR.value.set(Z.fog[1],Z.fog[2]);V.uL.value.set(Z.light);V.uAmp.value=Z.amp;V.uWall.value=Z.wall||0;V.uLava.value=Z.id==='forja'?1:0;V.uWater.value=Z.wave&&Z.id!=='forja'?1:0;V.uRail.value=arena?0:1;V.uSnow.value=Z.id==='gelo'?1:0;V.uNuv.value=Z.id==='feira'?1:0;mist(Z);
  ground.visible=!Z.space;ground.geometry=arena?ga:gg;scene.fog.color.set(Z.fog[0]);scene.fog.near=Z.fog[1];scene.fog.far=Z.fog[2];sunL.color.set(Z.light);sunL.intensity=deep?1.6:3.1;hemi.color.set(Z.sky[1]);hemi.groundColor.set(Z.space?'#223':Z.gnd[1]);
  const A=AIR[Z.air];am.color.set(A[0]);am.size=A[1];ay=A[2];am.opacity=A[3];U.uYaw.value=0;const o=env;env=pm.fromScene(es,0,.1,1000);scene.environment=env.texture;o?.dispose()}
 return{tela,puff,ren,scene,cam,sunL,U,V,sky,spark,burst,parts,airTick,size,render,world,get high(){return high},get nit(){return nit},set nit(v){nit=v;size()},set high(v){high=v;uQual.value=v?1:0;ren.shadowMap.enabled=v;sunL.castShadow=v;scene.traverse(o=>{if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true});size()}}}
