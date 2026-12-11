import { Film } from './film.js';
import { Overlay } from '../components/overlay.js';
import { loadVoices, renderAudio } from '../audio/engine.js';
import { DURATION } from '../timeline/master.js';

const MODULES = { dragao: () => import('../stories/dragao.js'), farol: () => import('../stories/farol.js'), gota: () => import('../stories/gota.js'), ninja: () => import('../stories/ninja.js') };

/** Monta um conto: mundo 3D, timeline, legendas e áudio. Retorna draw(T) e o acesso ao áudio. */
export async function createEngine(canvas, hudRoot, scale, storyId) {
  const spec = await (await fetch(`./stories/${storyId}.json`)).json();
  const mod = await MODULES[storyId]();
  const film = new Film(canvas, scale);
  const story = mod.default.build(film);
  const voices = await loadVoices(spec, `./voice/${storyId}/`);
  const overlay = new Overlay(hudRoot, spec);
  await document.fonts.ready;
  await Promise.all(['900 80px "DM Sans"', '800 26px "DM Sans"', '700 40px Cinzel', '500 20px "DM Sans"'].map((f) => document.fonts.load(f, 'AÇÃOé')));
  let audio = null; const getAudio = () => (audio ??= renderAudio(spec, voices, mod.score));
  let playback = null;
  const getPlayback = () => (playback ??= (async () => { try { const r = await fetch(`./audio/${storyId}.mp3`); if (!r.ok) throw new Error('sem arquivo'); return await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await r.arrayBuffer()); } catch { return getAudio(); } })());
  const draw = (T) => { const t = Math.min(Math.max(T, 0), DURATION - 1e-4); story.update(t); overlay.update(t); };
  return { film, draw, getAudio, getPlayback, spec };
}
