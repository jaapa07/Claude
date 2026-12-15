// world.js: Didi Analista. The Sinergia open office (Didi's and Nando's desks, the coordinator's desk six metres away,
// the wall clock, the "AQUI SOMOS UMA FAMÍLIA" sign), the corridor to the bathroom, and the sepia courtroom for the real fact.
// Shared 2D overlays: the video call, the thermometer, the sepia grade, the "FATO REAL" pill, the agenda counter.
import * as S from '../engine/stage.js';
const { THREE, clamp, lerp, ease, box, room, door, practical, wallWithHoles, Stickman, mat } = S;

export function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return { cv, g: cv.getContext('2d'), tx }; }
function fit(g, s, x, y, maxW, size) { let k = size; do { g.font = `700 ${k}px Oswald`; k -= 1; } while (g.measureText(s).width > maxW && k > 6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function label(w, h, draw) { const t = canvasTex(512, Math.round(512 * h / w)); t.g.scale(2, 2); draw(t.g, 256, Math.round(256 * h / w)); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t.tx, roughness: 0.9, emissive: '#ffffff', emissiveMap: t.tx, emissiveIntensity: 0.15 })); }
function lightGroup(group, { hemi = '#eef2f6', ground = '#4a4640', hemiI = 0.75, dir = '#fff6e6', dirI = 0.55, dirPos = [3, 6, 5] } = {}) {
  const h = new THREE.HemisphereLight(hemi, ground, hemiI); group.add(h);
  const d = new THREE.DirectionalLight(dir, dirI); d.position.set(...dirPos); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.camera.left = d.shadow.camera.bottom = -6; d.shadow.camera.right = d.shadow.camera.top = 6; group.add(d); group.add(d.target); return { h, d };
}
export const SEAT = -0.16;                    // seated: hips on a 0.45 m chair

export function buildWorld(stage) {
  const { scene, sets } = stage;
  const W = { sets };
  // ---------- characters ----------
  W.didi = new Stickman({ height: 1.75, glow: 0.1, style: 'toon', shirt: '#8fc3ea', pants: '#2b3a55', hair: 'spiky', hairColor: '#4a2f1e', tie: '#c8372d', badge: '#2f6fd6' });
  W.vald = new Stickman({ height: 1.82, glow: 0.1, style: 'toon', blazer: '#5b6270', shirt: '#f4f1ea', pants: '#3a3f4a', tie: '#2f5fb6', glasses: true, hair: 'bald', hairColor: '#6a5a4a' });
  W.nando = new Stickman({ height: 1.72, glow: 0.1, style: 'toon', shirt: '#f2b33d', collar: '#d18f1c', pants: '#2b2f3a', hair: 'curly', hairColor: '#17110d', skin: '#d9a87a' });
  W.judge = new Stickman({ height: 1.8, glow: 0.12, style: 'toon', shirt: '#1b1b1f', robe: '#1b1b1f', hair: 'wig' });
  const people = [W.didi, W.vald, W.nando, W.judge];
  W.place = (setName, ...on) => { for (const p of people) { if (on.includes(p)) { if (p.mesh.parent !== sets[setName]) sets[setName].add(p.mesh); p.mesh.visible = true; } else p.mesh.visible = false; } };
  W.at = (who, x, y, z, p) => { who.mesh.position.set(x, y, z); who.pose(p); who.mesh.visible = true; };
  W.POSE = {
    desk: { facing: 0, armL: [0.9, -1.2], armR: [-0.9, 1.2] },                                     // seated at the desk, hands on it
    type: k => ({ facing: 0, armL: [0.95 + 0.08 * Math.sin(k * 30), -1.25], armR: [-0.95 - 0.08 * Math.sin(k * 33 + 1), 1.25] }),
    squirm: k => ({ facing: 0, mood: 'pain', sweat: true, look: [0.6 * Math.sin(k * 3), 0], lean: 0.06 * Math.sin(k * 9), armL: [0.4, -2.3], armR: [-0.4, 2.3] }),
    talk: k => ({ facing: 0, talk: Math.sin(k * 14), armL: [0.9, -1.2], armR: [-1.5 - 0.35 * Math.sin(k * 6), 0.7] }),
    laugh: k => ({ facing: 0, mood: 'laugh', lean: -0.08 + 0.04 * Math.sin(k * 18), headTilt: -0.1, armL: [-0.7, -1.5], armR: [0.7, 1.5] }),
    hand: { facing: 0, mood: 'pain', sweat: true, armL: [-0.2, 0.1], armR: [2.45, 0.45] },          // raises a hand
    point: { facing: 0, talk: 0.6, armR: [-1.7, 0.1], armL: [0.9, -1.2] },
    cheer: { facing: 0, mood: 'laugh', armL: [-2.6, -0.2], armR: [2.6, 0.2] },
    sure: { facing: 0, mood: 'angry', lean: 0.1, armL: [0.9, -1.9], armR: [-0.9, 1.9] },                          // leaning in, determined
    calm: { facing: 0, mood: 'smug', armL: [0.9, -1.2], armR: [-0.9, 1.2] },
    legs: k => ({ facing: 1, mood: 'pain', sweat: true, lean: -0.05, legL: [1.45, -1.4], legR: [1.15 + 0.06 * Math.sin(k * 26), -0.35], armL: [0.6, -0.9], armR: [0.4, -0.5] }),
    run: { facing: 1, lean: 0.2, mood: 'pain' },
    knob: { facing: 1, mood: 'pain', sweat: true, lean: 0.1, armL: [1.35, -0.1], armR: [0.3, -2.0], legL: [0.05, 0.0], legR: [-0.05, 0.0] },
    sitLaptop: { facing: 0, talk: 0.7, legL: [-0.32, 0.55], legR: [0.32, -0.55], armL: [0.55, -0.35], armR: [-0.55, 0.35] },
    gavel: k => ({ facing: 1, armL: [0.3, -0.3], armR: [-2.4 + 1.4 * k, -0.3] }),
  };

  // ---------- set: the open office ----------
  const off = new THREE.Group(); sets.office = off; scene.add(off);
  off.add(room({ w: 9, d: 9, h: 2.9, wall: '#f2f4f6', floor: '#2f62d8', ceiling: '#f7f8f9', holes: [{ x: -2.55, y: 0.7, w: 3.3, h: 1.9 }, { x: 2.75, y: 0.7, w: 2.9, h: 1.9 }] }));
  for (const x of [-4.2, -2.55, -0.9, 1.3, 2.75, 4.2]) off.add(box(0.08, 1.9, 0.14, '#3a4250', x, 0.7, -4.5));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ color: '#8fd3ff' })); sky.position.set(0, 6, -40); off.add(sky);
  [[-9, -16, 8], [-4, -20, 14], [1.5, -14, 10], [6, -22, 16], [11, -17, 9], [-14, -24, 12], [16, -26, 13]].forEach(([x, z, fl], i) => { const tw = S.tower({ floors: fl, cols: 5, w: 4, d: 4, floorH: 1.4, color: ['#c9d6e3', '#a9bccf', '#dfe7ee'][i % 3], lit: '#7fb8e8', dark: '#5f8fbf', seed: i + 3, litShare: 0.6 }); tw.position.set(x, -8, z); off.add(tw); });
  // the carpet tiles
  const carp = canvasTex(256, 256); { const g = carp.g; g.fillStyle = '#2f62d8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2957c4'; g.lineWidth = 3; for (let k = 0; k <= 256; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); } }
  carp.tx.wrapS = carp.tx.wrapT = THREE.RepeatWrapping; carp.tx.repeat.set(6, 6);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(8.9, 8.9), new THREE.MeshStandardMaterial({ map: carp.tx, roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; off.add(fl);
  // the sign
  const sign = label(3.0, 0.42, (g, w, h) => { g.fillStyle = '#2f6fd6'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; fit(g, 'AQUI SOMOS UMA FAMÍLIA ♥', w / 2, h / 2 + 1, w - 16, 30); });
  sign.position.set(0.1, 2.35, -4.42); off.add(sign);
  const logo = label(1.1, 0.32, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8372d'; g.font = '700 30px Oswald'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SINERGIA', w / 2, h / 2 + 2); });
  logo.position.set(0.1, 1.9, -4.42); off.add(logo);
  // the wall clock (hands turn by time; set W.clock(h, m))
  const clockG = new THREE.Group(); clockG.position.set(-4.43, 2.15, -1.2); clockG.rotation.y = Math.PI / 2; off.add(clockG);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 24), mat('#f7f5ef', { rough: 0.6 })); face.rotation.x = Math.PI / 2; clockG.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 24), mat('#22252b')); clockG.add(rim);
  for (let k = 0; k < 12; k++) { const tk = box(0.02, 0.05, 0.01, '#22252b', 0, 0, 0); tk.position.set(Math.sin(k * Math.PI / 6) * 0.23, Math.cos(k * Math.PI / 6) * 0.23 - 0.025, 0.025); tk.rotation.z = -k * Math.PI / 6; clockG.add(tk); }
  const hh = new THREE.Group(), mh = new THREE.Group(); hh.add(box(0.025, 0.14, 0.01, '#22252b', 0, 0, 0)); mh.add(box(0.018, 0.21, 0.01, '#c8372d', 0, 0, 0)); hh.position.z = 0.03; mh.position.z = 0.035; clockG.add(hh, mh);
  W.clock = (h, m) => { mh.rotation.z = -m / 60 * Math.PI * 2; hh.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; };
  W.clockPos = [-4.43, 2.15, -1.2];
  // a desk: top, legs, a modesty panel, a chair, a monitor angled to the side (its screen a live canvas)
  W.screens = [];
  const desk = (x, z, { monX = -0.45, plaque = null, cups = 0 } = {}) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); off.add(g);
    g.add(box(1.5, 0.05, 0.75, '#ffffff', 0, 0.72, 0), box(0.05, 0.72, 0.7, '#cfd5db', -0.7, 0, 0), box(0.05, 0.72, 0.7, '#cfd5db', 0.7, 0, 0), box(1.4, 0.45, 0.03, '#cfd5db', 0, 0.27, 0.33));
    g.add(box(0.05, 0.55, 0.8, '#f08a2c', x < 0 ? 0.78 : -0.78, 0.74, 0));   // the orange partition
    const ch = new THREE.Group(); ch.add(box(0.48, 0.07, 0.46, '#2b2f36', 0, 0.42, 0), box(0.46, 0.55, 0.07, '#2b2f36', 0, 0.5, -0.22), box(0.06, 0.42, 0.06, '#555', 0, 0, 0)); ch.position.set(0, 0, -0.55); g.add(ch); g.userData.chair = ch;
    const mon = new THREE.Group(); mon.position.set(monX, 0.77, -0.05); mon.rotation.y = monX < 0 ? -0.8 : 0.8; g.add(mon);
    mon.add(box(0.08, 0.22, 0.08, '#2b2f36', 0, 0, 0), box(0.62, 0.38, 0.04, '#1c1f24', 0, 0.2, 0));
    const scr = canvasTex(320, 192); const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.34), new THREE.MeshBasicMaterial({ map: scr.tx })); sp.position.set(0, 0.39, -0.023); sp.rotation.y = Math.PI; mon.add(sp);
    const cam = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#33ff66' })); cam.position.set(0, 0.405, -0.03); mon.add(cam);
    const glow = new THREE.PointLight('#bcd8ff', 0.25, 1.2, 2); glow.position.set(0, 0.4, -0.35); mon.add(glow);
    W.screens.push({ ...scr, cam, mon });
    g.add(box(0.36, 0.02, 0.13, '#2b2f36', 0.05, 0.745, 0.12));                       // keyboard
    for (let i = 0; i < cups; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 12), mat(['#f4f1ea', '#c8372d', '#2f6fd6'][i % 3])); cup.position.set((monX > 0 ? -0.6 : 0.35) + i * 0.12, 0.8, 0.15 - (i % 2) * 0.1); cup.castShadow = true; g.add(cup); }
    if (plaque) { const p = label(0.42, 0.1, (gg, w, h) => { gg.fillStyle = '#2b2f36'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#e2b13c'; fit(gg, plaque, w / 2, h / 2 + 2, w - 16, 40); }); p.position.set(-0.3, 0.8, 0.36); g.add(p); }
    return g;
  };
  W.deskDidi = desk(-0.9, 0.2, { monX: -0.5 });
  W.deskNando = desk(0.85, 0.2, { monX: 0.5, cups: 0 });
  W.deskVald = desk(2.6, -2.7, { monX: 0.5, plaque: 'COORDENAÇÃO', cups: 3 });
  W.mugDidi = new THREE.Group(); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 12), mat('#f4f1ea')); m.position.y = 0.055; m.castShadow = true; W.mugDidi.add(m); const l = label(0.09, 0.05, (g, w, h) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8372d'; g.font = '700 46px Oswald'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SEG', w / 2, h / 2); }); l.position.set(0, 0.06, 0.051); W.mugDidi.add(l); W.mugDidi.position.set(-0.35, 0.745, 0.2); W.deskDidi.add(W.mugDidi); }
  // a plant, a coffee machine, a printer
  const plant = new THREE.Group(); plant.add(box(0.35, 0.4, 0.35, '#c46a3a', 0, 0, 0)); const lv = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), mat('#3f8a4a')); lv.position.y = 0.75; lv.castShadow = true; plant.add(lv); plant.position.set(-3.6, 0, -3.6); off.add(plant);
  const plant2 = plant.clone(); plant2.position.set(4.0, 0, 0.8); off.add(plant2);
  off.add(box(0.6, 1.2, 0.5, '#3b3f48', 4.0, 0, -3.8), box(0.5, 0.25, 0.4, '#dfe3e8', -3.9, 0.8, 1.8), box(0.7, 0.8, 0.55, '#c9ced4', -3.9, 0, 1.8));
  // ceiling panels (practicals)
  for (const [x, z] of [[-1.5, -1], [1.5, -1], [0, 1.6], [2.6, -2.8]]) { off.add(box(1.2, 0.03, 0.5, '#ffffff', x, 2.86, z, { emissive: '#ffffff', glow: 0.9, cast: false })); }
  const lampA = practical('#fff4e0', 3, 9); lampA.position.set(-0.5, 2.6, 0.6); lampA.userData.bulb.visible = false; off.add(lampA);
  const lampB = practical('#fff4e0', 4, 8); lampB.position.set(2.4, 2.6, -2.2); lampB.userData.bulb.visible = false; lampB.userData.light.castShadow = false; off.add(lampB);
  W.officeL = lightGroup(off, { hemi: '#ffffff', ground: '#6f8fd8', hemiI: 0.85, dir: '#fff3dd', dirI: 0.9, dirPos: [-2, 6, -6] });
  W.office = off;

  // ---------- set: the corridor to the bathroom ----------
  const hall = new THREE.Group(); sets.hall = hall; scene.add(hall);
  hall.add(box(2.4, 0.05, 9, '#8a939c', 0, -0.05, -3), box(2.4, 0.05, 9, '#eef0f2', 0, 2.8, -3), box(0.1, 2.8, 9, '#d8dde2', -1.2, 0, -3));
  const rw = wallWithHoles(9, 2.8, [{ x: 1.5, y: 0, w: 0.9, h: 2.05 }], '#d8dde2'); rw.rotation.y = -Math.PI / 2; rw.position.set(1.2, 0, -3); hall.add(rw);
  hall.add(box(2.4, 2.8, 0.1, '#c9d0d6', 0, 0, -7.5));
  W.bathDoor = door({ w: 0.86, h: 2.02, color: '#f2f2ee', frame: '#9aa2aa' }); W.bathDoor.rotation.y = -Math.PI / 2; W.bathDoor.position.set(1.18, 0.03, -4.5); hall.add(W.bathDoor);
  const wc = label(0.3, 0.3, (g, w, h) => { g.fillStyle = '#2f6fd6'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 110px Oswald'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WC', w / 2, h / 2 + 6); });
  wc.rotation.y = -Math.PI / 2; wc.position.set(1.12, 1.75, -4.5); hall.add(wc);
  W.occT = canvasTex(256, 96); W.occ = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.13), new THREE.MeshBasicMaterial({ map: W.occT.tx })); W.occ.rotation.y = -Math.PI / 2; W.occ.position.set(1.12, 1.35, -4.5); hall.add(W.occ);
  W.setOcc = (busy) => { const g = W.occT.g; g.fillStyle = busy ? '#d93b30' : '#2e9e57'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#fff'; g.font = '700 54px Oswald'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(busy ? 'OCUPADO' : 'LIVRE', 128, 50); W.occT.tx.needsUpdate = true; };
  W.setOcc(true);
  const hallLamp = practical('#fff4e0', 4, 8); hallLamp.position.set(0, 2.6, -2.5); hallLamp.userData.light.castShadow = false; hall.add(hallLamp);
  const hallLamp2 = practical('#fff4e0', 3, 6); hallLamp2.position.set(0, 2.6, -5.5); hall.add(hallLamp2);
  W.hallL = lightGroup(hall, { hemiI: 0.7 });
  W.hall = hall;

  // ---------- set: inside the bathroom (Nando on the call) ----------
  const bath = new THREE.Group(); sets.bath = bath; scene.add(bath);
  const tile = canvasTex(256, 256); { const g = tile.g; g.fillStyle = '#e4ecee'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#bccbcf'; g.lineWidth = 4; for (let k = 0; k <= 256; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); } }
  tile.tx.wrapS = tile.tx.wrapT = THREE.RepeatWrapping; tile.tx.repeat.set(3, 3);
  const tm = new THREE.MeshStandardMaterial({ map: tile.tx, roughness: 0.6 });
  for (const [x, z, ry] of [[0, -1.2, 0], [-1.1, 0, Math.PI / 2], [1.1, 0, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), tm); m.position.set(x, 1.3, z); m.rotation.y = ry; m.receiveShadow = true; bath.add(m); }
  bath.add(box(2.4, 0.05, 2.6, '#9aa7aa', 0, -0.05, 0));
  const toilet = new THREE.Group(); toilet.position.set(0, 0, -0.85); bath.add(toilet);
  toilet.add(box(0.3, 0.25, 0.4, '#f4f6f6', 0, 0, 0.05, { rough: 0.3 }), box(0.46, 0.42, 0.18, '#f4f6f6', 0, 0.43, -0.2, { rough: 0.3 }));
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.2, 16), mat('#f4f6f6', { rough: 0.3 })); bowl.position.set(0, 0.33, 0.12); toilet.add(bowl);
  W.laptop = new THREE.Group(); W.laptop.add(box(0.36, 0.02, 0.25, '#c9ced4', 0, 0, 0)); const lid = box(0.36, 0.24, 0.015, '#c9ced4', 0, 0, 0); lid.position.set(0, 0.01, -0.12); lid.rotation.x = -0.25; W.laptop.add(lid);
  const ls = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.2), new THREE.MeshBasicMaterial({ color: '#8fb8e0' })); ls.position.set(0, 0.125, -0.105); ls.rotation.x = -0.25; ls.rotation.y = 0; W.laptop.add(ls);
  W.laptopLight = new THREE.PointLight('#bfe0ff', 0.5, 1.2, 2); W.laptopLight.position.set(0, 0.3, 0.2); W.laptop.add(W.laptopLight);
  W.laptop.position.set(0, 0.5, -0.42); W.laptop.scale.setScalar(0.8); bath.add(W.laptop);
  const bulb = practical('#fff3dc', 4, 5); bulb.position.set(0, 2.4, 0); bath.add(bulb);
  W.bathL = lightGroup(bath, { hemiI: 0.6 });
  W.bath = bath;

  // ---------- set: the courtroom (sepia, for the real fact) ----------
  const court = new THREE.Group(); sets.court = court; scene.add(court);
  court.add(room({ w: 7, d: 7, h: 3.4, wall: '#b89a74', floor: '#6a4a30', ceiling: '#c8b090' }));
  court.add(box(7, 1.2, 0.05, '#7a5638', 0, 0, -3.42));
  court.add(box(2.6, 1.15, 0.8, '#5b3c26', 0, 0, -2.2), box(2.8, 0.06, 0.9, '#4a301e', 0, 1.15, -2.2));        // the bench
  court.add(box(0.7, 1.9, 0.2, '#4a301e', 0, 0, -3.05), box(1.6, 0.5, 1.0, '#4a301e', 0, 0, -2.85));   // the chair back, the judge's raised platform                                                        // the judge's chair back
  const seal = label(0.9, 0.9, (g, w, h) => { g.fillStyle = '#b89a74'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5b3c26'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 12, 0, 7); g.stroke();
    g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, 50); g.lineTo(w / 2, 200); g.moveTo(60, 90); g.lineTo(196, 90); g.moveTo(60, 90); g.lineTo(40, 150); g.lineTo(80, 150); g.closePath(); g.moveTo(196, 90); g.lineTo(176, 150); g.lineTo(216, 150); g.closePath(); g.moveTo(90, 205); g.lineTo(166, 205); g.stroke(); });
  seal.position.set(0, 2.45, -3.42); court.add(seal);
  W.gavel = new THREE.Group(); { const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 12), mat('#3a2416')); hd.rotation.z = Math.PI / 2; hd.position.set(0, 0.32, 0); W.gavel.add(hd); W.gavel.add(box(0.03, 0.32, 0.03, '#5b3c26', 0, 0, 0)); }
  W.gavel.position.set(0.45, 1.2, -1.95); court.add(W.gavel);
  court.add(box(0.25, 0.05, 0.25, '#3a2416', 0.45, 1.18, -1.95));
  // the padlocked bathroom door, to the right
  W.lockDoor = door({ w: 0.86, h: 2.02, color: '#efe7d8', frame: '#7a5638' }); W.lockDoor.position.set(2.3, 0.02, -3.4); court.add(W.lockDoor);
  const wc2 = label(0.28, 0.28, (g, w, h) => { g.fillStyle = '#5b3c26'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe7d8'; g.font = '700 110px Oswald'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WC', w / 2, h / 2 + 6); }); wc2.position.set(2.3, 1.8, -3.3); court.add(wc2);
  const lock = new THREE.Group(); lock.add(box(0.16, 0.14, 0.06, '#c9a35a', 0, 0, 0, { metal: 0.7, rough: 0.35 })); const sh2 = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 12, Math.PI), mat('#bfc4c9', { metal: 0.8, rough: 0.3 })); sh2.position.y = 0.14; lock.add(sh2); lock.position.set(2.6, 0.92, -3.3); court.add(lock);
  for (let k = 0; k < 7; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 10), mat('#9aa0a6', { metal: 0.8 })); ring.position.set(1.95 + k * 0.1, 1.06 - Math.sin(k / 6 * Math.PI) * 0.12, -3.28); ring.rotation.y = k % 2 ? Math.PI / 2 : 0; court.add(ring); }
  const ck = practical('#ffd59a', 10, 10); ck.position.set(0.6, 2.9, -0.2); court.add(ck);
  W.courtL = lightGroup(court, { hemi: '#f3dcb5', ground: '#6a5236', hemiI: 1.3, dirI: 1.0 });
  W.court = court;

  W.use = name => { stage.use(name); scene.background = new THREE.Color(name === 'office' ? '#9fd0f0' : '#000000'); };
  return W;
}

// ---------- 2D overlays ----------
const txt = (c, s, x, y, font, fill, o = {}) => { c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.stroke; c.strokeStyle = o.strokeColor || '#0b0c0f'; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y); };
// the brand thermometer, top-right: LEVE ... ÁCIDO, a marker on the episode's level
export function thermo(c, level, k = 1) {
  const x = 650, y = 120, wd = 390, ht = 108;
  c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(8,9,12,0.62)'; c.beginPath(); c.roundRect(x, y, wd, ht, 18); c.fill();
  txt(c, 'LEVE', x + 22, y + 30, '700 26px "JetBrains Mono"', '#4fe08a', { align: 'left' }); txt(c, 'ÁCIDO', x + wd - 22, y + 30, '700 26px "JetBrains Mono"', '#ff5a4f', { align: 'right' });
  txt(c, level + '/10', x + wd / 2, y + 30, '700 32px "JetBrains Mono"', '#ffcc4d');
  const gr = c.createLinearGradient(x + 24, 0, x + wd - 24, 0); gr.addColorStop(0, '#4fe08a'); gr.addColorStop(0.5, '#ffcc4d'); gr.addColorStop(1, '#ff4b3e');
  c.fillStyle = gr; c.beginPath(); c.roundRect(x + 24, y + 62, wd - 48, 24, 12); c.fill();
  const mx = x + 24 + (wd - 48) * (level - 0.5) / 10; c.fillStyle = '#ffffff'; c.strokeStyle = '#0b0c0f'; c.lineWidth = 6; c.beginPath(); c.arc(mx, y + 74, 18, 0, 7); c.stroke(); c.fill();
  c.restore();
}
// the sepia grade for the real-fact scenes (composite ops only: no ctx.filter)
export function sepia(c, k = 1) {
  if (k <= 0) return; c.save(); c.globalAlpha = clamp(k);
  c.globalCompositeOperation = 'saturation'; c.fillStyle = 'hsl(0,0%,50%)'; c.fillRect(0, 0, 1080, 1920);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = '#f2d6a2'; c.fillRect(0, 0, 1080, 1920);
  c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(60,40,20,0.35)'; c.fillRect(0, 0, 1080, 1920);
  c.globalCompositeOperation = 'source-over'; c.restore();
}
export function pill(c, s, y, col = '#d93b30', k = 1) { if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); c.font = '700 48px Oswald'; const wd = c.measureText(s).width + 70; c.fillStyle = col; c.beginPath(); c.roundRect(540 - wd / 2, y - 42, wd, 84, 42); c.fill(); txt(c, s, 540, y + 2, '700 48px Oswald', '#fff'); c.restore(); }
// a stamp ("APROVADO"), tilted, popping in
export function stamp(c, s, x, y, k, col = '#2e9e57', rot = -0.18) {
  if (k <= 0) return; const sc = 1.6 - 0.6 * clamp(k * 3); c.save(); c.globalAlpha = clamp(k * 4); c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
  c.strokeStyle = col; c.lineWidth = 12; c.font = '700 96px Oswald'; const wd = c.measureText(s).width + 60; c.beginPath(); c.roundRect(-wd / 2, -70, wd, 140, 16); c.stroke(); txt(c, s, 0, 4, '700 96px Oswald', col); c.restore();
}
// the video call, full screen in POV: a grid of tiles, each a crop of a stickman's own canvas; tiles = [{who, name, talk, off, hand, badge}]
export function callScreen(c, tiles, { title = 'REUNIÃO DE ALINHAMENTO', clock = '1:40:12', agenda = null, agendaLabel = 'PAUTA', t = 0 } = {}) {
  c.save(); c.fillStyle = '#16181d'; c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = '#22252c'; c.fillRect(0, 250, 1080, 110); txt(c, title, 40, 290, '700 40px Oswald', '#f3eee4', { align: 'left' }); txt(c, '● ' + clock, 40, 334, '700 30px "JetBrains Mono"', '#ff5a4f', { align: 'left' });
  const cols = 2, tw = 500, th = 400, x0 = 30, y0 = 390, gap = 20;
  tiles.forEach((T, i) => {
    const x = x0 + (i % cols) * (tw + gap), y = y0 + Math.floor(i / cols) * (th + gap);
    c.save(); c.beginPath(); c.roundRect(x, y, tw, th, 22); c.clip();
    c.fillStyle = T.off ? '#2b2f37' : (T.bg || '#cfd8e0'); c.fillRect(x, y, tw, th);
    if (T.gone) { c.fillStyle = '#1d2026'; c.fillRect(x, y, tw, th); txt(c, 'removido(a)', x + tw / 2, y + th / 2 - 10, '700 34px "JetBrains Mono"', '#ff5a4f'); txt(c, 'da reunião', x + tw / 2, y + th / 2 + 34, '700 28px "JetBrains Mono"', '#8b93a3'); }
    else if (T.off) { c.fillStyle = '#4a5160'; c.beginPath(); c.arc(x + tw / 2, y + th / 2 - 20, 70, 0, 7); c.fill(); txt(c, T.initials || '?', x + tw / 2, y + th / 2 - 18, '700 64px Oswald', '#cfd6e0'); txt(c, 'câmera desligada', x + tw / 2, y + th - 80, '700 28px "JetBrains Mono"', '#8b93a3'); }
    else if (T.who) { const cv = T.who.cv; c.drawImage(cv, 46, 140, 420, 430, x + (tw - 440) / 2, y + 10, 440, 450); }
    c.restore();
    if (T.talk) { c.strokeStyle = '#4fe08a'; c.lineWidth = 10; c.beginPath(); c.roundRect(x, y, tw, th, 22); c.stroke(); }
    if (T.gone) return; c.fillStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.roundRect(x + 16, y + th - 62, Math.min(tw - 32, 30 + T.name.length * 22), 46, 12); c.fill(); txt(c, T.name, x + 32, y + th - 38, '700 28px "JetBrains Mono"', '#ffffff', { align: 'left' });
    if (T.hand) { c.save(); c.translate(x + tw - 70, y + 70); c.fillStyle = '#ffcc4d'; c.beginPath(); c.arc(0, 0, 46, 0, 7); c.fill(); c.strokeStyle = '#15171c'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); for (const dx of [-16, -5, 6, 17]) { c.moveTo(dx, 8); c.lineTo(dx, -22); } c.moveTo(-26, 12); c.lineTo(-30, -2); c.stroke(); c.restore(); }
    if (T.badge) txt(c, T.badge, x + tw - 30, y + 40, '700 30px "JetBrains Mono"', '#ffcc4d', { align: 'right', stroke: 8 });
  });
  if (agenda) { c.fillStyle = '#22252c'; c.beginPath(); c.roundRect(30, 1660, 1020, 120, 22); c.fill(); txt(c, agendaLabel, 70, 1720, '700 40px Oswald', '#8b93a3', { align: 'left' }); txt(c, agenda, 1010, 1720, '700 64px "JetBrains Mono"', '#ffcc4d', { align: 'right' }); }
  c.restore();
}
