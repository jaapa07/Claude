// Capa do filme (1080×1920): renderiza um quadro sem legendas e aplica a tipografia de capa.
//   node tools/cover.mjs --story <id> [t] [saida.jpg]   padrão: videos/capa-<id>.jpg
//   node tools/cover.mjs --raw 31.5 out/c.jpg   só o quadro, sem título (para escolher a cena)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { startServer, GL } from './server.mjs';
const STORY = (() => { const i = process.argv.indexOf('--story'); if (i < 0) return process.env.STORY || 'dragao'; const v = process.argv[i + 1]; process.argv.splice(i, 2); return v; })();
const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), raw = args[0] === '--raw'; if (raw) args.shift();
const COVERS = {
  dragao: { t: 34, pre: 'O', big: 'MILÉSIMO', post: 'DRAGÃO', tag: 'O que é feito com amor nunca se desfaz.', glow: '#ff5a3c' },
  farol: { t: 34, pre: 'O FAROL', big: 'NO FIM', post: 'DO MUNDO', tag: 'Quem espera com amor nunca espera em vão.', glow: '#ffb347' },
  ninja: { t: 4.6, pre: 'O GAROTO', big: 'DA RAPOSA', post: 'DE FOGO', tag: 'O maior poder é alguém acreditar em você.', glow: '#ff6a20' },
  mascara01: { t: 62, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 1', post: 'O IRMÃO SEM ROSTO', tag: 'Ódio e um crime: assim nasce um Devorado.', glow: '#ff3a1a' },
  mascara02: { t: 58, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 2', post: 'A VOZ NA MÁSCARA', tag: 'Um espírito na máscara. Um irmão a salvar.', glow: '#4ab0ff' },
  mascara03: { t: 30, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 3', post: 'A GAROTA DA RAPOSA', tag: 'Nem todo rachado é um monstro.', glow: '#ff6a9a' },
  mascara04: { t: 40, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 4', post: 'A PRIMEIRA RACHADURA', tag: 'Toda força nova cobra um preço.', glow: '#ff8a20' },
  mascara05: { t: 72, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 5', post: 'O CAPITÃO', tag: 'Quem protege a cidade de quem a protege?', glow: '#ffb020' },
  mascara06: { t: 43, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 6', post: 'MIL ROSTOS', tag: 'Quinhentos anos atrás, ele também foi devorado.', glow: '#ff3a1a' },
  mascara07: { t: 86, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 7', post: 'A TORRE DO SILÊNCIO', tag: 'Cem Devorados acorrentados. Um deles é Sora.', glow: '#ff2a10' },
  mascara08: { t: 26.5, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 8', post: 'DENTRO DO TIGRE', tag: 'Para salvar o irmão, entre na memória dele.', glow: '#9ad8ff' },
  mascara09: { t: 40.5, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 9', post: 'O FESTIVAL', tag: 'Mil rostos contra um gigante.', glow: '#6ac8ff' },
  mascara10: { t: 24, ps: 60, top: 1260, pre: 'MÁSCARA EM BRANCO', big: 'EP. 10', post: 'O ÚLTIMO ROSTO', tag: 'O ódio termina aqui. Ou não.', glow: '#eaf6ff' },
  gota: { t: 12, pre: 'O REINO', big: 'DENTRO', post: 'DA GOTA', tag: 'Todo fim pode ser um começo.', glow: '#4fc3ff' },
};
const C = COVERS[STORY];
const [t = String(C.t), out = `videos/capa-${STORY}.jpg`] = args;
const server = await startServer(5900 + Math.floor(Math.random() * 90));
const browser = await chromium.launch({ args: GL }), page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => { console.error(e.message); process.exit(1); });
await page.goto(server.url + '?render=1&story=' + STORY); await page.waitForFunction(() => window.__film?.ready, null, { timeout: 300000 });
await page.evaluate((n) => window.__film.renderFrame(n), Math.round(Number(t) * 60));
await page.evaluate(({ raw, C }) => {
  const hud = document.getElementById('hud');
  hud.innerHTML = raw ? '' : `<div class="cv-shade"></div>
    <div class="cv-top"><span>CURTA ANIMADO ORIGINAL</span></div>
    <div class="cv-title"><small>${C.pre}</small><b>${C.big}</b><small>${C.post}</small>
      <svg viewBox="0 0 800 30"><path d="M40 15 H360 M440 15 H760"/><path class="st" d="M400 2 L404 11 L414 15 L404 19 L400 28 L396 19 L386 15 L396 11 Z"/></svg></div>
    <div class="cv-tag">${C.tag}</div>`;
  const st = document.createElement('style'); st.textContent = `
    .cv-shade { position: absolute; inset: 0; background: linear-gradient(180deg, #04061288 0%, #04061200 20%, #04061200 50%, #040612cc 76%, #040612f5 100%); }
    .cv-top { position: absolute; top: 100px; left: 0; right: 0; text-align: center; font: 700 30px 'DM Sans'; letter-spacing: .36em; color: #ffd27a; text-shadow: 0 2px 16px #000; }
    .cv-title { position: absolute; left: 30px; right: 30px; top: ${C.top ?? 1210}px; text-align: center; font-family: 'Cinzel', serif; color: #fff; text-shadow: 0 6px 40px #000, 0 0 90px #3f7cffaa; }
    .cv-title small { display: block; font-weight: 700; font-size: ${C.ps ?? 84}px; line-height: 1.1; letter-spacing: .1em; }
    .cv-title b { display: block; font-weight: 900; font-size: 158px; line-height: 1.06; letter-spacing: .02em; color: #ffe6a8; text-shadow: 0 6px 40px #000, 0 0 80px ${C.glow}; }
    .cv-title svg { width: 780px; margin-top: 20px; } .cv-title path { fill: none; stroke: #ffd27a; stroke-width: 3; stroke-linecap: round; } .cv-title path.st { fill: #ffd27a; stroke: none; }
    .cv-tag { position: absolute; left: 0; right: 0; top: 1760px; padding: 0 60px; text-align: center; font: 500 36px 'DM Sans'; letter-spacing: .1em; color: #e9e6df; }`;
  document.head.appendChild(st);
}, { raw, C });
fs.mkdirSync(path.dirname(out), { recursive: true });
await page.screenshot({ path: out, type: 'jpeg', quality: 93 });
await browser.close(); await server.close(); console.log(out);
