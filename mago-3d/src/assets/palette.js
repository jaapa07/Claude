// Paleta central: texturas e materiais compartilhados por todos os assets (reuso = menos memória e menos shaders).
import * as THREE from 'three';
import * as TX from '../core/textures.js';
import {std} from '../core/materials.js';

export function createPalette({cobble=null}={}){
  const tex={
    plaza:TX.stones({cells:10,seed:21,colors:[0xbdb3a2,0xa89f8f,0xc9bfac,0x9c937f,0xb6a88e,0x8f8a80,0xb8a990],grout:0x6a6355,gap:.16,round:.55,jitter:.9}),
    path:TX.stones({cells:9,seed:22,colors:[0xb9ab90,0xa99b80,0xc3b69b,0x9e9480],grout:0x6f6552,gap:.16,round:.5,jitter:.9}),
    wall:TX.bricks({rows:8,cols:4,colors:[0xdcd4c3,0xd0c7b3,0xe6dfd0,0xc8bea9],grout:0xa19987,seed:5}),
    base:TX.bricks({rows:6,cols:3,colors:[0x9f998e,0x8d877c,0xaca598,0x969083],grout:0x5e5950,seed:6,bevel:16,strength:9}),
    roofBlue:TX.roofTiles({color:0x3a5fd0,seed:7}),roofRed:TX.roofTiles({color:0xc8492e,seed:8}),roofPurple:TX.roofTiles({color:0x6c42c0,seed:9}),
    plaster:TX.plaster({color:0xf3e6cb}),
    wood:TX.planks({color:0x9a6a3e,seed:10}),woodDark:TX.planks({color:0x5c3b22,seed:11}),
    grass:TX.grassDetail(),waterN:TX.waterNormal(),stream:TX.streamTex(),
    banner:TX.banner(),shield:TX.shield(),target:TX.target(),circle:TX.magicCircle(),scorch:TX.scorch(),
    awnBlue:TX.awning('#2f58c8','#f4ecd8'),awnRed:TX.awning('#c9352a','#f4ecd8'),valBlue:TX.valance('#2f58c8','#f4ecd8'),valRed:TX.valance('#c9352a','#f4ecd8'),
  };
  // piso de pedras pintado à mão (assets/textures/pisos), quando disponível: ladrilho de 4 m
  if(cobble){const p=TX.fromImage(cobble,{strength:7});for(const t of[p.map,p.normalMap])t.repeat.set(.75,.75);tex.plaza=p;
    const q={map:p.map.clone(),normalMap:p.normalMap.clone()};for(const t of[q.map,q.normalMap]){t.repeat.set(.75,.75);t.offset.set(.37,.21);t.needsUpdate=true}tex.path=q}
  const pbr=(t,o={})=>std(0xffffff,{map:t.map,normalMap:t.normalMap,...o});
  const water=std(0x2a9be8,{roughness:.08,metalness:0,emissive:0x1670d0,emissiveIntensity:.45,normalMap:tex.waterN,normalScale:new THREE.Vector2(.5,.5),transparent:true,opacity:.82,envMapIntensity:.75});
  const mat={
    plaza:pbr(tex.plaza,{roughness:.92}),plazaDark:pbr(tex.plaza,{color:0xa79c8b,roughness:.92}),
    path:pbr(tex.path,{roughness:.92,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    wall:pbr(tex.wall,{roughness:.9}),base:pbr(tex.base,{roughness:.92}),
    plaster:pbr(tex.plaster,{roughness:.95}),
    wood:pbr(tex.wood,{roughness:.8}),beam:pbr(tex.woodDark,{roughness:.8}),
    roofBlue:pbr(tex.roofBlue,{roughness:.55,side:THREE.DoubleSide}),roofRed:pbr(tex.roofRed,{roughness:.6,side:THREE.DoubleSide}),roofPurple:pbr(tex.roofPurple,{roughness:.55,side:THREE.DoubleSide}),
    window:std(0xffd58a,{emissive:0xffa940,emissiveIntensity:.9,roughness:.25}),
    glass:std(0xffe4a8,{emissive:0xffb24a,emissiveIntensity:1.5,roughness:.2}),
    darkGlass:std(0x26304e,{roughness:.15,metalness:.3}),
    iron:std(0x2a2a33,{metalness:.75,roughness:.38}),gold:std(0xe2ad48,{metalness:.95,roughness:.28}),
    stoneLight:std(0xcbc2b0,{roughness:.85}),stone:std(0xb6ae9f,{roughness:.9}),stoneDark:std(0x837c71,{roughness:.9}),
    soil:std(0x5b3d26,{roughness:1}),hay:std(0xd9b25f),burlap:std(0xc9a46a),
    water,lake:water.clone(),
    stream:new THREE.MeshStandardMaterial({map:tex.stream,transparent:true,depthWrite:false,roughness:.1,emissive:0x2a6a99,emissiveIntensity:.25,side:THREE.DoubleSide}),
    banner:std(0xffffff,{map:tex.banner,side:THREE.DoubleSide,alphaTest:.5,roughness:.8}),
    shield:std(0xffffff,{map:tex.shield,alphaTest:.5,roughness:.6,metalness:.1}),
    target:std(0xffffff,{map:tex.target,roughness:.7}),
    awnBlue:std(0xffffff,{map:tex.awnBlue,roughness:.8,side:THREE.DoubleSide}),awnRed:std(0xffffff,{map:tex.awnRed,roughness:.8,side:THREE.DoubleSide}),
    valBlue:std(0xffffff,{map:tex.valBlue,alphaTest:.5,side:THREE.DoubleSide,roughness:.8}),valRed:std(0xffffff,{map:tex.valRed,alphaTest:.5,side:THREE.DoubleSide,roughness:.8}),
    crystalBlue:std(0x9fe8ff,{emissive:0x2aa8ff,emissiveIntensity:1.6,roughness:.1,metalness:.1,transparent:true,opacity:.9}),
    crystalPurple:std(0xdcb2ff,{emissive:0x9a4dff,emissiveIntensity:1.6,roughness:.1,metalness:.1,transparent:true,opacity:.9}),
    foliage:std(0xffffff,{vertexColors:true,roughness:.95}),bark:std(0x6e4729,{roughness:.95}),
    rock:std(0xa19c93,{roughness:.95,flatShading:true}),
    produce:std(0xffffff,{vertexColors:false,roughness:.5}),
  };
  mat.lake.normalMap=tex.waterN.clone();mat.lake.normalMap.wrapS=mat.lake.normalMap.wrapT=THREE.RepeatWrapping;mat.lake.normalMap.repeat.set(6,6);mat.lake.normalMap.needsUpdate=true;
  tex.waterN.repeat.set(2,2);
  for(const [k,m] of Object.entries(mat))if(m&&m.isMaterial&&!m.name)m.name=k;// nomes usados pelas versões Godot/Unity
  return {tex,mat};
}
