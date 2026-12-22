import {THREE,stage,mesh,mat,V,renderStage,initGL,grp,halo} from './core.js';import * as CH from './chars.js';
import * as M1 from './creatures.js';import * as M2 from './sets.js';import * as CO from './core.js';import * as M3 from './creatures2.js';import * as M4 from './sets2.js';const M={...CO,...M1,...M2,...M3,...M4};
window.T3=THREE;window.CH=CH;window.stage=stage;window.mesh=mesh;window.mat=mat;window.halo=halo;Object.assign(window,M);
const gl=initGL();window.rend=(S,t=0)=>{renderStage(S,t);return gl.domElement.toDataURL('image/jpeg',.92)};
