import * as THREE from 'three';
import { Renderer } from './render/renderer';
import { Assets, CORE_ASSETS } from './core/assets';
import { Audio } from './core/audio';
import { Input } from './core/input';
import { Save } from './core/save';
import { renderPortraits, setPortraitRenderer } from './render/portraits';
import { Session } from './game/session';
import { CameraDirector } from './render/camera';
import { Venue } from './world/venue';
import { loadHeads, Athlete, type AnimName } from './game/athlete';
import { PLAYERS, VENUES, atTime, type PlayerDef, type VenueDef, type DifficultyId } from './data/content';
import { defaultConfig, type MatchConfig } from './game/rules';
import * as S from './ui/screens';
import type { TrainKind } from './ui/career';
import * as C from './ui/career';
import { CATEGORY, SEASON, ROUND_NAMES, drawOpponent, listCareers, setSlot, setTour, newCareer, rankOf, rival, saveCareer, clearCareer, venueOf, type CareerData, type EventDef } from './game/career';
import { Portraits } from './render/portraits';
import { initLang } from './core/i18n';
import { isTouch, isMobile, enterFullscreen, registerServiceWorker, FpsGovernor } from './core/platform';

const stage = document.getElementById('stage')!;
const R = new Renderer(stage);
setPortraitRenderer(R.renderer);
// If the GPU drops the WebGL context (phones under memory pressure), say so and reload instead of showing a black screen.
R.renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  const d = document.createElement('div');
  d.className = 'ctxlost';
  d.innerHTML = '<b>Memória de vídeo esgotada</b><span>Recarregando o jogo…</span>';
  document.body.appendChild(d);
  setTimeout(() => location.reload(), 1500);
});
let session: Session | null = null;
let paused = false;
let mode: 'menu' | 'match' | 'training' = 'menu';
let matchStart = 0;

// ------------------------------------------------------------------ loop
const clock = new THREE.Clock();
const governor = new FpsGovernor((sc) => R.setDynamicScale(sc), isMobile ? 0.55 : 0.7);
// ------------------------------------------------------------------ 3D showcase on the player-select screen
const SHOW_AT = new THREE.Vector3(0, 0, 12.6);
let showcase: { a: Athlete; id: string; t: number; shot?: Parameters<CameraDirector['set']>[0] } | null = null;
function clearShowcase() {
  R.setCloseUp(false);
  if (!showcase) return;
  R.scene.remove(showcase.a.root);
  showcase.a.dispose();
  showcase = null;
  if (session) session.ballHidden = false;
  if (session) { for (const p of session.match.players) p.athlete.root.visible = true; session.match.ball.mesh.visible = true; }
}
let wanted = '';
const loadingHeads = new Set<string>(), failedHeads = new Set<string>();
S.MenuHooks.preview = (p, creator = false, layout) => {
  if (!session || !session.opts.demo) return;
  if (!p) {
    wanted = '';
    clearShowcase();
    session.cam.set({ kind: 'orbit', center: new THREE.Vector3(0, 0.5, 0), radius: 26, height: 9, speed: 0.06, angle: 0.6 }, false);
    return;
  }
  if (showcase?.id === p.id) return;
  const wide = window.innerWidth >= 1000 && window.innerHeight >= 600;
  if (!wide && !creator && layout !== 'menu') return; // on phones the cards fill the screen; keep the arena orbit behind them (the creator leaves room)
  const headPath = `models/real/head_${p.head}.glb`;
  wanted = p.id;
  if (p.head && !Assets.gltf.has(headPath) && !loadingHeads.has(p.head) && !failedHeads.has(p.head)) {
    loadingHeads.add(p.head);
    void loadHeads([p]).then(() => {
      loadingHeads.delete(p.head!);
      if (!Assets.gltf.has(headPath)) failedHeads.add(p.head!); // offline: the classic body shows instead
      if (wanted === p.id) S.MenuHooks.preview?.(p, creator, layout);
    });
  }
  if (p.head && loadingHeads.has(p.head)) return; // keep what is on stage while the new face downloads
  clearShowcase();
  const a = new Athlete(p);
  a.root.position.copy(SHOW_AT);
  a.root.rotation.y = 0.15;
  a.play('idle', { fade: 0 });
  a.play((['fist_pump', 'cheer', 'point', 'fist_pump'] as AnimName[])[Math.floor(Math.random() * 4)], { fade: 0.12 });
  R.scene.add(a.root);
  showcase = { a, id: p.id, t: 0 };
  R.setCloseUp(true);
  for (const q of session.match.players) q.athlete.root.visible = false; // the demo rally steps aside
  const V = THREE.Vector3;
  // phones: the creator fills the left side, so the athlete stands further right
  const dx = wide ? 0 : -1.15;
  showcase.shot = layout === 'menu'
    // main menu: the athlete stands in the middle, between the mode list and the info panel
    ? { kind: 'track', from: new V(0.55, 1.3, SHOW_AT.z + 6.4), target: () => new V(0.02, 0.95, SHOW_AT.z), fov: 30 }
    : { kind: 'track', from: new V(0.35 + dx, 1.25, SHOW_AT.z + 5.2), target: () => new V(-0.12 + dx, 0.98, SHOW_AT.z), fov: 30 };
  session.cam.set(showcase.shot, false);
};
function updateShowcase(dt: number) {
  if (!showcase) return;
  const s = showcase;
  s.t += dt;
  const a = s.a;
  if (a.oneShot && a.oneShotDone()) { a.releaseOneShot(0.45); a.play('idle', { fade: 0.45 }); }
  a.root.rotation.y = 0.15 + Math.sin(s.t * 0.6) * 0.22;
  if (session) {
    session.match.ball.mesh.visible = false;
    session.ballHidden = true;
    // the demo rally's own camera cuts (point won, replays) must not steal the shot from the showcase
    if (s.shot && session.cam.shot !== s.shot) session.cam.set(s.shot, false);
  }
  a.lookAt = R.camera.position;
  a.update(dt);
}

function frame() {
  requestAnimationFrame(frame);
  const raw = clock.getDelta();
  const dt = Math.min(raw, 0.05);
  if (session && mode !== 'menu' && !paused) governor.tick(raw);
  Input.pollGamepads();
  // one bad frame must not freeze the game: report it on screen and keep the loop alive
  try { if (session && !paused) session.update(dt); } catch (e) { reportError(e, 'update'); }
  try { updateShowcase(dt); } catch (e) { reportError(e, 'showcase'); }
  try { if (session) R.render(dt); } catch (e) { reportError(e, 'render'); }
  Input.endFrame();
}

// On-device diagnostics: errors show in a small box (players can send a screenshot), each message once.
const reported = new Set<string>();
function reportError(e: unknown, where: string) {
  const err = e as Error;
  const msg = `${where}: ${err?.message ?? String(e)}`;
  if (reported.has(msg)) return;
  reported.add(msg);
  console.error(msg, err?.stack);
  let box = document.querySelector('.errbox') as HTMLElement | null;
  if (!box) { box = document.createElement('div'); box.className = 'errbox'; box.title = 'toque para fechar'; box.onclick = () => box!.remove(); document.body.appendChild(box); }
  const line = document.createElement('div');
  line.textContent = `${msg} · ${(err?.stack ?? '').split('\n').slice(1, 3).join(' ').replace(/https?:\/\/[^ )]+\//g, '').slice(0, 160)}`;
  box.appendChild(line);
  while (box.children.length > 4) box.firstChild!.remove();
}
window.addEventListener('error', (ev) => reportError(ev.error ?? ev.message, 'erro'));
window.addEventListener('unhandledrejection', (ev) => reportError(ev.reason, 'promise'));

function applyOptions() {
  const o = Save.data.options;
  for (const k of ['music', 'sfx', 'voice', 'crowd'] as const) Audio.setVolume(k, o.volume[k]);
  R.setQuality(o.quality);
  CameraDirector.mode = o.camera;
  CameraDirector.shakeEnabled = o.shake;
  Venue.crowdDensity = o.quality === 'low' ? (isMobile ? 0.25 : 0.35) : o.quality === 'medium' ? 0.65 : 1;
  Venue.shadowSize = o.quality === 'high' ? 2048 : o.quality === 'medium' ? 1024 : isMobile ? 512 : 1024;
  document.documentElement.style.setProperty('--hud-scale', String(o.hudScale));
  const touch = o.touch === 'on' || (o.touch === 'auto' && isTouch);
  S.touchControls(touch && mode !== 'menu');
  document.querySelector('.pausebtn')?.classList.toggle('on', isTouch && mode !== 'menu');
}

// ------------------------------------------------------------------ background attract mode (AI vs AI)
function attract() {
  endSession();
  const v = atTime(VENUES[Math.floor(Math.random() * VENUES.length)], (['day', 'day', 'sunset', 'night'] as const)[Math.floor(Math.random() * 4)]);
  const a = PLAYERS[Math.floor(Math.random() * 8)];
  let b = PLAYERS[Math.floor(Math.random() * 8)];
  if (b.id === a.id) b = PLAYERS[(PLAYERS.indexOf(a) + 3) % 8];
  session = new Session(R, { p1: a, p2: b, venue: v, cfg: { ...defaultConfig(), gamesPerSet: 99 }, difficulty: 'hard', p2Human: false, demo: true }, S.ui());
  session.cam.set({ kind: 'orbit', center: new THREE.Vector3(0, 0.5, 0), radius: 26, height: 9, speed: 0.06, angle: 0.6 });
  // demo players are both AI
  session.match.players[0].human = false;
  session.match.players[0].diff = 'hard';
}

/** Extra teardown for modes that add their own objects (training targets, banner, timer). */
let modeCleanup: (() => void) | null = null;
function endSession() {
  modeCleanup?.();
  modeCleanup = null;
  clearShowcase();
  if (session) { session.dispose(); session = null; }
  S.touchControls(false);
  document.querySelector('.pausebtn')?.classList.remove('on');
}

// ------------------------------------------------------------------ flows
function toMenu() {
  mode = 'menu';
  paused = false;
  Audio.music('music_menu');
  if (!session || !session.opts.demo) attract();
  S.mainMenu({
    arcade: () => S.playerSelect('ARCADE', (p) => startArcade(p), toMenu),
    career: () => startCareer(),
    exhibition: () => S.exhibitionSetup((setup) => {
      S.playerSelect('EXIBIÇÃO', (p1) => {
        const pickOpp = (partner?: PlayerDef) => S.playerSelect('EXIBIÇÃO', (p2) => {
          const rest = PLAYERS.filter((p) => !p.unlock && ![p1.id, p2.id, partner?.id].includes(p.id));
          startExhibition(p1, p2, setup, partner ? [partner, rest[Math.floor(Math.random() * rest.length)]] : undefined);
        }, toMenu, { exclude: [p1.id, ...(partner ? [partner.id] : [])], who: setup.twoPlayers ? 'Jogador 2: escolha seu tenista' : 'Escolha o adversário' });
        if (setup.doubles) S.playerSelect('DUPLAS', (partner) => pickOpp(partner), toMenu, { exclude: p1.id, who: 'Escolha seu parceiro de duplas' });
        else pickOpp();
      }, toMenu);
    }, toMenu),
    training: () => S.playerSelect('TREINO', (p) => C.trainingMenu([], (kind) => startTraining(p, kind), toMenu), toMenu),
    options: () => S.optionsScreen(toMenu, applyOptions),
    credits: () => S.creditsScreen(toMenu),
    back: () => S.titleScreen(toMenu),
  });
}

function playMatch(p1: PlayerDef, p2: PlayerDef, venue: VenueDef, cfg: MatchConfig, difficulty: DifficultyId, p2Human: boolean, subtitle: string, onEnd: (won: boolean, s: Session) => void, partners?: [PlayerDef, PlayerDef], final = false) {
  const missing = [p1, p2, ...(partners ?? [])].filter((p) => !Portraits.has(p.id));
  if (missing.length) { renderPortraits(missing).then(() => playMatch(p1, p2, venue, cfg, difficulty, p2Human, subtitle, onEnd, partners, final)); return; }
  S.vsScreen(p1, p2, venue, subtitle, () => {
    document.getElementById('fade')!.classList.add('on');
    setTimeout(() => {
      try {
        endSession();
        mode = 'match';
        Input.twoKeyboards = p2Human;
        session = new Session(R, { p1, p2, venue, cfg, difficulty, p2Human, intro: true, partners, final }, S.ui());
        matchStart = performance.now();
        Audio.music(null);
        Audio.play('crowd_cheer', { vol: 0.5 });
        applyOptions();
        session.onFinished = (w) => { mode = 'menu'; S.touchControls(false); onEnd(w === 0, session!); };
      } catch (e) { reportError(e, 'partida'); }
      finally { document.getElementById('fade')!.classList.remove('on'); } // never leave the screen black
    }, 380);
  });
}

function matchStats(s: Session) {
  // doubles: team totals (players = [team A lead, team B lead, team A partner, team B partner])
  const ps = s.match.players;
  const team = (t: 0 | 1) => {
    const mem = ps.filter((_, i) => i % 2 === t);
    const sum = (k: keyof typeof ps[0]['stats']) => mem.reduce((acc, p) => acc + (p.stats[k] as number), 0);
    return { stats: { pointsWon: sum('pointsWon'), aces: sum('aces'), doubleFaults: sum('doubleFaults'), winners: sum('winners'), errors: sum('errors'), smashes: sum('smashes'), netPoints: sum('netPoints'), maxServe: Math.max(...mem.map((p) => p.stats.maxServe)) } };
  };
  const a = team(0), b = team(1);
  const ms = performance.now() - matchStart;
  const mm = Math.floor(ms / 60000), ss = Math.floor((ms % 60000) / 1000);
  return {
    time: `${mm}:${String(ss).padStart(2, '0')}`,
    stats: [
      { label: 'Pontos ganhos', a: a.stats.pointsWon, b: b.stats.pointsWon },
      { label: 'Aces', a: a.stats.aces, b: b.stats.aces },
      { label: 'Duplas faltas', a: a.stats.doubleFaults, b: b.stats.doubleFaults },
      { label: 'Winners', a: a.stats.winners, b: b.stats.winners },
      { label: 'Erros', a: a.stats.errors, b: b.stats.errors },
      { label: 'Smashes', a: a.stats.smashes, b: b.stats.smashes },
      { label: 'Pontos na rede', a: a.stats.netPoints, b: b.stats.netPoints },
      { label: 'Saque mais rápido', a: `${a.stats.maxServe} km/h`, b: `${b.stats.maxServe} km/h` },
    ],
  };
}

function startExhibition(p1: PlayerDef, p2: PlayerDef, setup: S.ExhibitionSetup, partners?: [PlayerDef, PlayerDef]) {
  const cfg: MatchConfig = { ...defaultConfig(), sets: setup.sets, gamesPerSet: setup.games, tiebreakAt: setup.games };
  playMatch(p1, p2, setup.venue, cfg, setup.difficulty, setup.twoPlayers, `${partners ? 'DUPLAS · ' : ''}${setup.sets === 1 ? 'SET ÚNICO' : 'MELHOR DE 3'} · ${setup.games} ${setup.games === 1 ? 'GAME' : 'GAMES'}`, (won, s) => {
    const st = matchStats(s);
    const sets = s.match.score.setHistory;
    Audio.music('music_victory');
    S.resultsScreen({ a: p1, b: p2, winner: won ? 0 : 1, sets, ...st, title: setup.twoPlayers ? `${(won ? p1 : p2).short} VENCE!` : won ? 'VITÓRIA!' : 'DERROTA', lose: !won && !setup.twoPlayers }, [
      ['REVANCHE', () => startExhibition(p1, p2, setup, partners)],
      ['MENU PRINCIPAL', () => { endSession(); toMenu(); }],
    ]);
  }, partners);
}

// ------------------------------------------------------------------ arcade
function startArcade(me: PlayerDef) {
  const others = PLAYERS.filter((p) => p.id !== me.id && !p.unlock).sort(() => Math.random() - 0.5).slice(0, 4);
  const venues = [VENUES[0], atTime(VENUES[1], 'day'), atTime(VENUES[2], 'sunset'), atTime(VENUES[0], 'night')];
  const ladder = others.map((p, i) => ({ p, v: venues[i] }));
  ladder.push({ p: PLAYERS.find((p) => p.id === 'muro')!, v: VENUES[3] });
  const diffs: DifficultyId[] = ['easy', 'normal', 'normal', 'hard', 'boss'];
  const run = (stageI: number) => {
    endSession();
    attract();
    mode = 'menu';
    S.arcadeLadder(stageI, ladder, me, () => {
      const { p, v } = ladder[stageI];
      const cfg: MatchConfig = { ...defaultConfig(), sets: 1, gamesPerSet: stageI === 4 ? 3 : 2, tiebreakAt: stageI === 4 ? 3 : 2 };
      playMatch(me, p, v, cfg, diffs[stageI], false, `ARCADE ${stageI + 1}/5`, (won, s) => {
        const st = matchStats(s);
        if (won && stageI === ladder.length - 1) {
          Save.data.arcadeWins++;
          if (!Save.data.unlocked.includes('muro')) Save.data.unlocked.push('muro');
          Save.flush();
          Audio.music('music_victory');
          S.resultsScreen({ a: me, b: p, winner: 0, sets: s.match.score.setHistory, ...st, title: 'CAMPEÃO DO CIRCUITO!', lose: false, badge: 'assets/ui/icons/victory.webp' }, [
            ['CRÉDITOS', () => { endSession(); S.creditsScreen(toMenu); }],
            ['MENU PRINCIPAL', () => { endSession(); toMenu(); }],
          ]);
          return;
        }
        if (won) {
          Audio.music('music_victory');
          S.resultsScreen({ a: me, b: p, winner: 0, sets: s.match.score.setHistory, ...st, title: 'VITÓRIA!', lose: false }, [['PRÓXIMA PARTIDA', () => run(stageI + 1)], ['MENU PRINCIPAL', () => { endSession(); toMenu(); }]]);
        } else {
          S.resultsScreen({ a: me, b: p, winner: 1, sets: s.match.score.setHistory, ...st, title: 'DERROTA', lose: true }, [
            ['CONTINUAR', () => run(stageI)],
            ['MENU PRINCIPAL', () => { endSession(); toMenu(); }],
          ]);
        }
      }, undefined, stageI === ladder.length - 1);
    }, () => { endSession(); toMenu(); });
  };
  run(0);
}

// ------------------------------------------------------------------ career (Circuito)
function startCareer() {
  // three career slots: continue one, or create a player in an empty one
  const slots = listCareers();
  const missing = slots.filter((c): c is CareerData => !!c && !Portraits.has(c.me.id)).map((c) => c.me);
  const show = () => C.slotScreen(slots, (i) => {
    setSlot(i);
    const c = slots[i];
    if (c) { careerHome(c); return; }
    C.createPlayer((me) => {
      const nc = newCareer(me);
      saveCareer(nc);
      renderPortraits([me]).then(() => C.messagePanel('BEM-VINDO AO CIRCUITO', [`${me.name} começa lá embaixo: nº ${rankOf(nc.points)} do mundo.`, 'Jogue Futures e amistosos para chegar ao top 700 e entrar nos Challengers. Depois vêm os torneios GOLD e os Grand Slams.', 'Os minigames de treino sobem seus atributos uma vez por semana cada.'], 'VAMOS', () => careerHome(nc)));
    }, startCareer);
  }, (i) => {
    const c = slots[i]!;
    C.confirmPanel('APAGAR CARREIRA?', [`A carreira de ${c.me.name} (nº ${rankOf(c.points)}, ${c.titles.length} título(s)) será apagada.`, 'Isso não pode ser desfeito.'], 'SIM, APAGAR', 'CANCELAR', () => { clearCareer(i); startCareer(); }, startCareer);
  }, toMenu);
  if (missing.length) renderPortraits(missing).then(show); else show();
}

function careerHome(c: CareerData) {
  mode = 'menu';
  setTour(c.me.body);
  if (!session || !session.opts.demo) attract();
  Audio.music('music_menu');
  c.bestRank = Math.min(c.bestRank, rankOf(c.points));
  saveCareer(c);
  C.careerHub(c, {
    play: () => careerEvent(c, SEASON[c.week], 0, [], []),
    friendly: () => careerFriendly(c),
    train: () => C.trainingMenu(c.trained ?? [], (kind) => startTraining(c.me, kind, (gained) => {
      // each minigame raises its own attribute, once a week
      c.trained = [...(c.trained ?? []), kind];
      const k = TRAIN_STAT[kind];
      c.me.stats[k] = Math.min(99, c.me.stats[k] + gained * 2);
      saveCareer(c); careerHome(c);
    }, (c.trained ?? []).includes(kind)), () => careerHome(c)),
    ranking: () => C.rankingScreen(c, () => careerHome(c)),
    evolve: () => C.evolveScreen(c, () => { saveCareer(c); careerHome(c); }),
    partner: () => C.partnerScreen(c, () => { saveCareer(c); careerHome(c); }),
    skip: () => { advanceWeek(c); careerHome(c); },
    restart: () => C.confirmPanel('NOVA CARREIRA?', [`A carreira de ${c.me.name} (nº ${rankOf(c.points)}, ${c.titles.length} título(s)) será apagada.`, 'Isso não pode ser desfeito.'], 'SIM, APAGAR', 'CANCELAR',
      () => { clearCareer(); startCareer(); }, () => careerHome(c)),
    quit: () => { saveCareer(c); toMenu(); },
  });
}

function advanceWeek(c: CareerData) {
  c.week++;
  c.trained = [];
  if (c.week >= SEASON.length) { c.week = 0; c.season++; c.points = Math.round(c.points * 0.7); } // ranking points age at season end
  saveCareer(c);
}

function careerPartner(c: CareerData, rankHint: number): PlayerDef {
  return PLAYERS.find((p) => p.id === c.partnerId) ?? rival(Math.max(1, rankHint), 7);
}

function careerEvent(c: CareerData, ev: EventDef, round: number, opps: PlayerDef[], results: (boolean | null)[]) {
  const salt = c.season * 100 + c.week;
  opps[round] ??= drawOpponent(ev, round, salt);
  const partner = ev.doubles ? careerPartner(c, rankOf(c.points)) : null;
  C.bracketScreen(ev, round, opps, results, c.me, partner, () => {
    const cat = CATEGORY[ev.category];
    const diff = cat.diff[Math.min(cat.diff.length - 1, round + (cat.diff.length - ev.rounds))];
    const cfg: MatchConfig = { ...defaultConfig(), sets: 1, gamesPerSet: cat.games, tiebreakAt: cat.games };
    const venue = atTime(venueOf(ev.venue), ev.category === 'slam' || ev.category === 'gold1000' ? (round >= ev.rounds - 2 ? 'night' : 'sunset') : ev.category === 'challenger' ? 'day' : round === ev.rounds - 1 ? 'sunset' : 'day');
    const oppPartner = ev.doubles ? drawOpponent(ev, round, salt + 991) : undefined;
    const names = ROUND_NAMES(ev.rounds);
    playMatch(c.me, opps[round], venue, cfg, diff, false, `${cat.label} · ${names[round]}`, (won, s) => {
      results[round] = won;
      const roundsWon = round + (won ? 1 : 0);
      const finished = !won || round === ev.rounds - 1;
      const st = matchStats(s);
      if (won) c.statPoints += 1;
      if (!finished) {
        Audio.music('music_victory');
        S.resultsScreen({ a: c.me, b: opps[round], winner: 0, sets: s.match.score.setHistory, ...st, title: `${names[round]}: VITÓRIA!`, lose: false }, [['PRÓXIMA RODADA', () => { endSession(); careerEvent(c, ev, round + 1, opps, results); }]]);
        return;
      }
      const idx = roundsWon + (cat.points.length - 1 - ev.rounds);
      const pts = cat.points[Math.max(0, idx)], prize = cat.prize[Math.max(0, idx)];
      const before = rankOf(c.points);
      c.points += pts; c.money += prize;
      const champion = won && round === ev.rounds - 1;
      if (champion) c.titles.push({ name: ev.name, category: ev.category, season: c.season });
      c.results.push({ event: ev.name, reached: champion ? 'CAMPEÃO' : names[round], season: c.season });
      const after = rankOf(c.points);
      advanceWeek(c);
      Audio.music('music_victory');
      S.resultsScreen({ a: c.me, b: opps[round], winner: won ? 0 : 1, sets: s.match.score.setHistory, ...st, title: champion ? 'CAMPEÃO!' : won ? 'VITÓRIA!' : 'ELIMINADO', lose: !won }, [['CONTINUAR', () => {
        endSession();
        C.messagePanel(champion ? `CAMPEÃO DO ${cat.label}!` : 'FIM DO TORNEIO', [`${ev.name}: ${champion ? 'título!' : names[round].toLowerCase()}`, `+${pts} pontos · +$ ${prize.toLocaleString('pt-BR')}`, `Ranking: nº ${before} → nº ${after}${after === 1 ? ' · NÚMERO 1 DO MUNDO!' : ''}`], 'CONTINUAR', () => careerHome(c), champion);
      }]]);
    }, ev.doubles && partner && oppPartner ? [partner, oppPartner] : undefined, round === ev.rounds - 1);
  }, () => { advanceWeek(c); careerHome(c); });
}

function careerFriendly(c: CareerData) {
  const r = rankOf(c.points);
  const opp = rival(Math.max(1, Math.round(r * (0.6 + Math.random() * 0.8))), Date.now() % 1000);
  const venue = VENUES[Math.floor(Math.random() * VENUES.length)];
  const cfg: MatchConfig = { ...defaultConfig(), sets: 1, gamesPerSet: 2, tiebreakAt: 2 };
  playMatch(c.me, opp, venue, cfg, r > 150 ? 'easy' : r > 40 ? 'normal' : 'hard', false, 'AMISTOSO', (won, s) => {
    const prize = won ? 1500 : 400;
    c.money += prize;
    if (won) c.statPoints += 1;
    saveCareer(c);
    Audio.music('music_victory');
    S.resultsScreen({ a: c.me, b: opp, winner: won ? 0 : 1, sets: s.match.score.setHistory, ...matchStats(s), title: won ? 'VITÓRIA NO AMISTOSO' : 'DERROTA NO AMISTOSO', lose: !won }, [['VOLTAR AO CIRCUITO', () => { endSession(); careerHome(c); }]]);
  });
}

// ------------------------------------------------------------------ training minigames
const TRAIN_STAT: Record<TrainKind, 'technique' | 'speed' | 'power'> = { precision: 'technique', speed: 'speed', power: 'power' };
const TRAIN_INFO: Record<TrainKind, { title: string; medals: [number, number, number] }> = {
  precision: { title: 'TREINO DE PRECISÃO', medals: [250, 600, 1200] },
  speed: { title: 'MÁQUINA RÁPIDA', medals: [100, 220, 380] },
  power: { title: 'POTÊNCIA', medals: [250, 550, 900] },
};
function startTraining(me: PlayerDef, kind: TrainKind = 'precision', onDone?: (gained: number) => void, done = false) {
  const info = TRAIN_INFO[kind];
  const coach = PLAYERS.find((p) => p.id !== me.id)!;
  const venue = VENUES[0];
  document.getElementById('fade')!.classList.add('on');
  setTimeout(() => document.getElementById('fade')!.classList.remove('on'), 2500); // safety net against a black screen
  setTimeout(() => {
    endSession();
    mode = 'training';
    session = new Session(R, { p1: me, p2: coach, venue, cfg: defaultConfig(), difficulty: 'normal', p2Human: false }, S.ui());
    applyOptions();
    const m = session.match;
    m.training = true;
    if (kind === 'speed') m.trainCfg = { speed: [24, 31], width: 8.6, delay: 0.55 };
    if (kind === 'power') m.trainCfg = { speed: [17, 22], width: 4.5, delay: 1 };
    session.hud?.el.querySelectorAll('.top, .score-box').forEach((e) => ((e as HTMLElement).style.visibility = 'hidden'));
    m.setupPoint();
    Audio.music('music_match');
    // targets
    const targets: { mesh: THREE.Mesh; x: number; z: number; r: number; pts: number }[] = [];
    const mk = (x: number, z: number, r: number, pts: number, color: string) => {
      const mesh = new THREE.Mesh(new THREE.RingGeometry(r * 0.8, r, 48), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.6, transparent: true, opacity: 0.85, depthWrite: false }));
      const fill = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.18, depthWrite: false }));
      mesh.add(fill);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.02, z);
      R.scene.add(mesh);
      targets.push({ mesh, x, z, r, pts });
    };
    const layout = () => {
      for (const t of targets) R.scene.remove(t.mesh);
      targets.length = 0;
      mk((Math.random() < 0.5 ? -1 : 1) * (2.4 + Math.random() * 1.2), -(9 + Math.random() * 2), 0.9, 100, '#f5c542');
      mk((Math.random() - 0.5) * 4, -(4.5 + Math.random() * 2), 1.2, 50, '#3ff7ff');
      mk((Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 2), -(10 + Math.random() * 1.2), 1.4, 30, '#ff4d5a');
    };
    if (kind === 'precision') layout();
    let score = 0, time = 60, combo = 0, best = 0;
    const box = document.createElement('div');
    box.className = 'banner';
    box.style.top = '70px';
    box.innerHTML = '<div style="font-size:clamp(16px, 2.6vw, 30px)"></div>';
    S.ui().appendChild(box);
    const paint = () => ((box.firstElementChild as HTMLElement).textContent = `${info.title} · ${score} PTS · ${Math.ceil(time)}s${combo > 1 ? ` · x${combo}` : ''}`);
    paint();
    if (kind === 'speed') {
      // return as many fast, wide balls as possible: every one back in court scores, streaks score more
      m.onTrainingLand = (_p, inCourt) => {
        if (inCourt) { combo++; best = Math.max(best, combo); const pts = 10 + Math.min(combo, 10) * 2; score += pts; session!.hud?.call(`+${pts}`, combo > 2 ? `SEQUÊNCIA x${combo}` : 'BOA!', 'gold', 0.7); Audio.play('jingle_point', { vol: 0.4 }); }
        else { combo = 0; session!.hud?.call('FORA', '', 'red', 0.7); }
        paint();
      };
      m.onTrainingMiss = () => { combo = 0; session!.hud?.call('PERDEU', '', 'red', 0.7); paint(); };
    } else if (kind === 'power') {
      // hit hard and keep it in: the speed above 60 km/h scores
      m.onTrainingLand = (_p, inCourt) => {
        const kmh = Math.round(m.lastShotKmh);
        if (inCourt) { const pts = Math.max(5, kmh - 60); score += pts; best = Math.max(best, kmh); session!.hud?.call(`${kmh} KM/H`, `+${pts}`, kmh >= 130 ? 'gold' : 'green', 0.9); Audio.play(kmh >= 130 ? 'crowd_ooh' : 'jingle_point', { vol: 0.45 }); }
        else session!.hud?.call('FORA', `${kmh} km/h não conta`, 'red', 0.8);
        paint();
      };
    } else m.onTrainingLand = (p, inCourt) => {
      let hit = false;
      for (const t of targets) {
        if (Math.hypot(p.x - t.x, p.z - t.z) < t.r) {
          hit = true;
          combo++;
          const pts = t.pts * Math.min(combo, 4);
          score += pts;
          session!.hud?.call(`+${pts}`, combo > 1 ? `COMBO x${combo}` : 'NA MOSCA!', 'gold', 1);
          session!.fx.burst(new THREE.Vector3(t.x, 0.2, t.z), { n: 60, color: (t.mesh.material as THREE.MeshStandardMaterial).color, speed: 5, up: 1.4, size: 0.14, life: 0.9, grav: 4 });
          Audio.play('jingle_point', { vol: 0.6 });
          Audio.play('crowd_cheer', { vol: 0.35 });
          layout();
          break;
        }
      }
      if (!hit) { combo = 0; if (!inCourt) session!.hud?.call('FORA', '', 'red', 0.8); }
      paint();
    };
    const cleanup = () => {
      clearInterval(timer);
      box.remove();
      for (const t of targets) { R.scene.remove(t.mesh); t.mesh.geometry.dispose(); }
    };
    const timer = setInterval(() => {
      if (!session || session.match !== m) { cleanup(); return; }
      if (paused) return;
      time -= 0.25;
      paint();
      if (time <= 0) {
        cleanup();
        modeCleanup = null;
        const recs = Save.data.records as { trainingBest: number; train?: Record<string, number> };
        recs.train ??= {};
        const prev = kind === 'precision' ? recs.trainingBest : recs.train[kind] ?? 0;
        const record = Math.max(score, prev);
        const isRecord = score > prev;
        if (kind === 'precision') recs.trainingBest = record; else recs.train[kind] = record;
        Save.flush();
        const [b1, b2, b3] = info.medals;
        const tier = score >= b3 ? 3 : score >= b2 ? 2 : score >= b1 ? 1 : 0;
        const medal = ['—', 'BRONZE', 'PRATA', 'OURO'][tier];
        const gained = onDone && !done ? tier : 0;
        const statName = { technique: 'TÉCNICA', speed: 'VELOCIDADE', power: 'FORÇA' }[TRAIN_STAT[kind]];
        const extra = kind === 'speed' ? [{ label: 'Maior sequência', a: best, b: '' }] : kind === 'power' ? [{ label: 'Bola mais forte', a: `${best} km/h`, b: '' }] : [];
        S.resultsScreen({ a: me, b: coach, winner: 0, sets: [], time: '1:00', stats: [{ label: 'Pontos', a: score, b: '' }, ...extra, { label: 'Recorde', a: record, b: isRecord ? 'NOVO!' : '' }, { label: 'Medalha', a: medal, b: '' },
          ...(onDone ? [{ label: statName, a: done ? 'já treinou esta semana' : gained ? `+${gained * 2}` : 'precisa de medalha', b: '' }] : [])], title: isRecord ? 'NOVO RECORDE!' : 'FIM DO TREINO', lose: false, badge: tier ? `assets/ui/icons/medal_${['', 'bronze', 'silver', 'gold'][tier]}.webp` : undefined },
          onDone ? [['VOLTAR AO CIRCUITO', () => { endSession(); onDone(gained); }]] : [
          ['DE NOVO', () => startTraining(me, kind)],
          ['MENU PRINCIPAL', () => { endSession(); toMenu(); }],
        ]);
      }
    }, 250);
    modeCleanup = cleanup;
    session.onFinished = () => {};
    session.skipIntro();
    document.getElementById('fade')!.classList.remove('on');
  }, 380);
}

// ------------------------------------------------------------------ pause & skip
Input.onAction((a) => {
  if (mode === 'menu' || !session) return;
  if (a === 'pause' && !paused) {
    paused = true;
    session.match.paused = true;
    const openPause = () => S.pauseMenu(
      () => { paused = false; session!.match.paused = false; },
      () => { paused = false; endSession(); toMenu(); },
      () => S.optionsScreen(openPause, applyOptions), // back from options returns to the pause menu
    );
    openPause();
  } else if ((a === 'confirm') && !paused) {
    session.requestSkip();
  }
});

// ------------------------------------------------------------------ boot
async function boot() {
  Save.load();
  Input.init();
  // language: chosen once on the first launch (Options can change it later)
  if (!Save.data.options.lang) {
    Save.data.options.lang = await new Promise<'pt' | 'en'>((res) => S.languagePicker(res));
    Save.flush();
  }
  initLang(Save.data.options.lang);
  const load = S.loadingScreen();
  await Assets.loadAll({ ...CORE_ASSETS, hdr: [...VENUES.map((v) => `sky/${v.hdri}.jpg`), 'sky/sunset.jpg', 'sky/night.jpg'] }, (f) => load.set(f * 0.85));
  await Assets.loadExtraClips('models/mixamo_clips.json'); // optional motion-capture moves
  await Audio.init();
  load.set(0.9);
  await renderPortraits(PLAYERS);
  load.set(1);
  applyOptions();
  frame();
  attract();
  load.close();
  S.titleScreen(() => { enterFullscreen(); toMenu(); });
  registerServiceWorker();
  // on-screen pause button and tap-to-skip (intro / replay / match end) for touch devices
  const pb = document.createElement('button');
  pb.className = 'pausebtn';
  pb.textContent = 'II';
  pb.setAttribute('aria-label', 'Pausa');
  pb.addEventListener('click', (e) => { e.stopPropagation(); Input.trigger('pause'); });
  S.ui().appendChild(pb);
  // any tap skips intro / replay / match end, including taps on GOLPE, SLICE, LOB or the stick
  // (players press GOLPE to get on with the next serve; ignoring it felt like a freeze)
  document.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('.pausebtn, .overlay, .panel, .screen')) return;
    if (mode === 'menu' || !session || paused) return;
    if (session.flow === 'intro' || session.flow === 'replay' || session.flow === 'matchEnd') session.requestSkip();
  }, { capture: true });
  // expose for automated tests
  (window as unknown as { __game: unknown }).__game = { get session() { return session; }, R, Athlete, PLAYERS, rival, setTour, Audio, simulate: (sec: number) => { for (let t = 0; t < sec && session; t += 1 / 60) { session.update(1 / 60); Input.endFrame(); } },
    touch: (t: Parameters<typeof Input.setTouch>[0]) => Input.setTouch(t),
    demoDoubles: (i: number) => { endSession(); session = new Session(R, { p1: PLAYERS[0], p2: PLAYERS[1], partners: [PLAYERS[5], PLAYERS[6]], venue: VENUES[i], cfg: defaultConfig(), difficulty: 'hard', p2Human: false }, S.ui()); session.skipIntro(); return 'ok'; },
    demoVenue: (i: number, time: 'day' | 'sunset' | 'night' = 'day') => { endSession(); session = new Session(R, { p1: PLAYERS[i * 2 % 8], p2: PLAYERS[(i * 2 + 1) % 8], venue: atTime(VENUES[i], time), cfg: defaultConfig(), difficulty: 'hard', p2Human: false }, S.ui()); session.skipIntro(); return 'ok'; } };
}

boot().catch((e) => {
  console.error(e);
  const msg = e instanceof Error ? e.message : (e && (e as Event).type) ? `falha ao carregar ${((e as Event).target as HTMLImageElement | null)?.src ?? 'um arquivo'}` : String(e);
  const el = document.createElement('div');
  el.className = 'loading';
  el.innerHTML = '<div class="inner"><h2 style="font-family:Anton,sans-serif;letter-spacing:2px">ERRO AO CARREGAR</h2><p class="tip"></p><pre style="white-space:pre-wrap;color:#f88;font-size:12px;text-align:left;max-height:30vh;overflow:auto"></pre><button class="item retry" style="margin-top:14px">TENTAR DE NOVO</button><p class="tip" style="font-size:14px;opacity:.7">Verifique a conexão. Se repetir, feche a aba e abra o jogo de novo.</p></div>';
  el.querySelector('.retry')!.addEventListener('click', () => location.reload());
  el.querySelector('.tip')!.textContent = msg === 'Load failed' || msg === 'Failed to fetch' ? 'Falha de rede ao baixar os arquivos do jogo' : msg;
  el.querySelector('pre')!.textContent = String((e as Error)?.stack ?? '');
  document.getElementById('ui')!.replaceChildren(el);
});
