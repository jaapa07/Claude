import Phaser from 'phaser';
import { rng } from '../util/rng';
import { drawGlyph } from './font';
import { W, H } from '../config';

// Toda a arte do protótipo é gerada por código (pixel art original, sem assets de terceiros).

type P = (c: string, x: number, y: number, w?: number, h?: number) => void;

export const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const m = (v: number) => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  const r = m((n >> 16) & 255), g = m((n >> 8) & 255), b = m(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
};

function sheet(scene: Phaser.Scene, key: string, fw: number, fh: number, names: string[],
  draw: (p: P, name: string, i: number, ctx: CanvasRenderingContext2D, ox: number) => void) {
  const tex = scene.textures.createCanvas(key, fw * names.length, fh)!;
  const ctx = tex.getContext();
  names.forEach((n, i) => {
    const ox = i * fw;
    const p: P = (c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(ox + x), Math.round(y), Math.round(w), Math.round(h)); };
    draw(p, n, i, ctx, ox);
    tex.add(n, 0, ox, 0, fw, fh);
  });
  tex.refresh();
  return tex;
}

function single(scene: Phaser.Scene, key: string, w: number, h: number, draw: (p: P, ctx: CanvasRenderingContext2D) => void) {
  const tex = scene.textures.createCanvas(key, w, h)!;
  const ctx = tex.getContext();
  const p: P = (c, x, y, ww = 1, hh = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  draw(p, ctx);
  tex.refresh();
  return tex;
}

function disc(p: P, cx: number, cy: number, r: number, c: string, jag = 0, R: () => number = Math.random) {
  for (let y = -r - 1; y <= r + 1; y++)
    for (let x = -r - 1; x <= r + 1; x++) {
      const rr = r + (jag ? (R() - 0.5) * jag : 0);
      if (x * x + y * y <= rr * rr) p(c, cx + x, cy + y);
    }
}

// ---------------------------------------------------------------- humanos
export interface HPal {
  skin: string; hair: string; head: string; headC: string; vest: string; pants: string; boots: string; gun: string;
  glasses?: boolean; beard?: boolean; freckles?: boolean; mustache?: boolean; medals?: boolean; jetpack?: boolean;
}

export const CHARS_DEF: { key: string; name: string; quote: string; pal: HPal }[] = [
  { key: 'p0', name: 'CABO BRASA', quote: 'TA LIBERADO!', pal: { skin: '#f0b088', hair: '#3a2410', head: 'band', headC: '#d8282a', vest: '#4a7a30', pants: '#7a6a40', boots: '#2a1a10', gun: '#383840' } },
  { key: 'p1', name: 'SARGENTO ONIX', quote: 'PROXIMO!', pal: { skin: '#c88860', hair: '#1a1a1a', head: 'capback', headC: '#2a5ab0', vest: '#5a5a3a', pants: '#4a4a50', boots: '#1a1a1a', gun: '#383840', glasses: true, beard: true } },
  { key: 'p2', name: 'TENENTE JADE', quote: 'MUITO FACIL.', pal: { skin: '#f8c8a0', hair: '#a03020', head: 'ponytail', headC: '#a03020', vest: '#2a8a7a', pants: '#5a4a3a', boots: '#2a1a10', gun: '#383840' } },
  { key: 'p3', name: 'RECRUTA PIPA', quote: 'EU CONSEGUI?!', pal: { skin: '#f0b890', hair: '#c08030', head: 'bighelmet', headC: '#6a8a3a', vest: '#8a7a40', pants: '#6a5a3a', boots: '#2a1a10', gun: '#383840', freckles: true } },
];

const SOLDIER: HPal = { skin: '#e0a070', hair: '#2a1a10', head: 'helmet', headC: '#9a5a24', vest: '#b0782c', pants: '#6a4a26', boots: '#2a1a10', gun: '#2a2a2a' };
const GRENADIER: HPal = { ...SOLDIER, headC: '#5a6a2a', vest: '#8a6a3a' };
const HUNTER: HPal = { skin: '#a07050', hair: '#111111', head: 'visor', headC: '#3a3a44', vest: '#2a2a34', pants: '#1a1a22', boots: '#101010', gun: '#606068', jetpack: true };
const CRAVO: HPal = { skin: '#e8b080', hair: '#3a2a1a', head: 'officer', headC: '#6a2a6a', vest: '#7a3a7a', pants: '#3a1a3a', boots: '#101010', gun: '#2a2a2a', mustache: true, medals: true };

export const LEGS = ['stand', 'run0', 'run1', 'run2', 'run3', 'jump', 'crouch'];
export const ARMS = ['fwd', 'up', 'down', 'throw', 'knife'];
const SPECIAL = ['surrender', 'flee0', 'flee1', 'dead0', 'dead1', 'victory'];

function drawLegs(p: P, pal: HPal, legs: string) {
  const L = (x: number, top: number, bootY: number) => { p(pal.pants, x, top, 3, bootY - top); p(pal.boots, x, bootY, 4, 2); };
  switch (legs) {
    case 'run0': L(7, 18, 26); L(14, 18, 26); break;
    case 'run1': L(10, 18, 26); L(12, 18, 24); break;
    case 'run2': L(7, 18, 24); L(14, 18, 26); break;
    case 'run3': L(10, 18, 24); L(12, 18, 26); break;
    case 'jump': L(8, 18, 23); L(13, 18, 22); break;
    case 'crouch':
      p(pal.pants, 7, 23, 3, 3); p(pal.pants, 10, 23, 6, 2); p(pal.pants, 14, 24, 3, 2);
      p(pal.boots, 6, 26, 4, 2); p(pal.boots, 14, 26, 4, 2); break;
    default: L(9, 18, 26); L(12, 18, 26);
  }
}

function drawHead(p: P, pal: HPal, dy: number, mouthOpen = false) {
  const s = pal.skin;
  p(s, 9, 4 + dy, 6, 6);
  p(shade(s, 0.8), 10, 7 + dy, 1, 1);
  p('#000000', 13, 6 + dy);
  if (mouthOpen) p('#401010', 13, 8 + dy, 2, 1);
  switch (pal.head) {
    case 'band':
      p(pal.hair, 9, 2 + dy, 6, 2); p(pal.hair, 8, 3 + dy, 1, 3); p(pal.hair, 10, 1 + dy, 1, 1); p(pal.hair, 13, 1 + dy, 1, 1);
      p(pal.headC, 9, 4 + dy, 6, 1); p(pal.headC, 7, 5 + dy, 2, 1); p(pal.headC, 6, 6 + dy, 1, 1); break;
    case 'helmet':
      p(pal.headC, 8, 2 + dy, 8, 3); p(shade(pal.headC, 1.3), 10, 2 + dy, 3, 1); p(shade(pal.headC, 0.7), 8, 5 + dy, 8, 1); break;
    case 'capback':
      p(pal.headC, 9, 2 + dy, 6, 2); p(pal.headC, 6, 4 + dy, 4, 1); p(pal.hair, 9, 4 + dy, 1, 2); break;
    case 'ponytail':
      p(pal.hair, 9, 2 + dy, 6, 3); p(pal.hair, 8, 3 + dy, 1, 3); p(pal.hair, 6, 4 + dy, 2, 2); p(pal.hair, 5, 6 + dy, 2, 3); break;
    case 'bighelmet':
      p(pal.headC, 7, 1 + dy, 10, 4); p(shade(pal.headC, 1.3), 9, 1 + dy, 4, 1); p(shade(pal.headC, 0.7), 7, 5 + dy, 10, 1); break;
    case 'visor':
      p(pal.headC, 8, 2 + dy, 8, 4); p('#ff3030', 12, 5 + dy, 4, 2); p('#ffa0a0', 14, 5 + dy, 1, 1); break;
    case 'officer':
      p(pal.headC, 8, 1 + dy, 8, 3); p('#202020', 12, 4 + dy, 5, 1); p('#e0c040', 11, 2 + dy, 2, 1); break;
    case 'bald':
      p(shade(s, 1.15), 10, 3 + dy, 4, 1); p(s, 9, 3 + dy, 6, 1); p(pal.hair, 9, 5 + dy, 1, 2); break;
  }
  if (pal.glasses) p('#101010', 11, 6 + dy, 5, 1);
  if (pal.beard) p(pal.hair, 10, 8 + dy, 5, 2);
  if (pal.freckles) { p('#c07050', 12, 7 + dy); p('#c07050', 14, 7 + dy); }
  if (pal.mustache) p(pal.hair, 12, 8 + dy, 4, 1);
}

function drawHuman(p: P, pal: HPal, legs: string, arms: string, special?: string) {
  if (special === 'dead1') {
    p(pal.pants, 14, 23, 8, 3); p(pal.boots, 21, 22, 2, 4); p(pal.vest, 6, 22, 8, 5);
    p(pal.skin, 1, 22, 5, 5); p(pal.headC, 0, 22, 2, 5); p('#000', 3, 23); return;
  }
  if (special === 'dead0') {
    p(pal.pants, 12, 19, 3, 6); p(pal.pants, 15, 20, 3, 5); p(pal.boots, 12, 25, 3, 2); p(pal.boots, 16, 25, 3, 2);
    p(pal.vest, 7, 13, 7, 7); p(pal.skin, 3, 9, 6, 6); p(pal.headC, 2, 8, 6, 2); p('#000', 5, 11);
    p(pal.vest, 13, 10, 2, 4); p(pal.skin, 14, 8, 2, 2); return;
  }
  const dy = legs === 'crouch' ? 7 : 0;
  if (pal.jetpack) { p('#505058', 5, 10 + dy, 4, 9); p('#ff8020', 5, 19 + dy, 4, 2); p('#808088', 6, 11 + dy, 1, 6); }
  drawLegs(p, pal, legs);
  p(pal.vest, 9, 10 + dy, 7, 8);
  p(shade(pal.vest, 1.25), 10, 11 + dy, 1, 5);
  p(shade(pal.vest, 0.6), 9, 17 + dy, 7, 1);
  if (pal.medals) { p('#e0c040', 13, 12 + dy); p('#d04040', 14, 12 + dy); }
  const flee = special === 'flee0' || special === 'flee1';
  drawHead(p, pal, dy, flee || special === 'surrender');
  if (special === 'surrender') {
    p(pal.vest, 7, 4, 2, 7); p(pal.skin, 7, 2, 2, 2); p(pal.vest, 15, 4, 2, 7); p(pal.skin, 15, 2, 2, 2); return;
  }
  if (flee) {
    if (special === 'flee0') { p(pal.vest, 8, 5, 2, 6); p(pal.skin, 8, 3, 2, 2); p(pal.vest, 15, 9, 3, 2); p(pal.skin, 18, 8, 2, 2); }
    else { p(pal.vest, 15, 4, 2, 7); p(pal.skin, 15, 2, 2, 2); p(pal.vest, 6, 10, 3, 2); p(pal.skin, 4, 10, 2, 2); }
    return;
  }
  if (special === 'victory') { p(pal.vest, 13, 3, 2, 8); p(pal.skin, 13, 1, 3, 3); p(pal.gun, 6, 12, 7, 2); return; }
  switch (arms) {
    case 'up':
      p(pal.vest, 12, 7 + dy, 2, 5); p(pal.skin, 12, 5 + dy, 2, 2); p(pal.gun, 12, dy, 2, 6); p(shade(pal.gun, 1.6), 12, 1 + dy, 1, 3); break;
    case 'down':
      p(pal.vest, 12, 14 + dy, 2, 4); p(pal.skin, 12, 18 + dy, 2, 2); p(pal.gun, 12, 19 + dy, 2, 7); break;
    case 'throw':
      p(pal.vest, 6, 8 + dy, 3, 3); p(pal.skin, 5, 6 + dy, 2, 2); p(pal.gun, 8, 13 + dy, 6, 1); break;
    case 'knife':
      p(pal.vest, 12, 13 + dy, 5, 2); p(pal.skin, 17, 13 + dy, 2, 2); p('#d8d8e0', 19, 13 + dy, 4, 1); p('#909098', 19, 14 + dy, 1, 1); break;
    default:
      p(pal.vest, 12, 12 + dy, 4, 2); p(pal.skin, 16, 12 + dy, 2, 2);
      p(pal.gun, 15, 11 + dy, 8, 2); p(pal.gun, 17, 13 + dy, 1, 2); p(shade(pal.gun, 1.6), 16, 11 + dy, 3, 1);
  }
}

function humanSheet(scene: Phaser.Scene, key: string, pal: HPal) {
  const names: string[] = [];
  for (const l of LEGS) for (const a of ARMS) names.push(`${l}_${a}`);
  names.push(...SPECIAL);
  sheet(scene, key, 24, 28, names, (p, n) => {
    if (SPECIAL.includes(n)) {
      const legs = n.startsWith('flee') ? (n === 'flee0' ? 'run0' : 'run2') : 'stand';
      drawHuman(p, pal, legs, 'fwd', n);
    } else {
      const [l, a] = n.split('_');
      drawHuman(p, pal, l, a);
    }
  });
}

function hostageSheet(scene: Phaser.Scene) {
  const skin = '#e8b090', hair = '#6a4020', pants = '#3a4a8a', rope = '#c8a060';
  sheet(scene, 'hostage', 24, 28, ['tied', 'thanks', 'salute', 'run0', 'run1'], (p, n) => {
    if (n === 'tied') {
      p(pants, 6, 22, 12, 4); p(shade(pants, 0.7), 5, 25, 4, 3); p(shade(pants, 0.7), 15, 25, 4, 3);
      p(skin, 4, 26, 2, 2); p(skin, 18, 26, 2, 2);
      p(skin, 8, 13, 8, 9); p(shade(skin, 0.85), 8, 13, 1, 9);
      p(skin, 7, 13, 1, 4); p(skin, 16, 13, 1, 4);
      p(rope, 7, 15, 10, 1); p(rope, 7, 18, 10, 1); p(shade(rope, 0.7), 8, 16, 1, 2);
      p(skin, 9, 6, 6, 6); p(hair, 9, 5, 6, 2); p(hair, 8, 6, 1, 4); p(hair, 10, 10, 5, 3);
      p('#000', 11, 8); p('#000', 13, 8); p('#80c0ff', 13, 9);
      return;
    }
    const legsRun = n === 'run0' ? [[7, 18], [14, 18]] : n === 'run1' ? [[10, 18], [12, 16]] : [[9, 18], [12, 18]];
    legsRun.forEach(([x, top]) => { p(pants, x, top, 3, 26 - top); p(skin, x, 26, 3, 2); });
    p(skin, 8, 10, 8, 8); p(shade(skin, 0.85), 8, 10, 1, 8);
    p(pants, 8, 17, 8, 1);
    p(skin, 9, 3, 6, 6); p(hair, 9, 2, 6, 2); p(hair, 8, 3, 1, 4); p(hair, 10, 7, 5, 3);
    p('#000', 13, 5);
    if (n === 'thanks') { p('#401010', 13, 7); p(skin, 6, 3, 2, 7); p(skin, 16, 3, 2, 7); }
    else if (n === 'salute') { p(skin, 14, 3, 3, 2); p(skin, 13, 5, 2, 6); p(skin, 7, 11, 2, 6); }
    else { p(skin, 6, 5, 2, 6); p(skin, 16, 9, 3, 2); p('#401010', 13, 7); }
  });
}

// ---------------------------------------------------------------- tudo
export function makeArt(scene: Phaser.Scene) {
  const R = rng(7);

  CHARS_DEF.forEach((c) => humanSheet(scene, c.key, c.pal));
  humanSheet(scene, 'soldier', SOLDIER);
  humanSheet(scene, 'grenadier', GRENADIER);
  humanSheet(scene, 'hunter', HUNTER);
  humanSheet(scene, 'cravo', CRAVO);
  humanSheet(scene, 'cravo2', { ...CRAVO, head: 'bald' });
  hostageSheet(scene);

  // poste do refém
  single(scene, 'pole', 4, 30, (p) => { p('#6a4a2a', 0, 0, 4, 30); p('#8a6a3a', 1, 0, 1, 30); p('#4a3018', 0, 0, 4, 2); });

  // ícones (profissões e HUD)
  sheet(scene, 'icons', 9, 9, ['medico', 'mecanico', 'cozinheiro', 'engenheiro', 'fotografo', 'cao', 'reporter', 'star', 'biruta', 'skull'], (p, n, i, ctx, ox) => {
    switch (n) {
      case 'medico': p('#ffffff', 0, 0, 9, 9); p('#e02020', 3, 1, 3, 7); p('#e02020', 1, 3, 7, 3); break;
      case 'mecanico': for (let k = 0; k < 6; k++) p('#c0c0c8', 1 + k, 7 - k, 2, 1); p('#c0c0c8', 6, 0, 3, 2); p('#c0c0c8', 7, 2, 2, 1); p('#000', 7, 1); break;
      case 'cozinheiro': p('#ffffff', 2, 4, 5, 3); p('#ffffff', 1, 2, 3, 3); p('#ffffff', 5, 2, 3, 3); p('#ffffff', 3, 1, 3, 3); p('#c0c0c0', 2, 7, 5, 1); break;
      case 'engenheiro': p('#f0c020', 2, 3, 5, 3); p('#f0c020', 1, 6, 7, 1); p('#c09010', 4, 2, 1, 2); break;
      case 'fotografo': p('#303030', 1, 3, 7, 5); p('#303030', 2, 2, 2, 1); p('#80c0ff', 3, 4, 3, 3); p('#ffffff', 4, 4); break;
      case 'cao': p('#a06030', 3, 5, 3, 3); p('#a06030', 1, 3, 2, 2); p('#a06030', 3, 1, 2, 2); p('#a06030', 6, 3, 2, 2); break;
      case 'reporter': p('#909090', 3, 1, 3, 4); p('#606060', 4, 5, 1, 3); p('#606060', 2, 7, 5, 1); p('#c0c0c0', 3, 1, 1, 1); break;
      case 'star': drawGlyph(ctx, '$', ox + 2, 1, '#ffe040'); break;
      case 'biruta': p('#888888', 0, 0, 1, 9); p('#e03020', 1, 1, 2, 3); p('#ffffff', 3, 1, 2, 3); p('#e03020', 5, 2, 2, 2); p('#ffffff', 7, 2, 2, 1); break;
      case 'skull': p('#ffffff', 2, 1, 5, 5); p('#000', 3, 3); p('#000', 5, 3); p('#ffffff', 3, 6, 3, 2); break;
    }
  });

  // caixas de arma
  const crateCol: Record<string, string> = { M: '#e03030', E: '#f08020', F: '#e05010', R: '#3070e0', S: '#a050e0', L: '#20b0c0', G: '#309030' };
  sheet(scene, 'crate', 14, 14, Object.keys(crateCol), (p, n, i, ctx, ox) => {
    p('#5a3a14', 0, 0, 14, 14); p('#a0702c', 1, 1, 12, 12); p('#c08a40', 1, 1, 12, 1);
    p('#f0e0b0', 3, 2, 8, 10);
    drawGlyph(ctx, n, ox + 4, 3, crateCol[n]);
    if (n === 'G') { p('#309030', 10, 1, 3, 1); p('#309030', 11, 0, 1, 3); }
  });

  // itens
  sheet(scene, 'items', 12, 12, ['coin', 'apple', 'banana', 'melon', 'fish', 'chicken', 'medal', 'crown', 'vest', 'crab', 'hammer', 'helmet', 'sack'], (p, n) => {
    switch (n) {
      case 'coin': disc(p, 6, 6, 4, '#c09010'); disc(p, 6, 6, 3, '#f0c030'); p('#fff0a0', 5, 4, 1, 3); break;
      case 'apple': disc(p, 6, 7, 4, '#d02020'); p('#ff8080', 4, 5, 1, 2); p('#5a3a14', 6, 1, 1, 3); p('#40a030', 7, 2, 2, 1); break;
      case 'banana': for (let k = 0; k < 8; k++) p('#f0d020', 2 + k, 8 - Math.round(Math.sin(k / 7 * Math.PI) * 4), 2, 2); p('#6a5010', 9, 3); break;
      case 'melon': disc(p, 6, 7, 5, '#30a030'); disc(p, 6, 7, 4, '#f04040'); p('#000', 5, 6); p('#000', 7, 8); p('#80ff80', 2, 7, 1, 1); break;
      case 'fish': p('#6080a0', 2, 4, 7, 4); p('#a0c0e0', 3, 4, 5, 1); p('#6080a0', 9, 3, 2, 6); p('#000', 3, 5); break;
      case 'chicken': disc(p, 5, 5, 3, '#c07030'); p('#e0a060', 4, 3, 2, 1); p('#f0f0e0', 7, 7, 2, 3); p('#f0f0e0', 9, 9, 2, 2); break;
      case 'medal': p('#3050c0', 4, 0, 4, 4); disc(p, 6, 7, 3, '#e0b020'); p('#fff0a0', 5, 6); break;
      case 'crown': p('#e0b020', 2, 5, 8, 4); p('#e0b020', 2, 2, 2, 3); p('#e0b020', 5, 1, 2, 4); p('#e0b020', 8, 2, 2, 3); p('#e03030', 5, 6, 2, 2); break;
      case 'vest': p('#3a6a2a', 2, 2, 8, 9); p('#2a4a1a', 5, 2, 2, 9); p('#ffffff', 3, 4, 2, 2); p('#e02020', 3, 4, 1, 1); break;
      case 'crab': disc(p, 6, 7, 3, '#e05020'); p('#e05020', 1, 4, 2, 2); p('#e05020', 9, 4, 2, 2); p('#000', 5, 5); p('#000', 7, 5); break;
      case 'hammer': p('#7a5a3a', 5, 4, 2, 8); p('#a0a0a8', 1, 1, 10, 4); p('#d0d0d8', 1, 1, 10, 1); break;
      case 'helmet': p('#6a2a6a', 2, 4, 8, 4); p('#202020', 6, 8, 5, 1); p('#e0c040', 5, 5, 2, 1); break;
      case 'sack': disc(p, 6, 7, 4, '#c0a060'); p('#8a6a3a', 5, 1, 2, 3); p('#8a6a3a', 4, 6, 4, 1); break;
    }
  });

  // projéteis
  single(scene, 'bullet', 6, 2, (p) => { p('#fff8c0', 0, 0, 6, 2); p('#ffd040', 0, 0, 2, 2); });
  single(scene, 'ebullet', 5, 5, (p) => { disc(p, 2, 2, 2, '#ff6020'); p('#fff0a0', 2, 2); });
  single(scene, 'rocket', 10, 4, (p) => { p('#a0a0a8', 2, 1, 7, 2); p('#e03020', 8, 1, 2, 2); p('#606068', 2, 0, 2, 4); p('#ffd040', 0, 1, 2, 2); });
  single(scene, 'laser', 14, 2, (p) => { p('#60e0ff', 0, 0, 14, 2); p('#ffffff', 2, 0, 10, 1); });
  single(scene, 'shard', 3, 3, (p) => { p('#e0a0ff', 0, 0, 3, 3); p('#ffffff', 1, 1); });
  single(scene, 'grenade', 5, 5, (p) => { disc(p, 2, 2, 2, '#3a5a2a'); p('#a0a0a0', 2, 0); });
  single(scene, 'shell', 6, 6, (p) => { disc(p, 3, 3, 2, '#303030'); p('#808080', 2, 2); });
  single(scene, 'bubble', 7, 7, (p) => { disc(p, 3, 3, 3, '#a0e0ff'); disc(p, 3, 3, 2, '#5090c0'); p('#ffffff', 2, 2); });
  single(scene, 'sludge', 10, 8, (p) => { disc(p, 5, 4, 3, '#5a7a20', 1.5, R); p('#a0c040', 4, 2, 2, 1); });
  single(scene, 'puddle', 24, 5, (p) => { p('#4a6a18', 2, 1, 20, 3); p('#6a8a28', 0, 2, 24, 2); p('#a0c040', 5, 1, 4, 1); p('#a0c040', 14, 2, 3, 1); });
  single(scene, 'drop', 1, 5, (p) => p('#a0c0ff', 0, 0, 1, 5));
  single(scene, 'excl', 7, 10, (p, ctx) => { p('#000', 0, 0, 7, 9); p('#ffffff', 1, 1, 5, 7); p('#e02020', 3, 2, 1, 3); p('#e02020', 3, 6); p('#ffffff', 2, 8, 2, 2); });
  single(scene, 'parachute', 22, 16, (p) => {
    for (let y = 0; y < 6; y++) p(y % 2 ? '#e0e0d0' : '#c04030', 6 - y, y, 10 + y * 2, 1);
    p('#c04030', 0, 6, 22, 2);
    for (let k = 0; k < 8; k++) { p('#d0d0d0', 2 + k, 8 + k); p('#d0d0d0', 19 - k, 8 + k); }
  });
  single(scene, 'wheelbarrow', 22, 12, (p) => { p('#7a4a2a', 2, 2, 16, 6); p('#a06a3a', 3, 3, 14, 1); disc(p, 15, 9, 2, '#202020'); p('#7a4a2a', 0, 4, 3, 1); p('#7a4a2a', 18, 7, 4, 1); });

  sheet(scene, 'flame', 16, 12, ['f0', 'f1', 'f2'], (p, n, i) => {
    const r2 = rng(30 + i);
    disc(p, 8, 6, 5, '#e03010', 2, r2); disc(p, 8, 6, 4, '#ff8020', 2, r2); disc(p, 7 + i, 6, 2, '#fff080', 1, r2);
  });
  sheet(scene, 'fire', 10, 12, ['a', 'b'], (p, n, i) => {
    const r2 = rng(50 + i);
    for (let k = 0; k < 4; k++) disc(p, 2 + k * 2, 9 - (k % 2) * 2 - i, 2, k % 2 ? '#ff8020' : '#e03010', 1, r2);
    p('#fff080', 4, 8, 2, 2);
  });
  sheet(scene, 'shock', 16, 12, ['s0', 's1'], (p, n, i) => {
    for (let x = 0; x < 16; x++) { const h = Math.round(Math.sin((x / 15) * Math.PI) * (8 + i * 2)); p('#80c0ff', x, 11 - h, 1, h); p('#ffffff', x, 11 - h, 1, 1); }
  });
  sheet(scene, 'boom', 40, 40, ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'], (p, n, i) => {
    const r2 = rng(100 + i);
    const r = [5, 9, 13, 15, 17, 18, 18, 17][i];
    if (i >= 4) disc(p, 20, 20 - (i - 4) * 2, r, i >= 6 ? '#404040' : '#606060', 6, r2);
    if (i < 6) disc(p, 20, 20, r - (i >= 4 ? 4 : 0), '#e04010', 5, r2);
    if (i < 5) disc(p, 20, 20, r - 3 - (i >= 3 ? 3 : 0), '#ffa020', 4, r2);
    if (i < 3) disc(p, 20, 20, r - 6, '#fff8c0', 3, r2);
  });
  sheet(scene, 'puff', 12, 12, ['p0', 'p1', 'p2', 'p3'], (p, n, i) => {
    const r = 2 + i;
    for (let a = 0; a < 8; a++) { const x = Math.round(6 + Math.cos(a * Math.PI / 4) * r), y = Math.round(6 + Math.sin(a * Math.PI / 4) * r); p(i < 2 ? '#ffffff' : '#c0c0c0', x, y, 1, 1); }
    if (i === 0) disc(p, 6, 6, 2, '#ffffe0');
  });
  sheet(scene, 'spark', 8, 8, ['k0', 'k1'], (p, n, i) => {
    if (i === 0) { p('#ffffff', 3, 0, 2, 8); p('#ffffff', 0, 3, 8, 2); p('#ffe040', 3, 3, 2, 2); }
    else { p('#ffe040', 1, 1); p('#ffe040', 6, 1); p('#ffe040', 1, 6); p('#ffe040', 6, 6); p('#ffffff', 3, 3, 2, 2); }
  });
  single(scene, 'gas', 16, 16, (p) => { disc(p, 8, 8, 6, '#60a040', 3, R); disc(p, 6, 6, 3, '#90d060', 2, R); });
  single(scene, 'ice', 16, 16, (p) => { for (let a = 0; a < 6; a++) for (let r = 0; r < 7; r++) p('#c0f0ff', Math.round(8 + Math.cos(a * Math.PI / 3) * r), Math.round(8 + Math.sin(a * Math.PI / 3) * r)); p('#ffffff', 7, 7, 2, 2); });
  sheet(scene, 'jetflame', 4, 8, ['j0', 'j1'], (p, n, i) => { p('#ff8020', 0, 0, 4, 5 + i * 2); p('#fff080', 1, 0, 2, 3 + i); });

  // fauna
  sheet(scene, 'crab', 24, 16, ['w0', 'w1', 'spit', 'dead'], (p, n, i) => {
    const body = n === 'dead' ? '#8a5a40' : '#d04a20';
    const legY = n === 'w1' ? 1 : 0;
    for (let k = 0; k < 3; k++) { p('#a03010', 5 + k * 2, 12 + ((k + legY) % 2), 1, 3); p('#a03010', 17 - k * 2, 12 + ((k + legY + 1) % 2), 1, 3); }
    p(body, 4, 6, 16, 7); p(body, 6, 5, 12, 1); p(shade(body, 1.3), 6, 6, 10, 1); p(shade(body, 0.7), 4, 12, 16, 1);
    disc(p, 2, 6, 2, body); disc(p, 21, 6, 2, body); p('#ffffff', 1, 4); p('#ffffff', 22, 4);
    if (n !== 'dead') { p('#a03010', 8, 2, 1, 3); p('#a03010', 15, 2, 1, 3); p('#000', 8, 1, 2, 2); p('#000', 15, 1, 2, 2); }
    else { p('#000', 8, 6); p('#000', 15, 6); }
    if (n === 'spit') p('#a0e0ff', 11, 9, 3, 2);
  });
  sheet(scene, 'den', 44, 30, ['ok', 'hit'], (p, n, i) => {
    for (let y = 0; y < 30; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - ((29 - y) / 30) ** 2)) * 22); p(y < 4 ? '#c8a868' : '#a88850', 22 - w, y, w * 2, 1); }
    p('#2a1a10', 15, 16, 14, 12); p('#1a0a08', 17, 18, 10, 10); p('#d8c890', 10, 6, 6, 1); p('#d8c890', 28, 10, 4, 1);
    p('#f0f0e0', 6, 24, 4, 1); p('#f0f0e0', 34, 22, 3, 1);
    if (i === 1) { p('#5a4020', 8, 10, 1, 6); p('#5a4020', 9, 16, 4, 1); p('#5a4020', 30, 6, 1, 8); p('#5a4020', 31, 14, 3, 1); }
  });

  // cão aliado
  sheet(scene, 'dog', 16, 12, ['d0', 'd1', 'bite'], (p, n, i) => {
    const c = '#b07038';
    p(c, 3, 4, 9, 4); p(shade(c, 1.2), 4, 4, 7, 1);
    p(c, 11, 1, 4, 4); p('#000', 13, 2); p('#3a2010', 15, 3); p(shade(c, 0.6), 11, 0, 2, 2);
    p(c, 1, 3, 2, 1);
    if (n === 'bite') { p('#ffffff', 15, 4); p('#e02020', 12, 5, 3, 1); }
    const l = n === 'd1' ? 1 : 0;
    p(c, 4 + l, 8, 1, 4); p(c, 6 - l, 8, 1, 4); p(c, 9 + l, 8, 1, 4); p(c, 11 - l, 8, 1, 4);
    p('#e02020', 11, 5, 2, 1);
  });

  // cenário: céu, colinas, manguezal, água, chão
  single(scene, 'sky', W, H, (p) => {
    const cols = ['#34508e', '#3e5c9a', '#4a68a6', '#5a74ac', '#6e7eae', '#8888aa', '#a490a4', '#c09a98', '#d8a48c', '#eab082', '#f4bc7e', '#f8c87e'];
    const bh = 15;
    cols.forEach((c, k) => {
      p(c, 0, k * bh, W, bh);
      if (k > 0) for (let x = 0; x < W; x += 2) p(cols[k - 1], x + ((k * bh) % 2), k * bh, 1, 1);
    });
    p(cols[cols.length - 1], 0, cols.length * bh, W, H - cols.length * bh);
    disc(p, 228, 132, 16, '#fbe0a0');
    disc(p, 228, 132, 12, '#fff4c8');
    [[30, 40, 26], [120, 26, 34], [190, 56, 22], [260, 30, 30]].forEach(([x, y, w]) => { p('#e8c0b0', x, y, w, 2); p('#f4d8c8', x + 4, y - 1, w - 10, 1); p('#c8a0a8', x + 6, y + 2, w - 8, 1); });
  });
  single(scene, 'far', 256, 90, (p) => {
    for (let x = 0; x < 256; x++) {
      const t = (x / 256) * Math.PI * 2;
      const h = Math.round(42 + 12 * Math.sin(t * 2) + 7 * Math.sin(t * 5 + 1) + 3 * Math.sin(t * 11));
      p('#7480a8', x, 90 - h, 1, h); p('#8c98bc', x, 90 - h, 1, 1);
      const h2 = Math.round(24 + 8 * Math.sin(t * 3 + 2) + 4 * Math.sin(t * 7));
      p('#5e6a92', x, 90 - h2, 1, h2);
    }
  });
  single(scene, 'mid', 256, 110, (p) => {
    const c = '#2a4a3e', c2 = '#3a5e4a';
    const pw: P = (col, x, y, w = 1, h = 1) => { for (const o of [-256, 0, 256]) p(col, x + o, y, w, h); };
    const r2 = rng(77);
    for (let k = 0; k < 5; k++) {
      const cx = k * 51 + ((k * 17) % 20);
      pw(c, cx - 2, 36, 4, 56);
      for (let r = 0; r < 4; r++) {
        const dir = r < 2 ? -1 : 1, spread = 6 + (r % 2) * 8;
        for (let s = 0; s <= 16; s++) { const x = Math.round(cx + dir * spread * (s / 16)), y = Math.round(82 + Math.sin((s / 16) * Math.PI) * -6 + s * 0.8); pw(c, x, y, 2, 2); }
      }
      disc(pw, cx, 28, 18, c, 6, r2); disc(pw, cx - 15, 36, 12, c, 5, r2); disc(pw, cx + 15, 34, 13, c, 5, r2);
      disc(pw, cx - 5, 22, 8, c2, 4, r2); disc(pw, cx + 10, 28, 5, c2, 3, r2);
    }
    p('#1e3a30', 0, 98, 256, 12);
  });
  single(scene, 'waterbg', 64, 14, (p) => {
    p('#3a6a8a', 0, 0, 64, 14);
    for (let x = 0; x < 64; x++) { const y = Math.round(3 + Math.sin((x / 64) * Math.PI * 4) * 1.5); p('#6a9ab8', x, y, 1, 1); if (x % 7 === 0) p('#a0c8e0', x, y + 5, 2, 1); }
  });
  single(scene, 'ground', 16, 32, (p) => {
    const r2 = rng(5);
    for (let x = 0; x < 16; x++) {
      const h = 2 + ((x * 7) % 3 === 0 ? 1 : 0);
      p('#6a9a3a', x, 0, 1, h); p('#4a7a2a', x, h, 1, 1);
      for (let y = h + 1; y < 32; y++) {
        const v = r2();
        p(y > 20 ? '#523820' : '#6a4a2a', x, y);
        if (v < 0.1) p('#4a3018', x, y); else if (v < 0.14) p('#8a6a40', x, y);
      }
    }
    p('#9aca5a', 3, 0); p('#9aca5a', 11, 0);
  });
  single(scene, 'rock', 32, 24, (p) => {
    p('#5a5048', 0, 2, 32, 22); p('#7a7066', 1, 0, 30, 4); p('#8a8076', 3, 1, 10, 1); p('#3a342e', 0, 22, 32, 2);
    p('#4a423a', 12, 8, 1, 8); p('#4a423a', 12, 16, 6, 1); p('#6a6056', 22, 6, 4, 3);
  });
  single(scene, 'plank', 16, 6, (p) => { p('#8a5a2a', 0, 0, 16, 6); p('#b07a3a', 0, 0, 16, 1); p('#5a3a1a', 0, 5, 16, 1); p('#5a3a1a', 7, 1, 1, 4); p('#a06a30', 2, 2, 3, 1); });
  single(scene, 'stilt', 4, 16, (p) => { p('#5a3a1a', 0, 0, 4, 16); p('#7a5a2a', 1, 0, 1, 16); });
  single(scene, 'shack', 56, 48, (p) => {
    for (let k = 0; k < 4; k++) p('#4a3018', 6 + k * 14, 30, 3, 18);
    p('#7a5a30', 2, 14, 52, 18); for (let x = 2; x < 54; x += 6) p('#5a4020', x, 14, 1, 18);
    p('#2a1a10', 22, 20, 10, 12); p('#c0a060', 38, 18, 8, 6); p('#3a2a1a', 41, 18, 1, 6);
    for (let y = 0; y < 14; y++) p(y % 3 ? '#9a7a40' : '#7a5a28', 0 + Math.round(y * 0.4), y, 56 - Math.round(y * 0.8), 1);
  });
  single(scene, 'wreck', 100, 44, (p) => {
    for (let x = 0; x < 100; x++) { const h = Math.round(16 + Math.sin((x / 100) * Math.PI) * 18 - (x > 70 ? (x - 70) * 0.8 : 0)); p('#5a3a28', x, 44 - h, 1, h); if (x % 9 === 0) p('#3a2418', x, 44 - h, 1, h); p('#7a5a3a', x, 44 - h, 1, 1); }
    disc(p, 30, 26, 3, '#1a1008'); disc(p, 50, 24, 3, '#1a1008'); p('#8a3a20', 0, 30, 100, 2);
    p('#4a3020', 60, 0, 3, 20);
  });
  sheet(scene, 'sign', 26, 26, ['A', 'B'], (p, n, i, ctx, ox) => {
    p('#5a3a1a', 11, 12, 3, 14); p('#c09050', 0, 0, 26, 13); p('#8a6030', 0, 12, 26, 1);
    drawGlyph(ctx, n, ox + 5, 3, '#2a1a10'); drawGlyph(ctx, n === 'A' ? '^' : '>', ox + 15, 3, '#c02020');
  });

  // destrutíveis
  single(scene, 'tower', 28, 80, (p) => {
    const wood = '#7a5230', dark = '#4a3018';
    p(wood, 3, 14, 3, 66); p(wood, 22, 14, 3, 66); p(shade(wood, 1.3), 4, 14, 1, 66);
    for (let j = 0; j < 5; j++) p(dark, 6, 24 + j * 12, 16, 2);
    for (let j = 0; j < 4; j++) for (let t = 0; t < 16; t++) p(dark, 6 + t, 26 + j * 12 + Math.round((t * 10) / 16));
    p('#9a6a38', 0, 12, 28, 3); p(dark, 0, 15, 28, 1);
    p(wood, 0, 6, 2, 6); p(wood, 26, 6, 2, 6); p(wood, 0, 6, 28, 1);
    for (let r = 0; r < 6; r++) { const w = 6 + r * 4; p(r % 2 ? '#6a4a2a' : '#5a3a20', 14 - w / 2, r, w, 1); }
  });
  sheet(scene, 'barrel', 12, 16, ['red', 'blue', 'green'], (p, n) => {
    const c = n === 'red' ? '#c02a20' : n === 'blue' ? '#2a60c0' : '#3a8a2a';
    p(c, 1, 1, 10, 14); p(shade(c, 1.3), 2, 1, 2, 14); p(shade(c, 0.6), 1, 4, 10, 1); p(shade(c, 0.6), 1, 11, 10, 1);
    p(shade(c, 0.5), 2, 0, 8, 1); p(shade(c, 0.5), 2, 15, 8, 1);
    if (n === 'red') { p('#ffd020', 4, 6, 4, 4); p('#000', 5, 7, 2, 2); }
    if (n === 'blue') { p('#e0f8ff', 5, 5, 2, 6); p('#e0f8ff', 3, 7, 6, 2); }
    if (n === 'green') { p('#e0e0e0', 4, 6, 4, 3); p('#000', 4, 7); p('#000', 7, 7); p('#e0e0e0', 5, 9, 2, 1); }
  });

  // veículo Tatu
  sheet(scene, 'tatu', 40, 26, ['t0', 't1'], (p, n, i) => {
    const hull = '#5a7a3a';
    p('#2a2a2a', 3, 18, 34, 7); p('#3a3a3a', 4, 18, 32, 1);
    for (let k = 0; k < 5; k++) { disc(p, 7 + k * 6.5, 21, 2, '#505050'); p('#202020', 7 + k * 6.5 + (i ? 1 : -1), 21); }
    p(hull, 4, 9, 32, 9); p(shade(hull, 1.3), 6, 9, 28, 2); p(shade(hull, 0.7), 4, 16, 32, 2);
    disc(p, 20, 8, 6, shade(hull, 0.9)); p(shade(hull, 1.3), 17, 3, 4, 1);
    p('#80c0e0', 22, 6, 3, 2);
    p('#e0c040', 8, 12, 3, 2); p('#202020', 30, 12, 4, 2);
  });
  single(scene, 'tatugun', 16, 4, (p) => { p('#3a3a3a', 0, 0, 16, 4); p('#606060', 0, 0, 16, 1); p('#202020', 13, 0, 3, 4); });

  // chefe: Draga Carniceira
  single(scene, 'hull', 150, 50, (p) => {
    const rust = '#7a4a2a';
    for (let x = 0; x < 150; x++) { const cut = x < 20 ? Math.round((20 - x) * 0.8) : 0; p(rust, x, 8 + cut, 1, 42 - cut); }
    p('#9a6a3a', 0, 8, 150, 3); p('#4a2a18', 0, 46, 150, 4);
    for (let x = 4; x < 150; x += 10) { p(x % 20 ? '#e0c020' : '#202020', x, 12, 5, 3); }
    for (let k = 0; k < 6; k++) { disc(p, 24 + k * 20, 28, 4, '#3a2418'); disc(p, 24 + k * 20, 28, 3, '#6aa0c0'); p('#c0e0f0', 23 + k * 20, 26); }
    for (let k = 0; k < 14; k++) p('#5a3018', 10 + k * 10, 34 + (k % 3), 2, 8 + (k % 4));
    p('#3a3a3a', 90, 0, 10, 8); p('#202020', 92, 0, 6, 2);
  });
  single(scene, 'arm', 30, 64, (p) => {
    p('#5a5a60', 12, 0, 6, 40); p('#8a8a90', 13, 0, 2, 40); p('#3a3a40', 11, 18, 8, 4);
    p('#e0c020', 12, 8, 6, 2); p('#202020', 12, 10, 6, 2); p('#e0c020', 12, 12, 6, 2);
    for (let y = 0; y < 24; y++) { const w = 14 + Math.round(y * 0.6); p(y > 18 ? '#a0a0a8' : '#6a4a3a', 15 - w / 2, 40 + y, w, 1); }
    for (let k = 0; k < 5; k++) p('#d0d0d8', 3 + k * 6, 62, 3, 2);
  });
  single(scene, 'cauldron', 34, 26, (p) => {
    for (let y = 0; y < 22; y++) { const w = 30 - Math.round(Math.abs(y - 12) * 0.6); p(y < 3 ? '#5a7a20' : '#3a3a40', 17 - w / 2, 4 + y, w, 1); }
    p('#a0c040', 8, 4, 18, 2); p('#80a030', 4, 6, 26, 2); p('#5a5a60', 6, 10, 22, 1);
    disc(p, 12, 2, 2, '#a0c040'); disc(p, 22, 3, 1, '#a0c040');
  });
  single(scene, 'cabin', 46, 40, (p) => {
    p('#2a2a2a', 2, 32, 42, 8); for (let k = 0; k < 6; k++) disc(p, 6 + k * 7, 36, 2, '#505050');
    p('#8a5a2a', 4, 6, 38, 26); p('#aa7a3a', 4, 6, 38, 2); p('#5a3a1a', 4, 30, 38, 2);
    p('#202020', 8, 11, 20, 10); p('#ff3030', 11, 14, 4, 3); p('#ff3030', 20, 14, 4, 3); p('#ffa0a0', 12, 14); p('#ffa0a0', 21, 14);
    p('#e0c020', 4, 24, 38, 2); for (let x = 4; x < 42; x += 6) p('#202020', x, 24, 3, 2);
    p('#3a3a3a', 32, 0, 6, 8); p('#606060', 30, 0, 10, 2);
    p('#6a6a6a', 30, 12, 8, 2); p('#6a6a6a', 30, 16, 8, 2);
  });
  sheet(scene, 'rivet', 7, 7, ['r0', 'r1'], (p, n, i) => { disc(p, 3, 3, 3, i ? '#ff60a0' : '#ffe060'); p('#ffffff', 2, 2); });
}

export function makeAnims(scene: Phaser.Scene) {
  const a = scene.anims;
  const mk = (key: string, tex: string, frames: string[], rate: number, repeat = -1, hide = false) =>
    a.create({ key, frames: frames.map((f) => ({ key: tex, frame: f })), frameRate: rate, repeat, hideOnComplete: hide });
  mk('boom', 'boom', ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'], 20, 0, true);
  mk('flame', 'flame', ['f0', 'f1', 'f2'], 16);
  mk('fire', 'fire', ['a', 'b'], 8);
  mk('shock', 'shock', ['s0', 's1'], 12);
  mk('puff', 'puff', ['p0', 'p1', 'p2', 'p3'], 20, 0, true);
  mk('spark', 'spark', ['k0', 'k1'], 20, 0, true);
  mk('jetflame', 'jetflame', ['j0', 'j1'], 14);
  mk('rivet', 'rivet', ['r0', 'r1'], 6);
}
