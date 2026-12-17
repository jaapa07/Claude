import { isTouchDevice } from '../util/touch';
import Phaser from 'phaser';
import { W, H } from '../config';
import { T } from '../gfx/font';
import { Inp } from '../util/input';
import { sfx, audioUnlock } from '../audio/sfx';
import { loadRanking } from './ranking';

export class Title extends Phaser.Scene {
  inp!: Inp; far!: Phaser.GameObjects.TileSprite; mid!: Phaser.GameObjects.TileSprite; credText!: any; prompt!: any; t = 0; clicked = false;
  constructor() { super('Title'); }
  create() {
    this.inp = new Inp(this);
    this.add.image(0, 0, 'sky').setOrigin(0);
    this.far = this.add.tileSprite(0, 76, W, 90, 'far').setOrigin(0);
    this.add.tileSprite(0, 158, W, 14, 'waterbg').setOrigin(0);
    this.mid = this.add.tileSprite(0, 88, W, 110, 'mid').setOrigin(0);
    this.add.tileSprite(0, 192, W, 32, 'ground').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.25).setOrigin(0);

    T(this, W / 2 + 2, 34, 'TRINCHEIRA', 0x401000, 3).setOrigin(0.5);
    T(this, W / 2, 32, 'TRINCHEIRA', 0xffc030, 3).setOrigin(0.5);
    T(this, W / 2 + 2, 64, 'ZERO', 0x401000, 4).setOrigin(0.5);
    T(this, W / 2, 62, 'ZERO', 0xff5030, 4).setOrigin(0.5);
    T(this, W / 2, 88, 'RUN-AND-GUN DE FLIPERAMA', 0xffffff).setOrigin(0.5);

    ['p0', 'p1', 'p2', 'p3'].forEach((k, i) => this.add.sprite(70 + i * 55, 192, k, i % 2 ? 'stand_up' : 'stand_fwd').setOrigin(0.5, 1).setFlipX(i >= 2));

    const top = loadRanking()[0];
    T(this, W / 2, 104, 'RECORDE ' + (top ? `${String(top.score).padStart(7, '0')} ${top.name}` : '0000000 ---'), 0x90e0ff).setOrigin(0.5);
    this.prompt = T(this, W / 2, 124, 'INSERIR FICHA', 0xffffff).setOrigin(0.5);
    T(this, W / 2, 136, isTouchDevice() ? 'FICHA = CREDITO   START = JOGAR' : 'TECLA 5 = FICHA   ENTER = JOGAR', 0xc0c0c0).setOrigin(0.5);
    T(this, W / 2, 200, 'SETAS MOVER  Z PULAR  X ATIRAR  C GRANADA', 0xffffff).setOrigin(0.5);
    T(this, W / 2, 210, 'P PAUSA   _+Z ENTRA/SAI DO TATU', 0xc0c0c0).setOrigin(0.5);
    this.credText = T(this, W - 4, 4, '', 0xffffff).setOrigin(1, 0);
    this.clicked = false;
    this.input.on('pointerdown', () => { window.focus(); this.clicked = true; });
  }
  update(_t: number, dt: number) {
    this.t += dt;
    const I = this.inp.read();
    this.far.tilePositionX += dt * 0.004;
    this.mid.tilePositionX += dt * 0.012;
    const cr = this.registry.get('credits') ?? 0;
    this.credText.setText('CREDITOS ' + String(cr).padStart(2, '0'));
    this.prompt.setText(isTouchDevice() ? 'TOQUE START' : cr > 0 ? 'PRESSIONE ENTER' : 'INSERIR FICHA').setVisible(Math.floor(this.t / 400) % 2 === 0);
    if (I.coinP) { audioUnlock(); this.registry.inc('credits', 1); sfx.coin(); }
    if (I.startP || I.fireP || this.clicked) {
      this.clicked = false;
      audioUnlock();
      if (cr > 0) this.registry.set('credits', cr - 1); // free play se não houver ficha
      sfx.select();
      this.scene.start('CharSelect');
    }
  }
}
