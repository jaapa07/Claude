// Estado global do jogo (referências vivas) e progresso salvo.
export const G={t:0,dt:0,slow:1,slowT:0,mode:'title',scene:null,cam:null,camR:null,pl:null,foes:[],horse:null,fx:null,ui:null,au:null,q:null,inp:null,sky:null,shake:0,cut:null,touch:false};
export const FRESH=()=>({v:1,hp:20,hpMax:20,stMax:100,atk:1,coins:0,pot:2,potMax:5,lit:[],chests:[],feathers:[],fUsed:0,camps:[],seen:{},pos:null,hour:7.6,boss:false,step:0,talk:{},horse:null,time:0,kills:0});
export let S=FRESH();
const KEY='valdouro-1',KC='valdouro-cfg';
export const CFG={q:'auto',mus:.7,sfx:.9,sens:1,inv:false,shake:true};
try{Object.assign(CFG,JSON.parse(localStorage.getItem(KC)||'{}'))}catch{}
export const saveCfg=()=>{try{localStorage.setItem(KC,JSON.stringify(CFG))}catch{}};
export const hasSave=()=>{try{return !!localStorage.getItem(KEY)}catch{return false}};
export function load(){try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.v===1)S=Object.assign(FRESH(),j)}catch{}return S}
export function save(){if(!G.pl||G.mode==='title'||S.noSave)return;const p=G.pl;if(p.safe)S.pos=[p.safe.x,p.safe.z,p.yaw];S.hour=G.sky.hour;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
export function wipe(){S=FRESH();try{localStorage.removeItem(KEY)}catch{}return S}
