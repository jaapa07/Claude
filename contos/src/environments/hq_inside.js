import * as THREE from 'three';
import { rng, TAU } from '../timeline/util.js';
import { std, add, sbox } from './neon_city.js';
import { makeMaskProp } from '../characters/masks.js';

// Interior do quartel da Guarda: corredor (z local -34..-6) que termina na Sala dos Selos (cilindro, centro em z 8).
// Fica num ponto isolado do mundo; tudo é fechado, então não precisa de cidade em volta.
export const HQIN = new THREE.Vector3(0, 0, 1200);
export const ROOM = new THREE.Vector3(0, 0, 8);           // centro da sala (local)

function sealTex() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), r = rng(9);
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512); g.strokeStyle = '#ffc860'; g.fillStyle = '#ffc860'; g.lineCap = 'round';
  for (const [rad, w] of [[490, 10], [440, 4], [300, 8], [270, 3], [120, 6]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, rad, 0, TAU); g.stroke(); }
  g.lineWidth = 5; for (let k = 0; k < 6; k++) { const a = k * TAU / 6, b = a + TAU / 3; g.beginPath(); g.moveTo(Math.cos(a) * 440, Math.sin(a) * 440); g.lineTo(Math.cos(b) * 440, Math.sin(b) * 440); g.stroke(); }
  g.font = 'bold 34px serif'; g.textAlign = 'center';
  for (let k = 0; k < 36; k++) { g.save(); g.rotate(k * TAU / 36); const s = String.fromCharCode(0x2600 + Math.floor(r() * 80)); g.fillText(s, 0, -462); g.restore(); }
  for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * TAU / 12); g.beginPath(); g.arc(0, -285, 12, 0, TAU); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function screenTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#04121c'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#3ac8ff'; g.lineWidth = 4; g.strokeRect(6, 6, 500, 244);
  g.fillStyle = '#7ad8ff'; g.font = 'bold 30px sans-serif'; g.fillText('PROJETO TRANSFERÊNCIA', 24, 56); g.font = '24px sans-serif'; g.fillStyle = '#ff7a5a'; g.fillText('SUJEITO: SORA  ·  MÁSCARA: TIGRE BRANCO', 24, 100);
  g.fillStyle = '#7ad8ff'; g.fillText('ORIGEM DAS RACHADURAS: CAP. GŌDA', 24, 140); g.fillText('STATUS: FUSÃO CONCLUÍDA', 24, 180); g.fillStyle = '#ff3a24'; g.fillText('■ ARMA ATIVA', 24, 222);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class HQInside {
  constructor() {
    const g = (this.group = new THREE.Group()); g.position.copy(HQIN); const r = rng(55);
    const wall = std(0x1a1e26, { roughness: 0.5, metalness: 0.5 }), floor = std(0x101218, { roughness: 0.25, metalness: 0.6 }), strip = new THREE.MeshBasicMaterial({ color: 0x5ac8ff, toneMapped: false });
    this.alarmMats = [];
    // corredor
    sbox(g, floor, 3.4, 0.1, 30, 0, -0.05, -20); sbox(g, wall, 3.4, 0.2, 30, 0, 3.6, -20);
    sbox(g, wall, 0.2, 3.6, 30, -1.8, 1.8, -20); sbox(g, strip, 0.05, 0.06, 30, -1.68, 0.25, -20, false);
    sbox(g, wall, 0.2, 3.6, 12.9, 1.8, 1.8, -28.55); sbox(g, wall, 0.2, 3.6, 14.9, 1.8, 1.8, -12.45); sbox(g, wall, 0.2, 1.0, 2.2, 1.8, 3.1, -21);
    sbox(g, strip, 0.05, 0.06, 12.9, 1.68, 0.25, -28.55, false); sbox(g, strip, 0.05, 0.06, 14.9, 1.68, 0.25, -12.45, false);
    for (let z = -33; z < -6; z += 3) { const l = sbox(g, new THREE.MeshBasicMaterial({ color: 0xd8ecff, toneMapped: false }), 1.2, 0.05, 0.25, 0, 3.48, z, false); this.alarmMats.push(l.material); }
    // nicho para se esconder
    sbox(g, wall, 1.4, 3.6, 0.2, 2.4, 1.8, -22.2); sbox(g, wall, 1.4, 3.6, 0.2, 2.4, 1.8, -19.8); sbox(g, wall, 0.2, 3.6, 2.6, 3.1, 1.8, -21);
    sbox(g, floor, 1.6, 0.1, 2.6, 2.5, -0.05, -21); sbox(g, wall, 1.6, 0.2, 2.6, 2.5, 3.6, -21);
    // portas da sala (deslizam)
    const doorM = std(0x2a3040, { metalness: 0.7, roughness: 0.35 });
    this.doors = [-1, 1].map((s) => { const d = sbox(g, doorM, 1.7, 3.5, 0.3, s * 0.85, 1.75, -5.2); d.userData.s = s; return d; });
    // sala dos selos
    const R = 12, H = 10, room = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 48, 1, true), std(0x141820, { roughness: 0.55, metalness: 0.5, side: THREE.BackSide })); room.position.set(0, H / 2, ROOM.z); g.add(room);
    add(g, new THREE.CircleGeometry(R, 48).rotateX(-Math.PI / 2), floor, 0, 0, ROOM.z, false);
    add(g, new THREE.CircleGeometry(R, 48).rotateX(Math.PI / 2), wall, 0, H, ROOM.z, false);
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; const s = sbox(g, strip, 0.06, H, 0.06, Math.sin(a) * (R - 0.05), H / 2, ROOM.z + Math.cos(a) * (R - 0.05), false); }
    this.seal = add(g, new THREE.CircleGeometry(8, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sealTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.5 }), 0, 0.02, ROOM.z, false);
    sbox(g, std(0x2a2e38, { metalness: 0.6, roughness: 0.3 }), 1.4, 1.0, 1.4, 0, 0.5, ROOM.z);                        // pedestal
    this.screen = add(g, new THREE.PlaneGeometry(4, 2), new THREE.MeshBasicMaterial({ map: screenTex(), toneMapped: false, transparent: true }), 0, 4.6, ROOM.z + 6, false); this.screen.rotation.y = Math.PI;
    // parede de máscaras dos capturados
    this.wallMasks = [];
    for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU, row = k % 2; if (Math.abs(Math.cos(a) + 1) < 0.25) continue;        // deixa livre a entrada
      const m = makeMaskProp({ kind: ['civ', 'civ', 'fox', 'oni', 'hollow', 'guard'][Math.floor(r() * 6)], seed: 100 + k, crack: 0.3 + r() * 0.7 }); m.set(); m.glow(0.15);
      m.group.position.set(Math.sin(a) * (R - 0.4), 2.6 + row * 2.2, ROOM.z + Math.cos(a) * (R - 0.4)); m.group.rotation.y = a + Math.PI; m.group.scale.setScalar(1.3); g.add(m.group); this.wallMasks.push(m); }
    // holograma: máscara dourada → máscara de tigre
    this.holoG = makeMaskProp({ kind: 'goda', seed: 11 }); this.holoT = makeMaskProp({ kind: 'tiger', seed: 9, crack: 0 });
    for (const [m, x] of [[this.holoG, -1.4], [this.holoT, 1.4]]) { m.group.position.set(x, 2.6, ROOM.z); m.group.rotation.y = Math.PI; m.group.scale.setScalar(2.4); g.add(m.group); }
    this.beam = add(g, new THREE.CylinderGeometry(0.05, 0.05, 2.8, 8).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3a1a, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending }), 0, 2.85, ROOM.z, false);
    this.holoLight = new THREE.PointLight(0x5ac8ff, 0, 14, 1.4); this.holoLight.position.set(0, 3, ROOM.z); g.add(this.holoLight);
    this.alarm = new THREE.PointLight(0xff2a1a, 0, 30, 1.2); this.alarm.position.set(0, 8, ROOM.z); g.add(this.alarm);
    this.key = new THREE.PointLight(0x9ab8ff, 24, 30, 1.2); this.key.position.set(0, 8.5, ROOM.z - 4); g.add(this.key);
    this.corr = [-30, -20, -10].map((z) => { const L = new THREE.PointLight(0xd8ecff, 5, 10, 1.6); L.position.set(0, 3.2, z); g.add(L); return L; });
  }
  /** holo 0..1 (registro aceso), transfer 0..1 (rachaduras passando), alarm 0..1, doors 0 aberta → 1 fechada, seal 0..1 */
  update(t, { holo = 0, transfer = 0, alarm = 0, doors = 0, seal = 0.3 } = {}) {
    const on = alarm > 0 && Math.floor(t * 3) % 2 === 0;
    this.alarm.intensity = alarm * (on ? 60 : 12); this.key.intensity = 24 * (1 - alarm * 0.6);
    for (const m of this.alarmMats) m.color.setHex(alarm > 0 ? (on ? 0xff2a1a : 0x401010) : 0xd8ecff);
    for (const L of this.corr) { L.color.setHex(alarm > 0 ? 0xff3a2a : 0xd8ecff); L.intensity = alarm > 0 ? (on ? 8 : 1) : 5; }
    this.doors.forEach((d) => { d.position.x = d.userData.s * (0.85 + 1.6 * (1 - doors)); });
    this.seal.material.opacity = seal; this.seal.rotation.y = t * 0.05;
    for (const m of [this.holoG, this.holoT]) { m.group.visible = holo > 0.01; m.glow(holo * 1.4); }
    this.holoT.set({ crack: transfer }); this.holoG.group.position.y = 2.6 + Math.sin(t * 1.2) * 0.05; this.holoT.group.position.y = 2.6 + Math.sin(t * 1.2 + 1) * 0.05;
    this.beam.visible = transfer > 0.01 && transfer < 0.99; this.beam.material.opacity = 0.6 + 0.4 * Math.sin(t * 20);
    this.holoLight.intensity = holo * 14; this.screen.visible = holo > 0.5;
  }
}
