const fs=require('fs'),path=require('path'),vm=require('vm')
const folder=process.argv[2]||path.join(__dirname,'../echo')
const code=['art','sound','assets','campaign','alvorada','guardians','missions','trio','progress','stars','realms','battle','view','depth','awaken','moves','coach'].map(n=>fs.readFileSync(path.join(folder,n+'.js'),'utf8')).join('\n')
const sb={console,document:{createElement:()=>({}),getElementById:()=>({getContext:()=>({}),style:{}})},Image:class{}}
vm.runInNewContext(code+`
let total=0,req=0,byRealm=[0,0,0,0,0,0,0,0]
for(let n=0;n<384;n++){state=blank();state.stage=n;generate(n)
 for(let o of rooms){if(o.idle)continue;begin(o);let k=mobs.length;if(mode===4)k+=3+4+5;if(o.required){total+=k;byRealm[realm]+=k}}}
let xp=total*10+8*150
console.log('enemies in required trials:',total,'per realm',byRealm.join(','))
console.log('campaign XP (required only):',xp,'per hero if split evenly:',Math.round(xp/3),'→ level',Math.floor(Math.sqrt(xp/3/52))+1)
`,sb)
