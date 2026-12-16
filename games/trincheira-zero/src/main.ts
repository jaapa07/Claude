import Phaser from 'phaser';
import { W, H, GRAVITY } from './config';
import { audioUnlock } from './audio/sfx';
import { Boot } from './scenes/Boot';
import { Title } from './scenes/Title';
import { CharSelect } from './scenes/CharSelect';
import { Mission } from './scenes/Mission';
import { HUD } from './scenes/HUD';
import { Results } from './scenes/Results';
import { NameEntry } from './scenes/NameEntry';
import { GameOver } from './scenes/GameOver';

const zoom = () => Math.max(1, Math.floor(Math.min(window.innerWidth / W, window.innerHeight / H)));

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  pixelArt: true,
  backgroundColor: '#000000',
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: GRAVITY }, debug: false } },
  scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.CENTER_BOTH, zoom: zoom() },
  input: { gamepad: true },
  scene: [Boot, Title, CharSelect, Mission, HUD, Results, NameEntry, GameOver],
});

window.addEventListener('resize', () => game.scale.setZoom(zoom()));
window.addEventListener('keydown', audioUnlock);
window.addEventListener('pointerdown', audioUnlock);
(window as any).__game = game;
