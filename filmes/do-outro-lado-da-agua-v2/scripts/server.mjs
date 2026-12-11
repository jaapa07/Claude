// Production UI server:  node scripts/server.mjs [port=8090]  → http://127.0.0.1:8090/ui/
// Static files from the project + a small JSON API:
//   GET  /api/episodes                 catalog: number, title, cover, pipeline state (voices, timeline, mix, renders per profile)
//   GET  /api/jobs                     render jobs with progress (parsed from each episode's out/produce.log) and errors
//   POST /api/render {ep, profile, workers}   queue one episode (scripts/produce.sh; heavy renders wait for a global lock)
//   POST /api/season {profile, workers}       queue the whole season in order
//   POST /api/cancel {id}              stop a queued/running job
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
import { serve, ROOT } from './serve.mjs';
const EPD = path.join(ROOT, 'episodes'), PROFILES = ['preview', 'fhd', 'uhd'];
const jobs = []; let seq = 0;
const readJSON = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
function episodes() {
  return fs.readdirSync(EPD).filter(d => /^ep\d\d/.test(d)).sort().map(d => {
    const p = path.join(EPD, d), ep = readJSON(path.join(p, 'ep.json')) || {}, tl = readJSON(path.join(p, 'timeline.json'));
    const lines = readJSON(path.join(p, 'voices', 'lines.json')) || [];
    const voices = lines.filter(l => fs.existsSync(path.join(p, 'voices', l.id + '.wav'))).length;
    const renders = Object.fromEntries(PROFILES.map(pr => { const f = path.join(ROOT, 'renders', `${d}-${pr}.mp4`); return [pr, fs.existsSync(f) ? { url: `/renders/${d}-${pr}.mp4`, mb: +(fs.statSync(f).size / 1e6).toFixed(1) } : null]; }));
    return { id: d, num: ep.num, title: ep.title, next: ep.next, dur: ep.DUR, cover: fs.existsSync(path.join(p, 'capa.jpg')) ? `/episodes/${d}/capa.jpg` : null,
      lines: lines.length, voices, timeline: !!tl, draft: !!tl?.DRAFT, mix: fs.existsSync(path.join(p, 'out', 'mix.wav')), shots: tl?.SHOTS || [], cues: tl?.cues || [], renders,
      player: `/episodes/${d}/index.html` };
  });
}
function status(j) {
  const log = path.join(EPD, j.ep, 'out', 'produce.log'); let txt = ''; try { txt = fs.readFileSync(log, 'utf8'); } catch {}
  const pm = [...txt.matchAll(/PROGRESS (\d+)\/(\d+) eta=(\d+)s/g)].pop(), err = txt.split('\n').filter(l => /ERRO|Error|error:|Traceback|FALHOU|mux.sh:/.test(l)).slice(-3);
  const stage = /PRONTO/.test(txt) ? 'pronto' : pm ? 'vídeo' : /mix ok/.test(txt) ? 'vídeo' : /timeline ok/.test(txt) ? 'mixagem' : /início/.test(txt) ? 'timeline' : 'na fila';
  return { ...j, proc: undefined, stage: j.state === 'running' && stage === 'pronto' ? 'pronto' : stage, frames: pm ? [+pm[1], +pm[2]] : null, eta: pm ? +pm[3] : null, errors: err };
}
function queue(ep, profile, workers) {
  if (!fs.existsSync(path.join(EPD, ep, 'episode.js'))) throw new Error('episódio inválido: ' + ep);
  if (!PROFILES.includes(profile)) throw new Error('perfil inválido: ' + profile);
  const j = { id: ++seq, ep, profile, workers: Math.max(1, Math.min(8, workers | 0 || 4)), state: 'running', t0: Date.now() };
  const pr = spawn('sh', [path.join(ROOT, 'scripts', 'produce.sh'), path.join(EPD, ep), profile, String(j.workers)], { cwd: ROOT, stdio: 'ignore', detached: true });
  j.proc = pr; pr.on('exit', code => { j.state = code === 0 ? 'done' : j.state === 'cancelled' ? 'cancelled' : 'error'; j.code = code; j.t1 = Date.now(); });
  jobs.push(j); return j;
}
const body = req => new Promise(r => { let s = ''; req.on('data', c => s += c); req.on('end', () => { try { r(JSON.parse(s || '{}')); } catch { r({}); } }); });
const json = (res, code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
const port = +(process.argv[2] || 8090);
const { port: p } = await serve(port, (req, res) => {
  const u = req.url.split('?')[0];
  if (u === '/' || u === '/ui') { res.writeHead(302, { Location: '/ui/' }); res.end(); return true; }
  if (!u.startsWith('/api/')) return false;
  (async () => {
    try {
      if (u === '/api/episodes') return json(res, 200, episodes());
      if (u === '/api/jobs') return json(res, 200, jobs.map(status));
      if (req.method !== 'POST') return json(res, 405, { error: 'use POST' });
      const b = await body(req);
      if (u === '/api/render') return json(res, 200, status(queue(b.ep, b.profile || 'fhd', b.workers)));
      if (u === '/api/season') return json(res, 200, episodes().map(e => status(queue(e.id, b.profile || 'fhd', b.workers))));
      if (u === '/api/cancel') { const j = jobs.find(x => x.id === +b.id); if (!j) return json(res, 404, { error: 'job não encontrado' });
        if (j.state === 'running') { j.state = 'cancelled'; try { process.kill(-j.proc.pid, 'SIGTERM'); } catch {} } return json(res, 200, status(j)); }
      json(res, 404, { error: 'rota desconhecida' });
    } catch (e) { json(res, 400, { error: String(e.message || e) }); }
  })();
  return true;
});
console.log(`UI de produção: http://127.0.0.1:${p}/ui/`);
