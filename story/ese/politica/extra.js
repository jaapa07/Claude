// extra.js: the EP 3 sets, added on top of the EP 2 world (capsule people, street, office, room...).
import * as S from '../../engine/stage.js';
import { pill, JERSEY, SKIN } from '../futebol/mundo.js';
const { THREE, rng } = S;
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const M = {}; const mat = (c, o = {}) => (M[c + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.6, metalness: o.m ?? 0, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1 }));
const signTex = (text, bg = '#ffffff', fg = '#111', w = 1024, h = 256, px = 120) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = `700 ${px}px Oswald, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = text.split('\n'); lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.05 + 6)); });

export function extras(stage, Wd) {
  const { scene } = stage; const sets = stage.sets; const R = rng(9);
  const add = n => { const g = new THREE.Group(); scene.add(g); sets[n] = g; return g; };
  const people = [];
  const person = (parent, o, x, z, ry = 0) => { const p = pill(Object.assign({ jersey: JERSEY[Math.floor(R() * JERSEY.length)], skin: SKIN[Math.floor(R() * SKIN.length)] }, o)); p.position.set(x, o.y || 0, z); p.userData.y0 = o.y || 0; p.rotation.y = ry; parent.add(p); people.push(p); return p; };

  // ---------- the capital: two towers, a bowl, a dome, a reflecting pool; then a theme park ----------
  const cap = add('capital');
  cap.add(S.box(300, 0.05, 300, '#7fae5a', 0, -0.06, 0));
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(60, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4a90c8', roughness: 0.1, metalness: 0.3 })); pool.position.set(0, 0.01, 18); cap.add(pool);
  const white = mat('#eeeeea', { r: 0.4 });
  cap.add(S.box(64, 3, 26, '#e3e1da', 0, 0, 0));
  for (const x of [-3.2, 3.2]) { const t = new THREE.Mesh(new THREE.BoxGeometry(5, 46, 3.5), white); t.position.set(x, 23 + 3, -6); cap.add(t); }
  cap.add(S.box(13, 3, 3.5, '#eeeeea', 0, 26, -6));
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(10, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), white); bowl.rotation.x = Math.PI; bowl.position.set(-18, 9.5, 2); bowl.scale.y = 0.5; cap.add(bowl);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(7, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), white); dome.position.set(18, 3, 2); dome.scale.y = 0.75; cap.add(dome);
  const park = new THREE.Group(); cap.add(park);
  const pts = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 28, 6 + 10 * Math.max(0, Math.sin(a * 3)) + 4 * Math.sin(a * 5), 24 + Math.sin(a) * 10)); }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  park.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 400, 0.35, 8, true), mat('#e53935', { m: 0.3, r: 0.4 })));
  for (let i = 0; i < 40; i++) { const p = curve.getPoint(i / 40); const col = S.box(0.3, p.y, 0.3, '#9e9e9e', p.x, 0, p.z); park.add(col); }
  const car = new THREE.Group(); car.add(S.box(2.2, 0.9, 1.3, '#fdd835', 0, -0.45, 0)); for (let i = 0; i < 3; i++) { const rider = person(car, { h: 0.6, y: 0.1 }, -0.7 + i * 0.7, 0, Math.PI / 2); rider.userData.y0 = 0.1; }
  park.add(car);
  const coasterSign = new THREE.Mesh(new THREE.PlaneGeometry(22, 5.5), new THREE.MeshBasicMaterial({ map: signTex('MONTANHA-RUSSA\nDO DÓLAR', '#1b5e20', '#ffffff', 1024, 256, 96), side: THREE.DoubleSide })); coasterSign.position.set(0, 21, 30); park.add(coasterSign);
  const wheel = new THREE.Group(); wheel.add(new THREE.Mesh(new THREE.TorusGeometry(9, 0.3, 8, 40), mat('#1e88e5'))); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const sp = S.box(0.15, 9, 0.15, '#bbb', 0, 0, 0); sp.position.set(Math.cos(a) * 4.5, Math.sin(a) * 4.5 - 0, 0); sp.rotation.z = a - Math.PI / 2; wheel.add(sp);
    const cb = S.box(1.2, 1.2, 1.2, JERSEY[i % 8], Math.cos(a) * 9, Math.sin(a) * 9 - 0.6, 0); wheel.add(cb); }
  wheel.position.set(34, 11, 6); park.add(wheel); park.add(S.box(0.6, 11, 0.6, '#999', 34, 0, 6));
  const visitors = []; for (let i = 0; i < 16; i++) visitors.push(person(park, { h: 1.6 }, -20 + i * 2.6, 34 + (i % 3) * 1.5, Math.PI + (R() - 0.5)));
  const balloonsG = new THREE.Group(); park.add(balloonsG); for (let i = 0; i < 20; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), mat(JERSEY[i % 8], { r: 0.3 })); b.scale.y = 1.2; b.userData = { x: (R() - 0.5) * 40, z: 30 + R() * 10, h: R() * 20, ph: R() * 6 }; balloonsG.add(b); }

  // ---------- campaign flyers all over the street (instanced paper) ----------
  const flyers = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.28, 0.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }), 2200);
  { const dm = new THREE.Object3D(), cc = new THREE.Color(); const cols = ['#ffffff', '#ffeb3b', '#e53935', '#1e88e5', '#43a047', '#fb8c00'];
    for (let i = 0; i < 2200; i++) { dm.position.set((R() - 0.5) * 60, 0.03 + R() * 0.02, (R() - 0.5) * 18); dm.rotation.set(0, R() * 6.28, 0); dm.updateMatrix(); flyers.setMatrixAt(i, dm.matrix); flyers.setColorAt(i, cc.set(cols[i % 6])); } }
  sets.street.add(flyers);
  const garis = []; for (let i = 0; i < 5; i++) { const g = person(sets.street, { h: 1.0, jersey: '#ff6d00' }, -4 + i * 2, 3.2, 0); const broom = new THREE.Group(); broom.add(S.box(0.05, 1.3, 0.05, '#8d6e63', 0, -1.2, 0), S.box(0.4, 0.15, 0.12, '#fbc02d', 0, -1.25, 0)); broom.position.set(0, -0.45, 0.1); g.userData.armR.add(broom); garis.push(g); }

  // ---------- the pothole, now a historic landmark ----------
  const hole = new THREE.Group(); hole.position.set(0, 0, 1.5); sets.street.add(hole);
  const pit = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#141414' })); pit.position.y = 0.02; hole.add(pit);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.12, 6, 24), mat('#3b3b3b')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.04; hole.add(rim);
  const plaque = new THREE.Group(); plaque.add(S.box(0.1, 1.6, 0.1, '#555', 0, 0, 0)); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshBasicMaterial({ map: signTex('PATRIMÔNIO\nHISTÓRICO', '#0d47a1', '#ffffff', 512, 256, 80) })); pl.position.set(0, 1.9, 0.06); plaque.add(pl); plaque.position.set(1.8, 0, -0.4); plaque.rotation.y = -0.3; hole.add(plaque);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 12), mat('#ff6d00')); cone.position.set(-1.6, 0.35, 0.3); hole.add(cone);
  const tourists = []; for (let i = 0; i < 4; i++) { const t = person(sets.street, { h: 1.0, jersey: ['#ffffff', '#4fc3f7', '#f48fb1', '#aed581'][i] }, -2.8 + i * 1.9, 4.6, Math.PI); const camB = S.box(0.22, 0.16, 0.12, '#222', 0, -0.48, 0.1); t.userData.armR.add(camB); tourists.push(t); }

  // ---------- the condo election: a soapbox and a promise ----------
  const condo = add('condo');
  condo.add(S.box(60, 0.05, 40, '#a5c87a', 0, -0.06, 0), S.box(26, 16, 10, '#e0d6c8', 0, 0, -14));
  for (let f = 0; f < 5; f++) for (let k = 0; k < 7; k++) condo.add(S.box(2, 1.6, 0.1, '#90caf9', -10.5 + k * 3.5, 1.5 + f * 3, -8.95));
  condo.add(S.box(0.8, 0.5, 0.8, '#8d6e63', 0, 0, -2));
  const syndic = person(condo, { h: 1.0, y: 0.5, jersey: '#ffffff', suit: true, hair: '#4e342e' }, 0, -2, 0);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.8), new THREE.MeshBasicMaterial({ map: signTex('VOTE EM MIM: PISCINA PRA TODOS!', '#ffeb3b', '#c62828', 1536, 384, 120), side: THREE.DoubleSide })); banner.position.set(0, 3.4, -3.2); condo.add(banner);
  condo.add(S.box(0.1, 3.4, 0.1, '#666', -3.4, 0, -3.2), S.box(0.1, 3.4, 0.1, '#666', 3.4, 0, -3.2));
  const crowdC = []; for (let i = 0; i < 12; i++) crowdC.push(person(condo, { h: 0.95 }, -4.5 + (i % 6) * 1.8, 1.2 + Math.floor(i / 6) * 1.4, Math.PI + (R() - 0.5) * 0.4));

  // ---------- the meeting about the meeting ----------
  const meet = add('meet');
  meet.add(S.box(16, 0.05, 12, '#6d4c41', 0, -0.06, 0), S.box(16, 4.5, 0.2, '#cfd8dc', 0, 0, -4));
  meet.add(S.box(7, 0.12, 2.0, '#4e342e', 0, 0.75, 0));
  const board = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.4), new THREE.MeshBasicMaterial({ map: signTex('PAUTA:\nMARCAR REUNIÃO', '#ffffff', '#263238', 1024, 512, 120) })); board.position.set(0, 2.6, -3.85); meet.add(board);
  const members = []; for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1; const m = person(meet, { h: 0.9, suit: true, hair: R() < 0.5 ? '#333' : '#aaa' }, -2.7 + (i % 4) * 1.8, side * 1.5, side < 0 ? 0 : Math.PI); members.push(m); }
  meet.add(new THREE.PointLight('#fff4e0', 16, 18, 1.2)); meet.children[meet.children.length - 1].position.set(0, 3.8, 1);

  // ---------- the ballot box ----------
  const vote = add('vote');
  vote.add(S.box(10, 0.05, 10, '#cfd8dc', 0, -0.06, 0), S.box(10, 4, 0.2, '#eceff1', 0, 0, -3));
  vote.add(S.box(1.6, 0.9, 1.0, '#90a4ae', 0, 0, -1));
  const urna = new THREE.Group(); urna.add(S.box(0.9, 0.35, 0.6, '#e0e0e0', 0, 0, 0)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.22), new THREE.MeshBasicMaterial({ map: signTex('FIM', '#ffffff', '#111', 256, 128, 80) })); scr.position.set(-0.18, 0.36, 0.05); scr.rotation.x = -0.6; urna.add(scr);
  for (let i = 0; i < 12; i++) { const k = S.box(0.08, 0.04, 0.08, '#212121', 0.12 + (i % 3) * 0.11, 0.35, -0.15 + Math.floor(i / 3) * 0.1); urna.add(k); }
  urna.position.set(0, 0.9, -1); vote.add(urna);
  const voter = person(vote, { h: 1.0, jersey: '#43a047' }, 0, 0.1, Math.PI);
  vote.add(new THREE.PointLight('#ffffff', 14, 12, 1.2)); vote.children[vote.children.length - 1].position.set(1, 3, 2);

  // the TV now shows a cartoon
  const tvTex = canvasTex(512, 288, (g, w, h) => { g.fillStyle = '#7ec8ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#7bd36a'; g.fillRect(0, h * 0.68, w, h); g.fillStyle = '#ffd54f'; g.beginPath(); g.arc(380, 80, 46, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(365, 72, 6, 0, 7); g.arc(395, 72, 6, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#111'; g.beginPath(); g.arc(380, 88, 18, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#ff7043'; g.beginPath(); g.arc(150, 170, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(138, 160, 10, 0, 7); g.arc(162, 160, 10, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(140, 162, 5, 0, 7); g.arc(164, 162, 5, 0, 7); g.fill(); });
  const tvCartoon = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.6), new THREE.MeshBasicMaterial({ map: tvTex })); tvCartoon.position.set(0, 1.9, -4.13); sets.room.add(tvCartoon);

  return { car, curve, wheel, visitors, balloonsG, park, flyers, garis, hole, tourists, syndic, crowdC, banner, members, voter, urna, tvCartoon, people };
}
