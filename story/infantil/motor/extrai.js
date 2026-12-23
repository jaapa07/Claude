// extrai.js SERIE.js -> json com as falas (o voz.py lê daqui; as cenas em si ficam no arquivo da série)
const vm=require('vm'),fs=require('fs');const c=vm.createContext({});vm.runInContext(fs.readFileSync(process.argv[2],'utf8'),c);
console.log(JSON.stringify({...c.SERIE,eps:c.SERIE.eps.map(e=>({sub:e.sub,cenas:e.cenas.map(s=>({f:s.f,fx:s.fx||[],mus:s.mus??1,tr:s.tr||0}))}))}));
