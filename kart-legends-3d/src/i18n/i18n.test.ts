import { afterEach, describe, expect, it } from 'vitest';
import { installMemoryStorage } from '@/game/save/testUtils';

const storage = installMemoryStorage();
const { SETTINGS_KEY, parseSettings, suggestedLanguage, useSettingsStore } = await import('@/app/settingsStore');
const { MESSAGES, ordinal, t, translate } = await import('./index');
const { pt } = await import('./pt');
const { en } = await import('./en');
const content = await import('./content');
const { keyLabel } = await import('@/game/input/keyLabels');
const { formatDuration } = await import('@/components/ui/format');
const { CHARACTER_IDS, CUP_IDS, ITEM_IDS, KART_IDS, TRACK_IDS } = await import('@/data/ids');
const { ARENA_IDS, BATTLE_GAMES, BATTLE_GAME_IDS } = await import('@/data/battle');
const { FLAMES, METALS, NEONS, OUTFITS, PAINTS } = await import('@/data/customization');
const { TIRES } = await import('@/data/shop');
const data = await import('@/data/en');

const placeholders = (s: string): string[] => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();
const variants = (m: string | { one: string; other: string }): string[] => (typeof m === 'string' ? [m] : [m.one, m.other]);

afterEach(() => {
  useSettingsStore.setState({ language: 'pt', languageChosen: false });
  storage.clear();
});

describe('mensagens', () => {
  it('toda chave do português existe em inglês, com o mesmo formato e os mesmos parâmetros', () => {
    const ptKeys = Object.keys(pt).sort();
    expect(Object.keys(en).sort()).toEqual(ptKeys);
    for (const key of ptKeys as (keyof typeof pt)[]) {
      const a = pt[key];
      const b = en[key];
      expect(typeof b, key).toBe(typeof a);
      // `{one, other}` em um idioma exige plural no outro
      expect(typeof a === 'object', key).toBe(typeof b === 'object');
      const pa = new Set(variants(a).flatMap(placeholders));
      const pb = new Set(variants(b).flatMap(placeholders));
      expect([...pb].sort(), key).toEqual([...pa].sort());
      for (const v of variants(b)) if (key !== 'podium.trophyBefore') expect(v.trim().length, key).toBeGreaterThan(0);
    }
  });

  it('interpola parâmetros e escolhe o plural', () => {
    expect(translate('pt', 'alert.battle.popped', { name: 'Mavi' })).toBe('Você estourou o balão de Mavi!');
    expect(translate('en', 'alert.battle.popped', { name: 'Mavi' })).toBe("You popped Mavi's balloon!");
    expect(translate('en', 'alert.battle.lostCrystals', { count: 1 })).toBe('You lost 1 crystal!');
    expect(translate('en', 'alert.battle.lostCrystals', { count: 3 })).toBe('You lost 3 crystals!');
    expect(translate('pt', 'alert.battle.lostCrystals', { count: 3 })).toBe('Você perdeu 3 cristais!');
    expect(translate('en', 'alert.lap', { n: 2 })).toBe('LAP 2');
    expect(translate('pt', 'alert.lap', { n: 2 })).toBe('VOLTA 2');
    expect(translate('en', 'common.place', { place: ordinal(2, 'en') })).toBe('2nd place');
    expect(translate('pt', 'common.place', { place: ordinal(2, 'pt') })).toBe('2º lugar');
  });

  it('t() segue o idioma das configurações', () => {
    expect(t('hud.go')).toBe('VAI!');
    useSettingsStore.getState().setLanguage('en');
    expect(t('hud.go')).toBe('GO!');
    expect(t('menu.play')).toBe('Play');
    expect(MESSAGES.en['menu.settings']).toBe('Settings');
  });
});

describe('formatos', () => {
  it('posições ordinais', () => {
    const en1 = [1, 2, 3, 4, 8, 11, 12, 13, 21, 22, 23, 101, 111, 112].map((n) => ordinal(n, 'en'));
    expect(en1).toEqual(['1st', '2nd', '3rd', '4th', '8th', '11th', '12th', '13th', '21st', '22nd', '23rd', '101st', '111th', '112th']);
    expect([1, 2, 8].map((n) => ordinal(n, 'pt'))).toEqual(['1º', '2º', '8º']);
  });

  it('nomes de teclas, tempo jogado e condições de desbloqueio', () => {
    expect(['Space', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'AltRight', 'NumpadEnter', 'KeyQ'].map((c) => keyLabel(c, 'en')))
      .toEqual(['Space', 'Left Shift', 'Right Shift', 'Left Ctrl', 'Right Alt', 'Num Enter', 'Q']);
    expect(keyLabel('Space', 'pt')).toBe('Espaço');
    expect(formatDuration(30_000, 'en')).toBe('less than 1 min');
    expect(formatDuration(125 * 60_000, 'en')).toBe('2 h 05 min');
    expect(formatDuration(30_000, 'pt')).toBe('menos de 1 min');
    expect(content.describeUnlock({ type: 'trophy', cup: 'aurora', min: 'gold' }, 'en')).toBe('Earn the gold trophy or better in the Aurora Cup');
    expect(content.describeUnlock({ type: 'trophy', cup: 'aurora', min: 'gold' }, 'pt')).toBe('Conquiste o troféu de ouro ou melhor na Copa Aurora');
    expect(content.describeUnlock({ type: 'wins', count: 1 }, 'en')).toBe('Win 1 race');
    expect(content.coinsText(4000, 'en')).toBe('4,000 coins');
  });
});

describe('dados', () => {
  it('todo item, piloto, kart, pista, copa, arena, minijogo, pneu e adereço tem texto em inglês', () => {
    for (const id of ITEM_IDS) expect(data.ITEMS_EN[id].name && data.ITEMS_EN[id].description).toBeTruthy();
    for (const id of CHARACTER_IDS) expect(data.CHARACTERS_EN[id].title && data.CHARACTERS_EN[id].bio).toBeTruthy();
    for (const id of KART_IDS) expect(data.KARTS_EN[id].name && data.KARTS_EN[id].description).toBeTruthy();
    for (const id of TRACK_IDS) expect(data.TRACKS_EN[id].name && data.TRACKS_EN[id].tagline && data.TRACKS_EN[id].description).toBeTruthy();
    for (const id of CUP_IDS) expect(data.CUPS_EN[id].name && data.CUPS_EN[id].description).toBeTruthy();
    for (const id of ARENA_IDS) expect(data.ARENAS_EN[id].name && data.ARENAS_EN[id].description).toBeTruthy();
    for (const g of BATTLE_GAMES) expect(data.BATTLE_GAMES_EN[g.id].rules.length).toBe(g.rules.length);
    for (const tire of TIRES) expect(data.TIRES_EN[tire.id as keyof typeof data.TIRES_EN]?.name).toBeTruthy();
    const groups = { outfit: OUTFITS, paint: PAINTS, metal: METALS, flame: FLAMES, neon: NEONS } as const;
    for (const [group, options] of Object.entries(groups)) {
      for (const o of options) expect(data.CUSTOM_OPTIONS_EN[group as keyof typeof groups][o.id], `${group}:${o.id}`).toBeTruthy();
    }
  });

  it('nomes próprios dos pilotos não mudam; lugares ganham nome em inglês', () => {
    expect(content.characterName('nilo')).toBe('Nilo');
    expect(content.trackName('cidade-neon', 'en')).toBe('Neon City');
    expect(content.trackName('vale-moinhos', 'en')).toBe('Windmill Valley');
    expect(content.cupName('aurora', 'en')).toBe('Aurora Cup');
    expect(content.trackName('cidade-neon', 'pt')).toBe('Cidade Neon');
    expect(content.itemName('pulso-solar', 'en')).toBe('Solar Pulse');
    expect(content.battleGameName(BATTLE_GAME_IDS[0], 'en')).toBe('Balloon Pop');
    expect(content.customOptionName('tire', 'offroad', 'en')).toBe('Off-road Claw');
    expect(content.customOptionName('paint', 'dourado', 'pt')).toBe('Dourado');
  });
});

describe('idioma nas configurações', () => {
  it('padrão português, sem trocar pelo idioma do navegador; saves antigos sem idioma continuam válidos', () => {
    expect(parseSettings(null)).toMatchObject({ language: 'pt', languageChosen: false });
    expect(parseSettings(JSON.stringify({ quality: 'low' }))).toMatchObject({ quality: 'low', language: 'pt', languageChosen: false });
    expect(parseSettings(JSON.stringify({ language: 'en' }))).toMatchObject({ language: 'en', languageChosen: true });
    expect(parseSettings(JSON.stringify({ language: 'fr' }))).toMatchObject({ language: 'pt', languageChosen: false });
    expect(parseSettings(JSON.stringify({ language: 7 }))).toMatchObject({ language: 'pt' });
  });

  it('só grava o idioma depois de escolhido, e "Restaurar padrões" mantém a escolha', () => {
    const s = useSettingsStore.getState();
    s.setVolume('music', 0.3);
    expect(JSON.parse(storage.getItem(SETTINGS_KEY)!)).not.toHaveProperty('language');
    s.setLanguage('en');
    expect(JSON.parse(storage.getItem(SETTINGS_KEY)!)).toMatchObject({ language: 'en' });
    expect(parseSettings(storage.getItem(SETTINGS_KEY))).toMatchObject({ language: 'en', languageChosen: true });
    useSettingsStore.getState().resetDefaults();
    expect(useSettingsStore.getState().language).toBe('en');
    expect(useSettingsStore.getState().volumes.music).toBe(0.7);
  });

  it('sugestão do navegador (só para destacar a opção na primeira abertura)', () => {
    expect(suggestedLanguage('pt-BR')).toBe('pt');
    expect(suggestedLanguage('pt')).toBe('pt');
    expect(suggestedLanguage('en-US')).toBe('en');
    expect(suggestedLanguage('es-ES')).toBe('en');
    expect(suggestedLanguage('')).toBe('pt');
  });
});
