// Ep. 7 props: Juninho's corn on the cob (festa junina). The paper lantern comes from ep. 6.
import { sheet } from '/engine/core/paper.js';
import { ell } from '/engine/core/kit.js';
export { lantern } from '/episodes/ep06-a-maquina-de-desejos/props.js';
export function corn(U) {   // origin at the grip (stick end); the cob points up the local y axis
  const m = sheet({ U, w: .008, h: .016, ay: -.0065, ppm: 30000, draw: x => {
    x.fillStyle = '#c9a26a'; x.fillRect(-.0004, -.008, .0008, .004);
    x.fillStyle = '#f2c230'; ell(x, 0, .0005, .0019, .0055);
    x.fillStyle = 'rgba(190,130,20,.5)'; for (let r = 0; r < 9; r++) for (let c = -1; c <= 1; c++) ell(x, c * .0009, -.004 + r * .001, .0003, .0003);
    x.fillStyle = '#5f9a3a'; x.beginPath(); x.moveTo(-.0005, -.0045); x.quadraticCurveTo(-.0032, -.001, -.0025, .003); x.quadraticCurveTo(-.0018, -.0015, .0, -.0035); x.fill();
    x.beginPath(); x.moveTo(.0005, -.0045); x.quadraticCurveTo(.0032, -.0005, .0027, .0035); x.quadraticCurveTo(.0016, -.0012, .0, -.0035); x.fill(); } });
  m.position.set(0, 0, 0);
  return m;
}
