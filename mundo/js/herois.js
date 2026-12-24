// Os outros heróis: mesmo esqueleto e movimentos do Téo, cada um com a sua arma. A malha e as texturas só baixam quando alguém chama.
import * as THREE from 'three';
import { Cavaleiro, METAL, tex } from './cavaleiro.js';
import { veste } from './mat.js';
import { clamp, lerp, amortece } from './ruido.js';
import { Arco } from './marcas.js';

// longa: arma de cabo comprido, levada em pé; canhota: arma na mão esquerda; costas: onde a arma fica guardada (posição e giro no tronco)
export const HEROIS = {
  aurora: { id: 'aurora', eixo: [0, 1, 0], fio: [1, 0, 0], nome: 'Aurora', arma: 'lança', longa: 1, costas: [-.2, .17, -.21, .1, 0, 1.2], metal: 1, cabelo: .8 },
  lis: { id: 'lis', eixo: [0, 1, 0], fio: [0, 0, 1], nome: 'Lis', arma: 'arco', canhota: 1, costas0: [.1, .3, -.24, 0, Math.PI / 2, 0], metal: .6 },
  celeste: { id: 'celeste', eixo: [-.12, .99, 0], fio: [1, 0, 0], nome: 'Celeste', arma: 'cajado', longa: 1, costas: [-.18, .2, -.27, .05, 0, 1.05], metal: .8, cabelo: 1, acende: 1 },
  caio: { id: 'caio', eixo: [0, -1, 0], fio: [0, 0, 1], nome: 'Caio', arma: 'espada', metal: 1 },
};

const p0 = new THREE.Vector3(), m0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), eu = new THREE.Euler();
export class Heroi extends Cavaleiro {
  constructor(id, D, T) { // T: texturas já baixadas { cor, relevo, metal }
    const o = HEROIS[id], tinta = { value: new THREE.Color(0, 0, 0) }, tintaK = { value: 0 };
    super(veste(new THREE.MeshLambertMaterial({ map: T.cor, normalMap: T.relevo, normalScale: new THREE.Vector2(.9, .9), side: THREE.DoubleSide }), {
      borda: .32, uni: { uMetal: { value: T.metal }, uTinta: tinta, uTintaK: tintaK, uJeito: { value: new THREE.Vector2(o.metal, o.acende || 0) } }, defs: 'attribute float aPano; varying float vPano;', posV: '#include <begin_vertex>\n vPano=aPano;',
      defsF: 'uniform sampler2D uMetal; uniform vec3 uTinta; uniform float uTintaK; uniform vec2 uJeito; varying float vPano;',
      frag: 'float me_=texture2D(uMetal,vMapUv).r*uJeito.x; { vec3 k_=diffuseColor.rgb; diffuseColor.rgb=mix(k_,uTinta*dot(k_,vec3(.35,.45,.2))*4.,vPano*uTintaK); } float ac_=uJeito.y*smoothstep(.25,.6,diffuseColor.b-diffuseColor.r)*smoothstep(.3,.6,diffuseColor.b);',
      brilho: METAL + 'outgoingLight+=diffuseColor.rgb*ac_*(.35+1.5*uNoite);',
    }), D, o);
    this.id = id; this.tinta = tinta; this.tintaK = tintaK; this.kl = 0; this.km = 0; this.prumo = 0; this.vh = [0, 0]; this.ah = [0, 0];
    if (o.canhota) this.arco = new Arco(this, this.escudo, D.ossos.indexOf('escudo'));
  }
  // depois da pose comum: o que é de cada um
  ajeita(dt, e, mao) {
    const o = this.o, [oE, oD] = this.om.map(b => b.rotation), [cE, cD] = this.co.map(b => b.rotation), v = e.vel || 0, para = mao && e.modo === 'chao';
    if (o.longa) { // parada, segura a arma em pé ao lado do corpo
      this.kl = amortece(this.kl, para && v < .3 && !e.fala && !e.acena ? 1 : 0, 9, dt); const k = this.kl; oD.x = lerp(oD.x, -.32, k); oD.z = lerp(oD.z, -.34, k); cD.x = lerp(cD.x, -1.22, k);
      this.prumo = amortece(this.prumo, e.modo === 'ar' ? .55 : 1, 8, dt); this.tomba = .06 + clamp(v / 8) * .3 + Math.sin(this.fase + .55) * .07 * clamp(v / 3);
    }
    if (o.canhota) { // os braços trocam de papel
      this.km = amortece(this.km, mao && e.modo === 'chao' && !e.fala ? 1 : 0, 12, dt); const k = this.km, x = oE.x, z = oE.z, c = cE.x; oE.x = lerp(oE.x, oD.x, k); oE.z = lerp(oE.z, -oD.z, k); oD.x = lerp(oD.x, x, k); oD.z = lerp(oD.z, -z, k); cE.x = lerp(cE.x, cD.x, k); cD.x = lerp(cD.x, c, k);
    }
    // aba da frente: vai com a coxa que estiver mais à frente
    const [a, b] = this.qu.map(p => p.rotation.x); this.aba.rotation.x = Math.min(0, a, b) * .92 - .02;
    if (o.cabelo) { // cabelo comprido: duas molas, puxadas pelo vento, pela queda e pela inclinação da cabeça
      const t = e.t, vy = clamp((e.vy || 0) / 12, -1, 1), inc = this.bacia.rotation.x + this.tronco.rotation.x + this.cabeca.rotation.x, al = (clamp(v / 9) * .5 + Math.max(0, -vy) * .7 - Math.max(0, vy) * .1 + (e.vento || 0) * .08) * o.cabelo - clamp(inc, -.5, .9) * .55;
      for (let i = 0; i < 2; i++) { const q = al * [.55, .5][i] + Math.sin(t * (3.6 + v * .5) - i * 1.4) * (.025 + clamp(v / 9) * .07) * (i + .6); this.vh[i] += ((q - this.ah[i]) * 60 - this.vh[i] * 9) * dt; this.ah[i] = clamp(this.ah[i] + this.vh[i] * dt, -.35, .9); this.cabelo[i].rotation.x = this.ah[i]; this.cabelo[i].rotation.z = Math.sin(t * 1.9 - i) * .03 - clamp((e.curva || 0) * .06, -.2, .2); }
    }
  }
  // a corda do arco vai com os dedos da mão direita
  poeArmas(k) { super.poeArmas(k); if (!this.arco) return; const A = this.esta; if (A?.arco) { this.om[1].updateMatrix(); this.co[1].updateMatrix(); this.escudo.updateMatrix(); p0.copy(this.mao[1]).applyMatrix4(this.co[1].matrix).applyMatrix4(this.om[1].matrix).applyMatrix4(m0.copy(this.escudo.matrix).invert()); this.arco.puxa(p0, A.flecha); } else this.arco.puxa(null, false, this.dtA || .016); }
  anima(dt, e) { this.esta = e.pose; this.dtA = Math.min(dt, .02); super.anima(dt, e); }
  // endireita a arma comprida em relação ao chão, qualquer que seja a posição do braço
  naVertical(q) { q0.copy(this.bacia.quaternion).multiply(this.tronco.quaternion).invert().multiply(q1.setFromEuler(eu.set(this.tomba || 0, 0, -.05))); q.slerp(q0, this.prumo); }
}

const feitos = {}, baixa = (id, n) => new Promise((ok, no) => { tex(`herois/${id}-${n}`, n === 'cor', ok, no); });
// malha e texturas juntas: ninguém aparece antes de estar pronto. Se a internet falhar, a próxima chamada tenta de novo
const traz = id => feitos[id] ||= Promise.all([import(`./herois/${id}.js`), ...['cor', 'relevo', 'metal'].map(n => baixa(id, n))]).then(([m, cor, relevo, metal]) => [m.default, { cor, relevo, metal }]).catch(e => { delete feitos[id]; throw e; });
export const chamaHeroi = async id => { const [D, T] = await traz(id); return new Heroi(id, D, T); };
