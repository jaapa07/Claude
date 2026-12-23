import { gerar } from './gera.js';
onmessage = () => {
  const d = gerar(p => postMessage({ p }));
  postMessage({ d }, [d.alt.buffer, d.nor.buffer, d.cor.buffer, d.veg.buffer, d.ped.buffer]);
};
