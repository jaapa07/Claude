// extra.js: the EP 8 sets (forest, hill, sea, a street tree), added on top of the EP 2 world.
import * as S from '../../engine/stage.js';
import { pill } from '../futebol/mundo.js';
const { THREE, rng } = S;
const M = {}; const mat = (c, o = {}) => (M[c + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.8, metalness: 0, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.op ?? 1 }));

// instanced trees that can shrink to nothing (k = 0) and grow back in a wave from a point
function forestOf(parent, n, place, R) {
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.28, 2.4, 6), mat('#6d4c41'), n);
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.5, 0), mat('#ffffff', { r: 0.9 }), n);
  const T = [], greens = ['#2e7d32', '#388e3c', '#1b5e20', '#43a047', '#558b2f'];
  for (let i = 0; i < n; i++) { const p = place(i); const s = 0.7 + R() * 0.9; T.push({ p, s, ry: R() * 6, d: Math.hypot(p.x, p.z) }); crown.setColorAt(i, new THREE.Color(greens[i % 5])); }
  parent.add(trunk, crown); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const set = (k, wave = null) => { T.forEach((t, i) => { let kk = k; if (wave) kk = clamp01((wave.r - t.d) / 6); const s = t.s * kk + 1e-4; q.setFromAxisAngle(up, t.ry);
      v.set(t.p.x, t.p.y + 1.2 * s, t.p.z); sc.set(s, s, s); m.compose(v, q, sc); trunk.setMatrixAt(i, m);
      v.set(t.p.x, t.p.y + 3.0 * s, t.p.z); sc.set(s, s * 1.15, s); m.compose(v, q, sc); crown.setMatrixAt(i, m); });
    trunk.instanceMatrix.needsUpdate = true; crown.instanceMatrix.needsUpdate = true; };
  set(1); return { set, trunk, crown };
}
const clamp01 = x => Math.max(0, Math.min(1, x));
let DOT = null; const dot = () => DOT ||= (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();

export function extras(stage, Wd) {
  const { scene } = stage; const sets = stage.sets; const R = rng(21);
  const add = n => { const g = new THREE.Group(); scene.add(g); sets[n] = g; return g; };
  const people = [];
  const person = (parent, o, x, z, ry = 0) => { const p = pill(o); p.position.set(x, o.y || 0, z); p.rotation.y = ry; p.userData.y0 = o.y || 0; parent.add(p); people.push(p); return p; };

  // ---------- forest: rolling ground, 700 trees, mist, a river in the sky, animals ----------
  const forest = add('forest');
  const gGeo = new THREE.PlaneGeometry(240, 240, 80, 80); gGeo.rotateX(-Math.PI / 2);
  const hgt = (x, z) => Math.sin(x * 0.05) * 1.5 + Math.cos(z * 0.04) * 1.8 + Math.sin((x + z) * 0.11) * 0.5;
  const pos = gGeo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, hgt(pos.getX(i), pos.getZ(i))); gGeo.computeVertexNormals();
  const groundM = new THREE.MeshStandardMaterial({ color: '#3f7d2e', roughness: 1 }); const ground = new THREE.Mesh(gGeo, groundM); forest.add(ground);
  const trees = forestOf(forest, 900, () => { const x = (R() - 0.5) * 200, z = (R() - 0.5) * 200 - 20; return new THREE.Vector3(x, hgt(x, z), z); }, R);
  // mist rising off the canopy
  const mistN = 900, mistG = new THREE.BufferGeometry(), mp = new Float32Array(mistN * 3), mseed = []; for (let i = 0; i < mistN; i++) { mseed.push([(R() - 0.5) * 120, (R() - 0.5) * 100 - 20, R()]); }
  mistG.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const mist = new THREE.Points(mistG, new THREE.PointsMaterial({ color: '#ffffff', size: 2.6, map: dot(), transparent: true, opacity: 0.45, depthWrite: false })); forest.add(mist);
  const mistAt = (t, amt) => { for (let i = 0; i < mistN; i++) { const [x, z, ph] = mseed[i]; const k = (ph + t * 0.08) % 1; mp[i * 3] = x + Math.sin(t * 0.3 + ph * 9) * 2; mp[i * 3 + 1] = 5 + k * 30 * amt; mp[i * 3 + 2] = z; } mistG.attributes.position.needsUpdate = true; mist.material.opacity = 0.5 * amt; };
  // clouds that build from the mist
  const clouds = new THREE.Group(); forest.add(clouds); for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(4 + R() * 4, 14, 10), mat('#f5f7fa', { t: true, op: 0.92, r: 1 })); c.position.set((R() - 0.5) * 120, 34 + R() * 6, (R() - 0.5) * 80 - 30); c.scale.y = 0.5; clouds.add(c); }
  // the flying river: a translucent band with flowing stripes
  const riverCurve = new THREE.CatmullRomCurve3([[-90, 30, -70], [-40, 32, -30], [0, 30, 0], [30, 26, 30], [70, 20, 60]].map(a => new THREE.Vector3(...a)));
  const riverU = { t: { value: 0 }, amt: { value: 1 } };
  const river = new THREE.Mesh(new THREE.TubeGeometry(riverCurve, 160, 3.2, 12), new THREE.ShaderMaterial({ uniforms: riverU, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float t; uniform float amt; varying vec2 vU; void main(){ float s = 0.5 + 0.5 * sin((vU.x * 60.0 - t * 4.0)); vec3 c = mix(vec3(0.1,0.45,0.95), vec3(0.6,0.88,1.0), s); gl_FragColor = vec4(c, (0.65 + 0.3 * s) * amt); }' }));
  forest.add(river);
  // animals: monkeys, toucans, a sloth
  const animals = new THREE.Group(); forest.add(animals); const monkeys = [], toucans = [];
  for (let i = 0; i < 5; i++) { const p = person(animals, { h: 0.55, jersey: '#6d4c41', skin: '#a1887f', hair: '#4e342e' }, -3 + i * 1.5, 6 + (i % 2), 0); p.position.y = hgt(p.position.x, p.position.z); p.userData.y0 = p.position.y; monkeys.push(p); }
  for (let i = 0; i < 4; i++) { const b = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.25, 4, 10), mat('#111')); body.rotation.z = 0.3; b.add(body);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat('#ffe082')); chest.position.set(0.08, 0.1, 0); b.add(chest);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 10), mat('#ff9800')); beak.rotation.z = -Math.PI / 2; beak.position.set(0.32, 0.22, 0); b.add(beak);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' })); eye.position.set(0.12, 0.26, 0.1); b.add(eye);
    b.position.set(-4 + i * 2.6, hgt(-4 + i * 2.6, 4) + 0.3, 4); b.rotation.y = -Math.PI / 2 + (i % 2 ? 0.4 : -0.4); animals.add(b); toucans.push(b); }
  const sloth = person(animals, { h: 0.6, jersey: '#8d6e63', skin: '#bcaaa4' }, 3.5, 3.5, 0); sloth.rotation.z = Math.PI; sloth.position.y = 3.6; sloth.userData.y0 = 3.6;
  const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3, 8), mat('#5d4037')); branch.rotation.z = Math.PI / 2; branch.position.set(3.5, 3.75, 3.5); animals.add(branch);
  const bigTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 4.2, 8), mat('#5d4037')); bigTrunk.position.set(5, 2.1, 3.5); animals.add(bigTrunk);
  const bigCrown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), mat('#2e7d32', { r: 0.9 })); bigCrown.position.set(5, 5.4, 3.5); animals.add(bigCrown);

  // ---------- hill: a slope with trees, a river at its foot, rain and mud ----------
  const hill = add('hill');
  const hGeo = new THREE.PlaneGeometry(120, 120, 90, 90); hGeo.rotateX(-Math.PI / 2);
  const hh = (x, z) => 18 * Math.exp(-((x * x) / 500 + ((z + 10) * (z + 10)) / 300)) - 0.4;
  const hp = hGeo.attributes.position; for (let i = 0; i < hp.count; i++) hp.setY(i, hh(hp.getX(i), hp.getZ(i))); hGeo.computeVertexNormals();
  const hillM = new THREE.MeshStandardMaterial({ color: '#4c8a33', roughness: 1 }); hill.add(new THREE.Mesh(hGeo, hillM));
  const hillTrees = forestOf(hill, 360, () => { const x = (R() - 0.5) * 60, z = (R() - 0.5) * 40 - 10; return new THREE.Vector3(x, hh(x, z), z); }, R);
  const riverM = new THREE.MeshStandardMaterial({ color: '#3d8bd6', roughness: 0.2, metalness: 0.1 }); const hRiver = new THREE.Mesh(new THREE.PlaneGeometry(120, 6), riverM); hRiver.rotation.x = -Math.PI / 2; hRiver.position.set(0, -0.2, 16); hill.add(hRiver);
  const rainN = 1600, rainG = new THREE.BufferGeometry(), rp = new Float32Array(rainN * 6), rs = []; for (let i = 0; i < rainN; i++) rs.push([(R() - 0.5) * 70, (R() - 0.5) * 50, R()]);
  rainG.setAttribute('position', new THREE.BufferAttribute(rp, 3)); const rain = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: '#cfe3ff', transparent: true, opacity: 0.5 })); hill.add(rain);
  const rainAt = t => { for (let i = 0; i < rainN; i++) { const [x, z, ph] = rs[i]; const y = 30 - ((ph * 30 + t * 22) % 30); rp.set([x, y, z, x - 0.15, y + 0.9, z], i * 6); } rainG.attributes.position.needsUpdate = true; };
  const mudN = 500, mudG = new THREE.BufferGeometry(), mdp = new Float32Array(mudN * 3), ms = []; for (let i = 0; i < mudN; i++) ms.push([(R() - 0.5) * 30, R()]);
  mudG.setAttribute('position', new THREE.BufferAttribute(mdp, 3)); const mud = new THREE.Points(mudG, new THREE.PointsMaterial({ color: '#6d4c2f', size: 1.6, map: dot(), transparent: true, depthWrite: false })); hill.add(mud);
  const mudAt = (t, amt) => { for (let i = 0; i < mudN; i++) { const [x, ph] = ms[i]; const k = (ph + t * 0.18) % 1; const z = -10 + k * 26; mdp.set([x * (0.4 + k * 0.6), Math.max(hh(x, z), -0.1) + 0.3, z], i * 3); } mudG.attributes.position.needsUpdate = true; mud.visible = amt > 0; };

  // ---------- sea: open water with glowing algae ----------
  const sea = add('sea');
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#1565c0', roughness: 0.25, metalness: 0.2 })); water.rotation.x = -Math.PI / 2; sea.add(water);
  const algN = 2500, algG = new THREE.BufferGeometry(), ap = new Float32Array(algN * 3); for (let i = 0; i < algN; i++) ap.set([(R() - 0.5) * 120, 0.05 + R() * 0.2, (R() - 0.5) * 120 - 20], i * 3);
  algG.setAttribute('position', new THREE.BufferAttribute(ap, 3)); const algae = new THREE.Points(algG, new THREE.PointsMaterial({ color: '#69f0ae', size: 0.9, map: dot(), transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending })); sea.add(algae);
  const bubN = 300, bubG = new THREE.BufferGeometry(), bp = new Float32Array(bubN * 3), bs = []; for (let i = 0; i < bubN; i++) bs.push([(R() - 0.5) * 40, (R() - 0.5) * 30 - 5, R()]);
  bubG.setAttribute('position', new THREE.BufferAttribute(bp, 3)); const o2 = new THREE.Points(bubG, new THREE.PointsMaterial({ color: '#e1f5fe', size: 0.9, map: dot(), transparent: true, opacity: 0.8, depthWrite: false })); sea.add(o2);
  const o2At = t => { for (let i = 0; i < bubN; i++) { const [x, z, ph] = bs[i]; bp.set([x, ((ph * 12 + t * 2) % 12), z], i * 3); } bubG.attributes.position.needsUpdate = true; };

  // ---------- street: a shade tree over a bus stop ----------
  const street = sets.street; const stop = new THREE.Group(); street.add(stop);
  stop.add(S.box(3, 0.08, 1.4, '#90a4ae', 0, 2.3, 0), S.box(0.1, 2.3, 0.1, '#607d8b', -1.4, 0, -0.6), S.box(0.1, 2.3, 0.1, '#607d8b', 1.4, 0, -0.6), S.box(2.8, 0.1, 0.5, '#8d6e63', 0, 0.5, -0.4));
  stop.position.set(-1.5, 0, 4.2);
  const sTree = new THREE.Group(); sTree.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 3.2, 8), mat('#5d4037'))); sTree.children[0].position.y = 1.6;
  const sc = new THREE.Mesh(new THREE.IcosahedronGeometry(2.0, 1), mat('#2e7d32', { r: 0.9 })); sc.position.y = 4.0; sc.scale.y = 0.8; sTree.add(sc); sTree.position.set(1.4, 0, 3.8); street.add(sTree);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.3, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.set(0.6, 0.02, 4.4); street.add(shade);
  const waiting = []; for (let i = 0; i < 3; i++) waiting.push(person(street, { h: 0.95 }, -2.3 + i * 0.8, 4.0, 0));
  return { trees, ground, groundM, mistAt, clouds, river, riverU, animals, monkeys, toucans, sloth, hill, hillTrees, hillM, riverM, rain, rainAt, mudAt, sea, algae, o2, o2At, stop, sTree, shade, waiting, people, hgt };
}
