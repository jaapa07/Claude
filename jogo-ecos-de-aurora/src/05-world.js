// ===== Mundo 3D: geração de mapas, terreno, decoração, água, partículas e caminhos =====
const T_GRASS = 0, T_PATH = 1, T_SAND = 2, T_WATER = 3, T_CLIFF = 4;
const SHARED = {};
function sharedGeo() {
  if (SHARED.ready) return SHARED;
  SHARED.ico = new THREE.IcosahedronGeometry(1, 0);
  SHARED.dode = new THREE.DodecahedronGeometry(1, 0);
  SHARED.cyl = new THREE.CylinderGeometry(1, 1, 1, 7);
  SHARED.cylT = new THREE.CylinderGeometry(0.7, 1, 1, 7);
  SHARED.cone = new THREE.ConeGeometry(1, 1, 7);
  SHARED.cone4 = new THREE.ConeGeometry(1, 1, 4);
  SHARED.box = new THREE.BoxGeometry(1, 1, 1);
  SHARED.oct = new THREE.OctahedronGeometry(1, 0);
  SHARED.sph = new THREE.SphereGeometry(1, 10, 8);
  SHARED.torus = new THREE.TorusGeometry(1, 0.12, 8, 28);
  SHARED.plane = new THREE.PlaneGeometry(1, 1);
  // translada base dos cilindros/cones para y=0
  [SHARED.cyl, SHARED.cylT, SHARED.cone, SHARED.cone4, SHARED.box].forEach((g) => g.translate(0, 0.5, 0));
  SHARED.blobTex = (() => {
    const c = makeCanvas(64, 64), x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.6, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  SHARED.dotTex = (() => {
    const c = makeCanvas(32, 32), x = c.getContext('2d'); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  })();
  SHARED.groundTex = (() => {
    const c = makeCanvas(128, 128), x = c.getContext('2d'); x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, 128, 128);
    const r = mulberry32(5);
    for (let i = 0; i < 900; i++) { const v = 200 + Math.floor(r() * 55); x.fillStyle = `rgb(${v},${v},${v})`; const px = r() * 128, py = r() * 128; x.fillRect(px, py, 1 + r() * 3, 1 + r() * 2); }
    for (let i = 0; i < 120; i++) { x.strokeStyle = `rgba(255,255,255,${0.2 + r() * 0.3})`; x.lineWidth = 1; const px = r() * 128, py = r() * 128; x.beginPath(); x.moveTo(px, py); x.lineTo(px + r() * 3 - 1.5, py - 3 - r() * 4); x.stroke(); }
    x.strokeStyle = 'rgba(0,0,0,.05)'; x.strokeRect(0.5, 0.5, 127, 127);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  })();
  SHARED.waterTex = (() => {
    const c = makeCanvas(128, 128), x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128);
    const r = mulberry32(9);
    for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(180,220,255,${0.3 + r() * 0.5})`; x.lineWidth = 1.5 + r() * 2; const px = r() * 128, py = r() * 128, w = 8 + r() * 18; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + w / 2, py - 3, px + w, py); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  })();
  SHARED.ready = true;
  return SHARED;
}
const MATS = {};
function lam(color, opts = {}) {
  const k = color + JSON.stringify(opts);
  if (!MATS[k]) MATS[k] = new THREE.MeshLambertMaterial(Object.assign({ color, flatShading: true }, opts));
  return MATS[k];
}

// Lote de instâncias para decoração (poucas draw calls)
class Batcher {
  constructor() { this.parts = new Map(); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); }
  add(geo, mat, x, y, z, sx, sy, sz, ry = 0, color = null, rx = 0, rz = 0) {
    const key = geo.uuid + mat.uuid;
    if (!this.parts.has(key)) this.parts.set(key, { geo, mat, list: [] });
    this.e.set(rx, ry, rz); this.q.setFromEuler(this.e);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), this.q, new THREE.Vector3(sx, sy, sz));
    this.parts.get(key).list.push({ m, color });
  }
  build(group, shadows = true) {
    for (const { geo, mat, list } of this.parts.values()) {
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      const anyColor = list.some((it) => it.color);
      list.forEach((it, i) => { im.setMatrixAt(i, it.m); if (anyColor) im.setColorAt(i, new THREE.Color(it.color || '#ffffff')); });
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = shadows; im.receiveShadow = true;
      group.add(im);
    }
  }
}

class GameMap {
  constructor(id) {
    this.id = id; this.def = MAPS[id]; const d = this.def;
    this.W = this.H = d.size;
    this.seed = d.seed;
    this.group = new THREE.Group();
    this.updaters = [];
    this.lights = [];
    this.generate();
    this.buildMeshes();
  }
  vi(i, j) { return j * (this.W + 1) + i; }
  ti(x, z) { return z * this.W + x; }
  generate() {
    const d = this.def, W = this.W, H = this.H, s = this.seed, r = mulberry32(s);
    this.rng = r;
    const hv = new Float32Array((W + 1) * (H + 1));
    this.wl = d.water || d.id === 'prado' || d.id === 'bosque' ? -0.55 : -99;
    this.waterLevel = (d.water || ['prado', 'bosque'].includes(this.id)) ? -0.55 : -99;
    // portais
    this.portals = d.portals.map((p) => {
      let x, z;
      if (p.side === 'E') { x = W - 3; z = Math.floor(H / 2); } else if (p.side === 'W') { x = 2; z = Math.floor(H / 2); }
      else if (p.side === 'N') { x = Math.floor(W / 2); z = 2; } else { x = Math.floor(W / 2); z = H - 3; }
      return { to: p.to, side: p.side, x, z };
    });
    const portalNear = (i, j, rad) => this.portals.some((p) => Math.hypot(i - p.x, j - p.z) < rad);
    const cx = W / 2, cz = H / 2;
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
      let h = (fbm(i * 0.06, j * 0.06, s, 4) - 0.5) * 2 * d.amp + (fbm(i * 0.2, j * 0.2, s + 5, 2) - 0.5) * 0.4;
      if (d.town) h = (fbm(i * 0.08, j * 0.08, s, 3) - 0.5) * 0.5;
      // oceano na praia (sul/oeste)
      if (d.water) {
        const coast = H * 0.66 + (fbm(i * 0.05, 3, s + 9, 3) - 0.5) * 14 - Math.max(0, 14 - i) * 0.6;
        if (j > coast) h = Math.min(h, -0.9 - (j - coast) * 0.35);
        else if (j > coast - 5) h = lerp(h, -0.2, (j - (coast - 5)) / 5);
      }
      // lagos
      if (this.waterLevel > -50 && !d.water) {
        const lk = fbm(i * 0.045, j * 0.045, s + 31, 3);
        if (lk > 0.66 && Math.hypot(i - cx, j - cz) > 6) h = Math.min(h, -0.55 - (lk - 0.66) * 14);
      }
      // bordas (paredões)
      const dE = Math.min(i, j, W - i, H - j);
      if (dE < 5 && !portalNear(i, j, 4.5)) h += Math.pow(5 - dE, 1.5) * (d.cave ? 1.6 : 1.1) + fbm(i * 0.3, j * 0.3, s + 3, 2) * 1.5;
      // pilares internos da caverna
      if (d.cave) { const pc = fbm(i * 0.11, j * 0.11, s + 77, 3); if (pc > 0.64 && Math.hypot(i - cx, j - cz) > 5) h += (pc - 0.64) * 30; }
      hv[this.vi(i, j)] = h;
    }
    // caminhos: dos portais até o centro
    const pathMask = new Uint8Array(W * H);
    const pts = [];
    const center = { x: cx, z: cz };
    const carve = (a, b, wdt) => {
      const len = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(len * 2);
      for (let k = 0; k <= n; k++) {
        const t = k / n; const off = (fbm(t * 3, a.x * 0.1 + b.z * 0.1, s + 41, 2) - 0.5) * 8 * Math.sin(t * Math.PI);
        const nx = -(b.z - a.z) / len, nz = (b.x - a.x) / len;
        const px = lerp(a.x, b.x, t) + nx * off, pz = lerp(a.z, b.z, t) + nz * off;
        pts.push([px, pz]);
        for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
          const tx = Math.floor(px + dx), tz = Math.floor(pz + dz);
          if (tx < 1 || tz < 1 || tx >= W - 1 || tz >= H - 1) continue;
          const dd = Math.hypot(tx + 0.5 - px, tz + 0.5 - pz);
          if (dd < wdt) pathMask[this.ti(tx, tz)] = 1;
        }
      }
    };
    this.portals.forEach((p) => carve({ x: p.x + 0.5, z: p.z + 0.5 }, center, d.town ? 2.2 : 1.6));
    if (d.town) {
      for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (Math.hypot(x + 0.5 - cx, z + 0.5 - cz) < 8.5) pathMask[this.ti(x, z)] = 1;
      carve({ x: cx, z: cz }, { x: cx, z: 8 }, 1.6); carve({ x: cx, z: cz }, { x: cx, z: H - 8 }, 1.6); carve({ x: cx, z: cz }, { x: 8, z: cz }, 1.6);
    }
    // nivelar caminhos e portais
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
      let onPath = false;
      for (let dz = -1; dz <= 0 && !onPath; dz++) for (let dx = -1; dx <= 0; dx++) { const tx = i + dx, tz = j + dz; if (tx >= 0 && tz >= 0 && tx < W && tz < H && pathMask[this.ti(tx, tz)]) { onPath = true; break; } }
      const k = this.vi(i, j);
      if (onPath) { hv[k] = Math.max(lerp(hv[k], (fbm(i * 0.03, j * 0.03, s, 2) - 0.5) * d.amp * 0.6, 0.75), this.waterLevel + 0.45); }
      if (portalNear(i, j, 3.5)) hv[k] = lerp(hv[k], Math.max(0, this.waterLevel + 0.5), 0.85);
    }
    // suavização leve
    for (let pass = 0; pass < 1; pass++) {
      const c = hv.slice();
      for (let j = 1; j < H; j++) for (let i = 1; i < W; i++) {
        const k = this.vi(i, j);
        c[k] = (hv[k] * 4 + hv[k - 1] + hv[k + 1] + hv[k - W - 1] + hv[k + W + 1]) / 8;
      }
      hv.set(c);
    }
    this.hv = hv;
    // tipos de tile
    const tile = new Uint8Array(W * H), block = new Uint8Array(W * H);
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      const a = hv[this.vi(x, z)], b = hv[this.vi(x + 1, z)], c = hv[this.vi(x, z + 1)], e = hv[this.vi(x + 1, z + 1)];
      const avg = (a + b + c + e) / 4, mx = Math.max(a, b, c, e), mn = Math.min(a, b, c, e);
      const k = this.ti(x, z);
      let t = T_GRASS;
      if (pathMask[k]) t = T_PATH;
      else if (mx - mn > 0.95) t = T_CLIFF;
      else if (avg < this.waterLevel) t = T_WATER;
      else if (avg < this.waterLevel + 0.4) t = T_SAND;
      if (d.water && t === T_GRASS && avg < 0.2) t = T_SAND;
      tile[k] = t;
      const edge = Math.min(x, z, W - 1 - x, H - 1 - z);
      if (t === T_WATER || t === T_CLIFF || (edge < 2)) block[k] = 1;
      if (pathMask[k] && t !== T_WATER) block[k] = edge < 1 ? 1 : 0;
    }
    this.tile = tile; this.block = block; this.pathMask = pathMask;
    this.decor = [];
    this.placeDecor();
    // conectividade a partir do primeiro portal
    const seen = new Uint8Array(W * H), q = [];
    const st = this.portals[0]; q.push(this.ti(st.x, st.z)); seen[q[0]] = 1;
    while (q.length) {
      const k = q.pop(), x = k % W, z = (k / W) | 0;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
        const nk = this.ti(nx, nz); if (seen[nk] || block[nk]) continue; seen[nk] = 1; q.push(nk);
      }
    }
    this.spawnTiles = [];
    for (let k = 0; k < W * H; k++) {
      if (!seen[k]) block[k] = 1;
      else if (!pathMask[k] || !d.town) { const x = k % W, z = (k / W) | 0; if (!portalNear(x, z, 7)) this.spawnTiles.push(k); }
    }
  }
  placeDecor() {
    const d = this.def, W = this.W, H = this.H, r = this.rng;
    const free = (x, z, rad = 1) => {
      for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
        const tx = x + dx, tz = z + dz; if (tx < 0 || tz < 0 || tx >= W || tz >= H) return false;
        const k = this.ti(tx, tz); if (this.pathMask[k]) return false;
      }
      return true;
    };
    const portalNear = (x, z, rad) => this.portals.some((p) => Math.hypot(x - p.x, z - p.z) < rad);
    if (d.town) {
      const cx = W / 2, cz = H / 2;
      this.decor.push({ k: 'fountain', x: cx, z: cz });
      for (let z = Math.floor(cz - 2); z < cz + 2; z++) for (let x = Math.floor(cx - 2); x < cx + 2; x++) this.block[this.ti(x, z)] = 1;
      const houses = [[cx - 9, cz - 9, '#e86a5a'], [cx + 9, cz - 9, '#5a8ae8'], [cx - 9, cz + 9, '#6ac86a'], [cx + 9, cz + 9, '#e8b04a'], [cx - 15, cz - 2, '#b07ad8'], [cx + 2, cz - 15, '#e87ab0'], [cx - 2, cz + 15, '#5ac8c8']];
      houses.forEach(([x, z, c], i) => {
        x = Math.round(x); z = Math.round(z);
        this.decor.push({ k: 'house', x, z, c, rot: i % 2 ? 0 : Math.PI / 2 });
        for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const k = this.ti(x + dx, z + dz); this.block[k] = 1; this.pathMask[k] = 0; this.tile[k] = T_GRASS; }
      });
      for (let a = 0; a < 8; a++) { const ang = a * TAU / 8 + 0.39; this.decor.push({ k: 'lamp', x: cx + Math.cos(ang) * 8.3, z: cz + Math.sin(ang) * 8.3 }); }
    }
    const density = d.treeDensity || 0.03;
    for (let z = 2; z < H - 2; z++) for (let x = 2; x < W - 2; x++) {
      const k = this.ti(x, z); if (this.block[k] || this.tile[k] === T_WATER) continue;
      if (!free(x, z, 1) || portalNear(x, z, 5)) continue;
      const dn = fbm(x * 0.1, z * 0.1, this.seed + 55, 2);
      const t = this.tile[k];
      const dens = d.town ? 0.02 : density * (0.4 + dn * 1.6);
      if (r() < dens) {
        let kind = d.trees || 'round';
        if (d.water && t !== T_SAND && kind === 'palm') kind = r() < 0.6 ? 'palm' : 'round';
        if (d.town) kind = 'round';
        this.decor.push({ k: kind, x: x + 0.5, z: z + 0.5, s: 0.8 + r() * 0.5, c: r() });
        this.block[k] = 1;
      } else if (r() < (d.cave ? 0.02 : 0.012)) {
        this.decor.push({ k: 'rock', x: x + 0.5, z: z + 0.5, s: 0.4 + r() * 0.5, c: r() }); this.block[k] = 1;
      } else if (d.ruins && r() < 0.008) {
        this.decor.push({ k: 'pillar', x: x + 0.5, z: z + 0.5, s: 0.8 + r() * 0.6, c: r() }); this.block[k] = 1;
      }
    }
  }
  heightAt(x, z) {
    const W = this.W, H = this.H;
    x = clamp(x, 0, W - 0.001); z = clamp(z, 0, H - 0.001);
    const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, hv = this.hv;
    const a = hv[this.vi(i, j)], b = hv[this.vi(i + 1, j)], c = hv[this.vi(i, j + 1)], d = hv[this.vi(i + 1, j + 1)];
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fz);
  }
  blocked(x, z) {
    const tx = Math.floor(x), tz = Math.floor(z);
    if (tx < 0 || tz < 0 || tx >= this.W || tz >= this.H) return true;
    return this.block[this.ti(tx, tz)] === 1;
  }
  buildMeshes() {
    const S = sharedGeo(), d = this.def, W = this.W, H = this.H, pal = d.pal;
    // ---- terreno ----
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array((W + 1) * (H + 1) * 3), col = new Float32Array((W + 1) * (H + 1) * 3), uv = new Float32Array((W + 1) * (H + 1) * 2);
    const C = (h) => new THREE.Color(h);
    const cg1 = C(pal.g1), cg2 = C(pal.g2), cp = C(pal.path), cc = C(pal.cliff), cs = C(pal.sand), tmp = new THREE.Color();
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
      const k = this.vi(i, j), h = this.hv[k];
      pos[k * 3] = i; pos[k * 3 + 1] = h; pos[k * 3 + 2] = j;
      uv[k * 2] = i; uv[k * 2 + 1] = j;
      // cor: média dos tiles vizinhos
      let wp = 0, wc = 0, ws = 0, n = 0;
      for (let dz = -1; dz <= 0; dz++) for (let dx = -1; dx <= 0; dx++) {
        const tx = clamp(i + dx, 0, W - 1), tz = clamp(j + dz, 0, H - 1), t = this.tile[this.ti(tx, tz)];
        if (t === T_PATH) wp++; else if (t === T_CLIFF) wc++; else if (t === T_SAND || t === T_WATER) ws++; n++;
      }
      const nz = fbm(i * 0.15, j * 0.15, this.seed + 2, 3);
      tmp.copy(cg1).lerp(cg2, clamp(nz * 1.6 - 0.3, 0, 1));
      if (d.water && pal.grass && h > 0.6) tmp.lerp(C(pal.grass), clamp((h - 0.6) * 2, 0, 0.9));
      tmp.lerp(cs, ws / n);
      tmp.lerp(cp, (wp / n) * 0.9);
      tmp.lerp(cc, Math.min(1, (wc / n) * 1.2));
      if (h > 2.2 && !d.cave) tmp.lerp(cc, clamp((h - 2.2) * 0.25, 0, 0.6));
      const v = 0.92 + hash2(i, j, this.seed) * 0.12;
      col[k * 3] = tmp.r * v; col[k * 3 + 1] = tmp.g * v; col[k * 3 + 2] = tmp.b * v;
    }
    const idx = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const a = this.vi(i, j), b = this.vi(i + 1, j), c = this.vi(i, j + 1), e = this.vi(i + 1, j + 1);
      idx.push(a, c, b, b, c, e);
    }
    geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const tmat = new THREE.MeshLambertMaterial({ vertexColors: true, map: S.groundTex });
    this.terrain = new THREE.Mesh(geo, tmat); this.terrain.receiveShadow = true; this.terrain.name = 'terrain';
    this.group.add(this.terrain);
    // chão externo (faixas ao redor do mapa, nunca por cima dele)
    const outerMat = new THREE.MeshLambertMaterial({ color: d.water ? '#3a8ac8' : shade(pal.cliff, -0.1) });
    const oy = d.water ? this.waterLevel - 0.05 : (d.cave ? 7 : 5);
    const E = 200;
    for (const [x0, z0, x1, z1] of [[-E, -E, W + E, 0], [-E, H, W + E, H + E], [-E, 0, 0, H], [W, 0, W + E, H]]) {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), outerMat);
      o.rotation.x = -Math.PI / 2; o.position.set((x0 + x1) / 2, oy, (z0 + z1) / 2); this.group.add(o);
    }
    // ---- água ----
    if (this.waterLevel > -50) {
      const wt = S.waterTex.clone(); wt.needsUpdate = true; wt.repeat.set(W / 6, H / 6);
      const wm = new THREE.MeshPhongMaterial({ color: d.water ? '#3fb0e8' : '#4aa8d8', transparent: true, opacity: 0.78, shininess: 90, specular: '#ffffff', map: wt });
      const water = new THREE.Mesh(new THREE.PlaneGeometry(W + 200, H + 200, 1, 1), wm);
      water.rotation.x = -Math.PI / 2; water.position.set(W / 2, this.waterLevel, H / 2); water.receiveShadow = true;
      this.group.add(water);
      this.updaters.push((t) => { wt.offset.set(t * 0.02, Math.sin(t * 0.3) * 0.05); water.position.y = this.waterLevel + Math.sin(t * 0.8) * 0.03; });
    }
    // ---- decoração ----
    const B = new Batcher(), rr = mulberry32(this.seed + 99);
    const trunk = lam('#8a5a32'), trunkD = lam('#5a3a22');
    for (const o of this.decor) {
      const y = this.heightAt(o.x, o.z), s = o.s || 1, ry = rr() * TAU;
      switch (o.k) {
        case 'round': {
          const leaf = ['#5ab84a', '#6cc85a', '#4aa84a', '#7ad06a'][Math.floor(o.c * 4)];
          B.add(S.cylT, trunk, o.x, y - 0.1, o.z, 0.16 * s, 1.3 * s, 0.16 * s, ry);
          B.add(S.ico, lam('#ffffff'), o.x, y + 1.7 * s, o.z, 1.0 * s, 0.9 * s, 1.0 * s, ry, leaf);
          B.add(S.ico, lam('#ffffff'), o.x + 0.45 * s, y + 1.35 * s, o.z + 0.2 * s, 0.65 * s, 0.6 * s, 0.65 * s, ry + 1, shade(leaf, 0.12));
          B.add(S.ico, lam('#ffffff'), o.x - 0.4 * s, y + 1.4 * s, o.z - 0.25 * s, 0.6 * s, 0.55 * s, 0.6 * s, ry + 2, shade(leaf, -0.08));
          if (this.def.id === 'prado' && o.c > 0.7) B.add(S.sph, lam('#ffffff'), o.x + 0.5 * s, y + 1.9 * s, o.z + 0.55 * s, 0.12, 0.12, 0.12, 0, '#ff5a5a');
          break;
        }
        case 'tall': {
          const leaf = ['#2f7a3a', '#3a8a42', '#28683a'][Math.floor(o.c * 3)];
          B.add(S.cylT, trunkD, o.x, y - 0.1, o.z, 0.22 * s, 2.2 * s, 0.22 * s, ry);
          B.add(S.dode, lam('#ffffff'), o.x, y + 2.6 * s, o.z, 1.2 * s, 1.3 * s, 1.2 * s, ry, leaf);
          B.add(S.dode, lam('#ffffff'), o.x + 0.3 * s, y + 3.5 * s, o.z, 0.8 * s, 0.9 * s, 0.8 * s, ry + 1, shade(leaf, 0.15));
          break;
        }
        case 'palm': {
          let px = o.x, py = y - 0.1; const lean = rr() * TAU;
          for (let i = 0; i < 4; i++) { B.add(S.cylT, lam('#b8875a'), px, py, o.z + i * 0.08 * Math.sin(lean), 0.13 * s, 0.75 * s, 0.13 * s, 0, null, 0, (i * 0.08)); px += Math.sin(i * 0.08) * 0.75 * s * 0.6; py += 0.72 * s; }
          for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + ry; B.add(S.cone, lam('#ffffff'), px + Math.cos(a) * 0.6 * s, py - 0.05, o.z + Math.sin(a) * 0.6 * s, 0.22 * s, 1.3 * s, 0.6 * s, -a + Math.PI / 2, '#4aa84a', 0, Math.PI / 2 + 0.35); }
          B.add(S.sph, lam('#6a4a2a'), px, py - 0.1, o.z, 0.16 * s, 0.16 * s, 0.16 * s);
          break;
        }
        case 'cactus': {
          const cc = lam('#5aa85a');
          B.add(S.cyl, cc, o.x, y - 0.1, o.z, 0.25 * s, 1.8 * s, 0.25 * s, ry);
          B.add(S.sph, cc, o.x, y + 1.7 * s, o.z, 0.25 * s, 0.25 * s, 0.25 * s);
          B.add(S.cyl, cc, o.x + 0.42 * s, y + 0.7 * s, o.z, 0.16 * s, 0.7 * s, 0.16 * s);
          B.add(S.cyl, cc, o.x + 0.25 * s, y + 0.75 * s, o.z, 0.14 * s, 0.25 * s, 0.14 * s, 0, null, 0, Math.PI / 2);
          if (o.c > 0.5) B.add(S.sph, lam('#ff8ab8'), o.x, y + 1.95 * s, o.z, 0.12, 0.1, 0.12);
          break;
        }
        case 'pine': {
          B.add(S.cyl, trunkD, o.x, y - 0.1, o.z, 0.15 * s, 0.8 * s, 0.15 * s);
          for (let i = 0; i < 3; i++) {
            B.add(S.cone, lam('#2f6a4a'), o.x, y + (0.6 + i * 0.7) * s, o.z, (1.1 - i * 0.28) * s, 1.1 * s, (1.1 - i * 0.28) * s, ry + i);
            B.add(S.cone, lam('#f4f8ff'), o.x, y + (0.95 + i * 0.7) * s, o.z, (0.75 - i * 0.2) * s, 0.75 * s, (0.75 - i * 0.2) * s, ry + i);
          }
          break;
        }
        case 'crystal': {
          const cc = ['#7fe0ff', '#c59bff', '#ff9ad6', '#9bffd0'][Math.floor(o.c * 4)];
          const cm = lam(cc, { emissive: cc, emissiveIntensity: 0.55, transparent: true, opacity: 0.9 });
          for (let i = 0; i < 4; i++) { const a = i * 1.7 + ry; B.add(S.oct, cm, o.x + Math.cos(a) * 0.3 * (i ? 1 : 0), y + 0.5 * s, o.z + Math.sin(a) * 0.3 * (i ? 1 : 0), 0.28 * s, (i ? 0.9 : 1.6) * s, 0.28 * s, a, null, (i ? 0.4 : 0) * Math.cos(a), (i ? 0.4 : 0) * Math.sin(a)); }
          if (this.lights.length < 6 && o.c > 0.75) { const pl = new THREE.PointLight(cc, 1.4, 9, 1.6); pl.position.set(o.x, y + 1.5, o.z); this.group.add(pl); this.lights.push(pl); }
          break;
        }
        case 'deadtree': {
          const dm = lam('#3a2a3a');
          B.add(S.cylT, dm, o.x, y - 0.1, o.z, 0.2 * s, 2 * s, 0.2 * s, ry);
          for (let i = 0; i < 3; i++) { const a = ry + i * 2.1; B.add(S.cylT, dm, o.x + Math.cos(a) * 0.35 * s, y + (1.3 + i * 0.25) * s, o.z + Math.sin(a) * 0.35 * s, 0.08 * s, 0.9 * s, 0.08 * s, -a, null, 0, 0.9); }
          break;
        }
        case 'rock': {
          const rc = this.def.cave ? '#6a6a8a' : this.def.id === 'pico' ? '#a8b4c4' : this.def.id === 'dunas' ? '#c8905a' : '#9a9a9a';
          B.add(S.dode, lam('#ffffff'), o.x, y + 0.2 * s, o.z, 0.8 * s, 0.6 * s, 0.7 * s, ry, rc);
          B.add(S.dode, lam('#ffffff'), o.x + 0.45 * s, y + 0.1, o.z + 0.3 * s, 0.4 * s, 0.35 * s, 0.4 * s, ry + 1, shade(rc, -0.1));
          break;
        }
        case 'pillar': {
          const pc = this.def.id === 'ruinas' ? '#6a5a7a' : '#d8b880';
          B.add(S.box, lam('#ffffff'), o.x, y - 0.1, o.z, 0.9, 0.25, 0.9, 0, shade(pc, -0.1));
          B.add(S.cyl, lam('#ffffff'), o.x, y + 0.1, o.z, 0.32, (1.2 + o.c * 2) * s, 0.32, ry, pc);
          if (o.c < 0.5) B.add(S.box, lam('#ffffff'), o.x + 0.7, y, o.z + 0.3, 0.6, 0.4, 0.5, ry, shade(pc, -0.15));
          break;
        }
        case 'house': {
          const g = new THREE.Group(); g.position.set(o.x + 0.5, y, o.z + 0.5); g.rotation.y = o.rot;
          const wall = new THREE.Mesh(S.box, lam('#f4e8d0')); wall.scale.set(4.4, 2.6, 4); wall.castShadow = wall.receiveShadow = true; g.add(wall);
          const beam = lam('#8a5a32');
          for (const sx of [-2.2, 2.2]) for (const sz of [-2, 2]) { const b = new THREE.Mesh(S.box, beam); b.scale.set(0.25, 2.6, 0.25); b.position.set(sx, 0, sz); g.add(b); }
          const roof = new THREE.Mesh(S.cone4, lam(o.c)); roof.scale.set(3.8, 2.2, 3.5); roof.position.y = 2.6; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
          const door = new THREE.Mesh(S.box, lam('#6a4a2a')); door.scale.set(0.9, 1.5, 0.1); door.position.set(0, 0, 2.02); g.add(door);
          for (const sx of [-1.4, 1.4]) { const w = new THREE.Mesh(S.box, lam('#9be6ff', { emissive: '#ffe8a0', emissiveIntensity: 0.25 })); w.scale.set(0.7, 0.7, 0.1); w.position.set(sx, 1.2, 2.02); g.add(w); }
          const ch = new THREE.Mesh(S.box, lam('#a87a5a')); ch.scale.set(0.5, 1.4, 0.5); ch.position.set(1.2, 3.2, -0.6); g.add(ch);
          this.group.add(g);
          break;
        }
        case 'fountain': {
          const g = new THREE.Group(); g.position.set(o.x, y, o.z);
          const base = new THREE.Mesh(S.cyl, lam('#c8c8d8')); base.scale.set(2.2, 0.5, 2.2); base.receiveShadow = true; g.add(base);
          const wat = new THREE.Mesh(S.cyl, new THREE.MeshPhongMaterial({ color: '#5ac8ff', transparent: true, opacity: 0.8, shininess: 80 })); wat.scale.set(1.9, 0.52, 1.9); g.add(wat);
          const col2 = new THREE.Mesh(S.cyl, lam('#d8d8e8')); col2.scale.set(0.3, 1.8, 0.3); g.add(col2);
          const top = new THREE.Mesh(S.cyl, lam('#c8c8d8')); top.scale.set(0.9, 0.2, 0.9); top.position.y = 1.4; g.add(top);
          const orb = new THREE.Mesh(S.sph, lam('#ffe8a0', { emissive: '#ffd36b', emissiveIntensity: 0.8 })); orb.scale.setScalar(0.35); orb.position.y = 2.1; g.add(orb);
          g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
          this.group.add(g);
          this.updaters.push((t) => { orb.position.y = 2.1 + Math.sin(t * 2) * 0.12; });
          this.fountainParticles = new Particles(this.group, 'fountain', { x: o.x, y: y + 1.6, z: o.z });
          break;
        }
        case 'lamp': {
          B.add(S.cyl, lam('#4a4a5a'), o.x, y, o.z, 0.07, 2, 0.07);
          B.add(S.sph, lam('#fff2b0', { emissive: '#ffd36b', emissiveIntensity: 0.9 }), o.x, y + 2.1, o.z, 0.22, 0.22, 0.22);
          break;
        }
      }
    }
    // flores e tufos (não bloqueiam)
    const flowers = pal.flowers;
    const fr = mulberry32(this.seed + 7);
    const nT = d.town ? 500 : 900;
    for (let i = 0; i < nT; i++) {
      const x = 2 + fr() * (W - 4), z = 2 + fr() * (H - 4), k = this.ti(Math.floor(x), Math.floor(z));
      if (this.tile[k] !== T_GRASS || this.block[k]) continue;
      const y = this.heightAt(x, z);
      if (flowers && fr() < 0.4) {
        const fc = flowers[Math.floor(fr() * flowers.length)];
        B.add(S.sph, lam('#ffffff', { emissive: d.id === 'bosque' ? fc : '#000000', emissiveIntensity: 0.4 }), x, y + 0.12, z, 0.1, 0.07, 0.1, 0, fc);
      } else if (!d.cave && d.id !== 'dunas' && d.id !== 'pico' && d.id !== 'ruinas') {
        B.add(S.cone, lam('#ffffff'), x, y - 0.02, z, 0.08, 0.3 + fr() * 0.2, 0.08, fr() * TAU, shade(pal.g2, -0.1 + fr() * 0.2), (fr() - 0.5) * 0.4);
      } else if (d.id === 'pico' && fr() < 0.3) {
        B.add(S.dode, lam('#ffffff'), x, y, z, 0.25, 0.12, 0.25, 0, '#ffffff');
      } else if (d.id === 'dunas' && fr() < 0.15) {
        B.add(S.dode, lam('#ffffff'), x, y, z, 0.12, 0.08, 0.12, 0, '#f4ecd8');
      }
    }
    B.build(this.group);
    // ---- portais ----
    this.portalMeshes = [];
    for (const p of this.portals) {
      const y = this.heightAt(p.x + 0.5, p.z + 0.5);
      const g = new THREE.Group(); g.position.set(p.x + 0.5, y, p.z + 0.5);
      const ring = new THREE.Mesh(S.torus, new THREE.MeshBasicMaterial({ color: '#8fe8ff', transparent: true, opacity: 0.9 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08; ring.scale.setScalar(0.9); g.add(ring);
      const ring2 = ring.clone(); ring2.scale.setScalar(0.55); g.add(ring2);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#8fe8ff', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      beam.position.y = 1.6; g.add(beam);
      this.group.add(g);
      const pp = new Particles(this.group, 'portal', { x: p.x + 0.5, y, z: p.z + 0.5 });
      this.portalMeshes.push({ g, ring, ring2, beam, pp });
      this.updaters.push((t) => { ring.rotation.z = t * 1.2; ring2.rotation.z = -t * 2; beam.material.opacity = 0.14 + Math.sin(t * 3) * 0.05; ring.position.y = 0.08 + Math.sin(t * 2) * 0.05; });
    }
    // ---- partículas ambientes ----
    if (d.particles) this.ambient = new Particles(this.group, d.particles, null);
    // ---- minimapa ----
    this.buildMinimap();
  }
  buildMinimap() {
    const W = this.W, H = this.H, c = makeCanvas(W * 3, H * 3), x = c.getContext('2d'), pal = this.def.pal;
    for (let z = 0; z < H; z++) for (let tx = 0; tx < W; tx++) {
      const k = this.ti(tx, z), t = this.tile[k], h = this.heightAt(tx + 0.5, z + 0.5);
      let col = t === T_PATH ? pal.path : t === T_WATER ? '#4aa8e8' : t === T_SAND ? pal.sand : t === T_CLIFF ? pal.cliff : pal.g1;
      if (this.block[k] && t !== T_WATER && t !== T_PATH) col = shade(col, -0.35);
      col = shade(col, clamp(h * 0.05, -0.2, 0.2));
      x.fillStyle = col; x.fillRect(tx * 3, z * 3, 3, 3);
    }
    this.minimap = c;
  }
  update(t, dt, focus) {
    for (const u of this.updaters) u(t, dt);
    if (this.ambient) this.ambient.update(t, dt, focus);
    if (this.fountainParticles) this.fountainParticles.update(t, dt, focus);
    for (const pm of this.portalMeshes) pm.pp.update(t, dt, focus);
  }
  dispose() {
    this.group.traverse((o) => {
      if (o.geometry && !Object.values(SHARED).includes(o.geometry)) o.geometry.dispose();
      if (o.material && !Object.values(MATS).includes(o.material)) { if (o.material.map && !Object.values(SHARED).includes(o.material.map)) o.material.map.dispose(); o.material.dispose(); }
    });
  }
  // ---- A* ----
  findPath(sx, sz, tx, tz, maxIter = 6000) {
    const W = this.W, H = this.H;
    sx = Math.floor(sx); sz = Math.floor(sz); tx = Math.floor(tx); tz = Math.floor(tz);
    if (tx < 0 || tz < 0 || tx >= W || tz >= H) return null;
    if (this.block[this.ti(tx, tz)]) {
      // procura o tile livre mais próximo do destino
      let best = null, bd = 1e9;
      for (let r = 1; r < 5 && !best; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        const nx = tx + dx, nz = tz + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H || this.block[this.ti(nx, nz)]) continue;
        const dd = Math.hypot(dx, dz) + Math.hypot(nx - sx, nz - sz) * 0.01; if (dd < bd) { bd = dd; best = [nx, nz]; }
      }
      if (!best) return null; [tx, tz] = best;
    }
    const start = this.ti(sx, sz), goal = this.ti(tx, tz);
    if (start === goal) return [[tx + 0.5, tz + 0.5]];
    const g = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), closed = new Uint8Array(W * H);
    const open = [start]; g[start] = 0;
    const hfn = (k) => { const x = k % W, z = (k / W) | 0; const dx = Math.abs(x - tx), dz = Math.abs(z - tz); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    const f = new Float32Array(W * H).fill(1e9); f[start] = hfn(start);
    let it = 0;
    while (open.length && it++ < maxIter) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i;
      const k = open[bi]; open[bi] = open[open.length - 1]; open.pop();
      if (k === goal) break;
      closed[k] = 1;
      const x = k % W, z = (k / W) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
        const nk = this.ti(nx, nz); if (closed[nk] || this.block[nk]) continue;
        if (dx && dz && (this.block[this.ti(x + dx, z)] || this.block[this.ti(x, z + dz)])) continue;
        const ng = g[k] + (dx && dz ? 1.414 : 1);
        if (ng < g[nk]) { if (g[nk] === 1e9) open.push(nk); g[nk] = ng; f[nk] = ng + hfn(nk); from[nk] = k; }
      }
    }
    if (from[goal] === -1) return null;
    const path = []; let k = goal;
    while (k !== start && k !== -1) { path.push([(k % W) + 0.5, ((k / W) | 0) + 0.5]); k = from[k]; }
    path.reverse();
    return this.smoothPath(sx + 0.5, sz + 0.5, path);
  }
  lineFree(x1, z1, x2, z2) {
    const d = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(d * 3);
    for (let i = 1; i <= n; i++) { const t = i / n; if (this.blocked(lerp(x1, x2, t), lerp(z1, z2, t))) return false; }
    return true;
  }
  smoothPath(sx, sz, path) {
    if (path.length < 3) return path;
    const out = []; let cx = sx, cz = sz, i = 0;
    while (i < path.length) {
      let j = path.length - 1;
      while (j > i && !this.lineFree(cx, cz, path[j][0], path[j][1])) j--;
      out.push(path[j]); cx = path[j][0]; cz = path[j][1]; i = j + 1;
    }
    return out;
  }
  randomSpawn(avoid, minDist = 0) {
    for (let tries = 0; tries < 40; tries++) {
      const k = this.spawnTiles[Math.floor(Math.random() * this.spawnTiles.length)];
      const x = (k % this.W) + 0.5, z = ((k / this.W) | 0) + 0.5;
      if (this.block[k]) continue;
      if (avoid && Math.hypot(avoid.x - x, avoid.z - z) < minDist) continue;
      return { x, z };
    }
    const k = this.spawnTiles[0]; return { x: (k % this.W) + 0.5, z: ((k / this.W) | 0) + 0.5 };
  }
}

// ---------------- Partículas ----------------
const PART_CFG = {
  butterflies: { n: 40, colors: ['#ff8fb8', '#fff27a', '#ffffff', '#9be6ff'], size: 0.28, box: [26, 3, 26], y0: 0.6, add: false },
  fireflies: { n: 90, colors: ['#fff27a', '#d8ff7a'], size: 0.22, box: [28, 4, 28], y0: 0.4, add: true },
  petals: { n: 60, colors: ['#ffb3d0', '#ffffff', '#ffd0e0'], size: 0.2, box: [28, 8, 28], y0: 0, add: false },
  bubbles: { n: 50, colors: ['#e0f8ff', '#ffffff'], size: 0.18, box: [30, 6, 30], y0: 0, add: true },
  sand: { n: 140, colors: ['#ffe0a8', '#f0c27a'], size: 0.12, box: [30, 4, 30], y0: 0.2, add: false },
  sparkles: { n: 90, colors: ['#7fe0ff', '#ff9ad6', '#c59bff'], size: 0.2, box: [26, 5, 26], y0: 0.3, add: true },
  snow: { n: 260, colors: ['#ffffff'], size: 0.18, box: [30, 12, 30], y0: 0, add: false },
  embers: { n: 120, colors: ['#ff6a3a', '#b07cff', '#ff4a8a'], size: 0.16, box: [28, 8, 28], y0: 0, add: true },
  portal: { n: 26, colors: ['#8fe8ff', '#ffffff'], size: 0.18, local: true, add: true },
  fountain: { n: 40, colors: ['#bfefff', '#ffffff'], size: 0.14, local: true, add: true },
};
class Particles {
  constructor(parent, kind, origin) {
    const cfg = PART_CFG[kind]; this.cfg = cfg; this.kind = kind; this.origin = origin; this.center = { x: 0, z: 0 }; this.baseY = 0;
    const n = cfg.n; this.n = n;
    this.pos = new Float32Array(n * 3); this.vel = new Float32Array(n * 3); this.ph = new Float32Array(n);
    const col = new Float32Array(n * 3), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      c.set(pick(cfg.colors)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      this.reset(i, true); this.ph[i] = Math.random() * 100;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.mat = new THREE.PointsMaterial({ size: cfg.size, map: sharedGeo().dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: cfg.add ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false;
    parent.add(this.points);
  }
  reset(i, init) {
    const cfg = this.cfg, p = this.pos, v = this.vel, k = i * 3;
    if (cfg.local) {
      const o = this.origin;
      if (this.kind === 'portal') { const a = Math.random() * TAU, r = 0.3 + Math.random() * 0.6; p[k] = o.x + Math.cos(a) * r; p[k + 1] = o.y + (init ? Math.random() * 3 : 0); p[k + 2] = o.z + Math.sin(a) * r; v[k] = 0; v[k + 1] = 0.8 + Math.random(); v[k + 2] = 0; }
      else { p[k] = o.x; p[k + 1] = o.y; p[k + 2] = o.z; const a = Math.random() * TAU; v[k] = Math.cos(a) * 0.6; v[k + 1] = 2 + Math.random(); v[k + 2] = Math.sin(a) * 0.6; }
      return;
    }
    const [bx, by, bz] = cfg.box;
    p[k] = this.center.x + (Math.random() - 0.5) * bx; p[k + 2] = this.center.z + (Math.random() - 0.5) * bz;
    p[k + 1] = (this.baseY || 0) + cfg.y0 + Math.random() * by;
    v[k] = (Math.random() - 0.5) * 0.5; v[k + 1] = 0; v[k + 2] = (Math.random() - 0.5) * 0.5;
    if (this.kind === 'snow') { v[k + 1] = -0.8 - Math.random() * 0.6; v[k] = 0.3; }
    if (this.kind === 'petals') { v[k + 1] = -0.4 - Math.random() * 0.3; v[k] = 0.4; }
    if (this.kind === 'embers' || this.kind === 'bubbles') v[k + 1] = 0.3 + Math.random() * 0.5;
    if (this.kind === 'sand') { v[k] = 2 + Math.random() * 2; v[k + 2] = 0.3; }
  }
  update(t, dt, focus) {
    const cfg = this.cfg, p = this.pos, v = this.vel;
    if (!cfg.local && focus) { this.center.x = focus.x; this.center.z = focus.z; this.baseY = focus.y; }
    for (let i = 0; i < this.n; i++) {
      const k = i * 3, ph = this.ph[i];
      if (cfg.local) {
        if (this.kind === 'fountain') v[k + 1] -= 6 * dt;
        p[k] += v[k] * dt; p[k + 1] += v[k + 1] * dt; p[k + 2] += v[k + 2] * dt;
        if ((this.kind === 'portal' && p[k + 1] > this.origin.y + 3.2) || (this.kind === 'fountain' && p[k + 1] < this.origin.y - 1)) this.reset(i);
        continue;
      }
      let vx = v[k], vy = v[k + 1], vz = v[k + 2];
      if (this.kind === 'butterflies') { vx = Math.sin(t * 0.7 + ph) * 0.9; vz = Math.cos(t * 0.5 + ph * 1.3) * 0.9; vy = Math.sin(t * 6 + ph) * 0.8; }
      if (this.kind === 'fireflies' || this.kind === 'sparkles') { vx = Math.sin(t * 0.4 + ph) * 0.3; vz = Math.cos(t * 0.3 + ph) * 0.3; vy = Math.sin(t * 0.8 + ph) * 0.2; }
      if (this.kind === 'snow' || this.kind === 'petals') vx += Math.sin(t + ph) * 0.4;
      p[k] += vx * dt; p[k + 1] += vy * dt; p[k + 2] += vz * dt;
      const [bx, by, bz] = cfg.box, base = (this.baseY || 0) + cfg.y0;
      if (p[k] < this.center.x - bx / 2) p[k] += bx; if (p[k] > this.center.x + bx / 2) p[k] -= bx;
      if (p[k + 2] < this.center.z - bz / 2) p[k + 2] += bz; if (p[k + 2] > this.center.z + bz / 2) p[k + 2] -= bz;
      if (p[k + 1] < base - 1) p[k + 1] += by + 1; if (p[k + 1] > base + by) p[k + 1] -= by + 1;
    }
    if (this.kind === 'fireflies' || this.kind === 'sparkles') this.mat.opacity = 0.7 + Math.sin(t * 3) * 0.3;
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}
