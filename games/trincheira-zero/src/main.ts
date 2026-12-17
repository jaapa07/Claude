import Phaser from 'phaser';
import { W, H, GRAVITY } from './config';
import { audioUnlock } from './audio/sfx';
import { initTouch, isTouchDevice } from './util/touch';
import { Boot } from './scenes/Boot';
import { Title } from './scenes/Title';
import { CharSelect } from './scenes/CharSelect';
import { Mission } from './scenes/Mission';
import { HUD } from './scenes/HUD';
import { Results } from './scenes/Results';
import { NameEntry } from './scenes/NameEntry';
import { GameOver } from './scenes/GameOver';

// No celular o zoom pode ser fracionário para a tela caber inteira; no PC, só zoom inteiro (pixels nítidos).
const zoom = () => {
  const z = Math.min(window.innerWidth / W, window.innerHeight / H);
  return isTouchDevice() ? Math.max(0.5, z) : Math.max(1, Math.floor(z));
};
initTouch();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  pixelArt: true,
  backgroundColor: '#000000',
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: GRAVITY }, debug: false } },
  scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER, zoom: zoom() },
  input: { gamepad: true },
  scene: [Boot, Title, CharSelect, Mission, HUD, Results, NameEntry, GameOver],
});

const rezoom = () => game.scale.setZoom(zoom());
window.addEventListener('resize', rezoom);
window.addEventListener('orientationchange', () => setTimeout(rezoom, 200));
window.addEventListener('keydown', audioUnlock);
window.addEventListener('pointerdown', audioUnlock);
(window as any).__game = game;
