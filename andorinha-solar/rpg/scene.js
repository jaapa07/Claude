/* Original procedural environment. Y up, metres, deterministic. */
(function(root){
const T=root.THREE;
function create(){
 const scene=new T.Group(); scene.name='Recife — assentamento';
 let seed=921; function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const mat=(c,r=.8,m=0,e=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e});
 const M={sand:mat(0x82735a),rock:mat(0x394e58),edge:mat(0x617783),metal:mat(0x354956,.4,.65),white:mat(0xb8c6c4,.5,.3),glass:mat(0x163b50,.16,.55),gold:mat(0xc68b4a,.4,.55),light:mat(0x8ce6e5,.35,.1,0x25878c),warm:mat(0xffce80,.5,0,0xb45c19),plant:mat(0x367f75),leaf:mat(0x67a98c),purple:mat(0x82668e),dark:mat(0x182a35)};
 const box=new T.BoxGeometry(1,1,1), ball=new T.IcosahedronGeometry(1,2), cyl=new T.CylinderGeometry(1,1,1,20), cone=new T.CylinderGeometry(.65,1,1,12), ring=new T.TorusGeometry(1,.06,8,32);
 function mesh(parent,geo,material,x,y,z,sx=1,sy=1,sz=1){let o=new T.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function group(parent,x,y,z,name){let g=new T.Group();g.position.set(x,y,z);g.name=name;parent.add(g);return g}
 const ground=mesh(scene,box,M.sand,0,-.5,0,100,1,100); ground.castShadow=false;
 // Landing platform and inset markings
 let pad=group(scene,0,0,0,'landing-pad');mesh(pad,cyl,M.dark,0,.07,0,7,.18,7);mesh(pad,cyl,M.metal,0,.19,0,6.6,.15,6.6);
 let rr=mesh(pad,ring,M.gold,0,.3,0,6,6,6);rr.rotation.x=Math.PI/2;
 for(let i=0;i<16;i++){let a=i*Math.PI/8;mesh(pad,box,M.light,Math.cos(a)*6.45,.31,Math.sin(a)*6.45,.32,.08,.32)}
 for(let i=-2;i<=2;i++){mesh(pad,box,M.white,i*1.5,.28,0,.12,.025,2)}
 // Habitat modules, windows, doors, structural ribs
 function habitat(x,z){let g=group(scene,x,0,z,'habitat');mesh(g,cyl,M.metal,0,.2,0,3.2,.4,3.2);mesh(g,ball,M.white,0,1.3,0,2.7,1.9,2.7);mesh(g,cyl,M.gold,0,1,0,2.72,.16,2.72);mesh(g,box,M.dark,0,.95,2.45,1.15,1.9,.3);mesh(g,box,M.light,0,1.9,2.65,1.1,.1,.12);for(let s of [-1,1]){mesh(g,box,M.glass,s*1.5,1.6,2.1,.8,.55,.3);mesh(g,cyl,M.metal,s*2.4,.6,1,.17,1.2,.17)}mesh(g,cyl,M.metal,0,3.1,0,.55,.4,.55);return g}
 habitat(-13,-10);habitat(12,-13);habitat(18,-5);
 // Walkway from pad to settlement
 for(let i=0;i<9;i++){mesh(scene,box,M.edge,0,.04,-7-i*1.25,2.5,.12,1.12);for(let s of [-1,1])mesh(scene,box,M.warm,s*1.4,.16,-7-i*1.25,.12,.18,.2)}
 // NPC: stylized articulated placeholder, not rigged
 function npc(x,z){let g=group(scene,x,0,z,'npc-placeholder');mesh(g,ball,M.white,0,1.55,0,.24,.27,.24);mesh(g,ball,M.glass,0,1.6,.15,.2,.14,.14);mesh(g,box,M.metal,0,1.03,0,.45,.65,.3);mesh(g,box,M.gold,0,1.1,.16,.3,.15,.05);for(let s of [-1,1]){mesh(g,box,M.dark,s*.13,.39,0,.18,.75,.2);mesh(g,box,M.white,s*.32,1,0,.16,.6,.2)}return g}npc(3,-12);
 // Geological silhouettes and flora, clear playable central corridor
 for(let i=0;i<65;i++){let a=rand()*Math.PI*2,r=22+rand()*22,x=Math.cos(a)*r,z=Math.sin(a)*r;mesh(scene,ball,M.rock,x,.2,z,1+rand()*3,1+rand()*4,1+rand()*3)}
 for(let i=0;i<35;i++){let a=rand()*Math.PI*2,r=10+rand()*13,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<3&&z<0)continue;let g=group(scene,x,0,z,'flora');mesh(g,cyl,M.plant,0,.35,0,.12,.7,.12);for(let j=0;j<4;j++){let b=j*Math.PI/2;mesh(g,ball,j%2?M.leaf:M.purple,Math.cos(b)*.32,.7,Math.sin(b)*.32,.25,.55,.25)}}
 return {group:scene,anchors:{landing:new T.Vector3(0,.3,0),npc:new T.Vector3(3,0,-12),exit:new T.Vector3(0,0,-18)},materials:M};
}
root.AndorinhaRPG={create};
})(window);
