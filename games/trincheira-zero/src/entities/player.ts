import Phaser from 'phaser';
import { JUMP_V, RUN_V, MAX_FALL, GROUND_Y } from '../config';
import { WEAPONS, fuseKey } from '../data/weapons';
import { sfx } from '../audio/sfx';
import { Grenade } from './projectiles';
import { legBob } from '../gfx/art';

export class Player extends Phaser.Physics.Arcade.Sprite {
  m: any; facing = 1; dead = false; deadUntil = 0; invulnUntil = 0;
  weapon: { id: string; ammo: number; until?: number } = { id: 'pistol', ammo: Infinity };
  grenades = 10; colete = false; nextShot = 0; nextBomb = 0; knifeUntil = 0; throwUntil = 0;
  dropUntil = 0; vehicle: any = null; lastCrate = { id: '', t: -99999 }; crouching = false; sweepT = 0;
  isVehicle = false; curLegs = 'stand'; wasOnGround = true; fallVy = 0; landUntil = 0; deathStart = 0;

  constructor(m: any, x: number, y: number, tex: string) {
    super(m, x, y, tex, 'stand_fwd');
    this.m = m;
    m.add.existing(this);
    m.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(6);
    this.B.setSize(10, 24, false).setOffset(7, 4).setMaxVelocityY(MAX_FALL);
  }
  get B() { return this.body as Phaser.Physics.Arcade.Body; }
  get onGround() { return this.B.blocked.down || this.B.touching.down; }

  canBeHit() { return !this.dead && !this.vehicle && this.m.T >= this.invulnUntil && !this.m.missionDone; }

  tick(t: number, dt: number) {
    const m = this.m, I = m.in, B = this.B;
    if (this.dead) {
      if (B.blocked.down) B.setVelocityX(0);
      const dt0 = t - this.deathStart;
      this.setFrame(dt0 < 140 ? 'die0' : dt0 < 420 && !B.blocked.down ? 'dead0' : 'dead1');
      if (t >= this.deadUntil) m.afterDeath();
      return;
    }
    if (this.vehicle) { this.setPosition(this.vehicle.x, this.vehicle.y - 4); return; }
    if (m.missionDone) { B.setVelocityX(0); if (this.onGround) this.setFrame('victory'); return; }

    const onG = this.onGround;
    // aterrissagem: quadro de impacto + poeira
    if (onG && !this.wasOnGround && this.fallVy > 160) {
      this.landUntil = t + 90;
      m.dust(this.x - 6, this.y, true); m.dust(this.x + 6, this.y);
    }
    if (!onG) this.fallVy = B.velocity.y;
    this.wasOnGround = onG;
    // entrar no veículo: ↓ + pulo perto do Tatu vazio
    if (I.down && I.jumpP && onG) {
      const v = m.misc.getChildren().find((o: any) => o.isVehicle && o.alive && !o.occupied && !o.dyingAt && Math.abs(o.x - this.x) < 26 && Math.abs(o.y - this.y) < 20);
      if (v) { this.enterVehicle(v); return; }
    }
    let dir = (I.right ? 1 : 0) - (I.left ? 1 : 0);
    this.crouching = onG && I.down;
    if (dir) this.facing = dir;
    const speed = this.crouching ? 40 : RUN_V;
    const target = dir * speed;
    if (m.weather === 'rain' && onG) B.setVelocityX(Phaser.Math.Linear(B.velocity.x, target, 0.08));
    else B.setVelocityX(target);

    if (I.jumpP && onG) {
      if (I.down && m.onPlatform(this)) this.dropUntil = t + 260;
      else { B.setVelocityY(JUMP_V); sfx.jump(); m.dust(this.x, this.y); }
    }
    // hitbox menor abaixado
    if (this.crouching) B.setSize(10, 13, false).setOffset(7, 15);
    else B.setSize(10, 24, false).setOffset(7, 4);

    let aim = 'fwd';
    if (I.up) aim = 'up';
    else if (!onG && I.down) aim = 'down';

    if (this.weapon.until && t > this.weapon.until) this.setWeapon('pistol');
    if (I.fire && t >= this.nextShot) this.shoot(aim, t);
    else if (!I.fire) this.sweepT = 0;
    if (I.bombP && this.grenades > 0 && t >= this.nextBomb) this.throwGrenade(t);

    let legs: string;
    if (!onG) legs = B.velocity.y < 40 ? 'jump' : 'fall';
    else if (this.crouching) legs = 'crouch';
    else if (t < this.landUntil) legs = 'land';
    else if (Math.abs(B.velocity.x) > 5) legs = 'run' + (Math.floor(t / 72) % 8);
    else legs = Math.floor(t / 480) % 2 ? 'stand2' : 'stand';
    if (legs !== this.curLegs && (legs === 'run0' || legs === 'run4')) m.dust(this.x - this.facing * 5, this.y, this.facing < 0);
    this.curLegs = legs;
    const arms = t < this.knifeUntil ? 'knife' : t < this.throwUntil ? 'throw' : (this.crouching && aim === 'down' ? 'fwd' : aim);
    this.setFrame(`${legs}_${arms}`);
    this.setFlipX(this.facing < 0);
    this.setAlpha(t < this.invulnUntil ? (Math.floor(t / 70) % 2 ? 0.35 : 1) : 1);
  }

  muzzle(aim: string) {
    const c = legBob(this.curLegs);
    if (aim === 'up') return { x: this.x + this.facing * 1, y: this.y - 28 + c, a: -Math.PI / 2 };
    if (aim === 'down') return { x: this.x + this.facing * 1, y: this.y - 2, a: Math.PI / 2 };
    return { x: this.x + this.facing * 11, y: this.y - 16 + c, a: this.facing > 0 ? 0 : Math.PI };
  }

  shoot(aim: string, t: number) {
    const m = this.m;
    // faca automática se houver inimigo colado (GDD 3.1)
    const close = m.targets.getChildren().find((e: any) => e.alive && e.melee && e.hittable && e.state !== 'SURRENDER' &&
      (e.x - this.x) * this.facing > -4 && (e.x - this.x) * this.facing < 18 && Math.abs(e.y - this.y) < 20);
    if (close && aim === 'fwd') {
      close.hurt(3, { kind: 'knife', x: close.x, y: close.y - 12 });
      this.knifeUntil = t + 200; this.nextShot = t + 260; m.usedKnife = true;
      sfx.knife();
      return;
    }
    const def = WEAPONS[this.weapon.id];
    const mz = this.muzzle(aim);
    if (def.kind === 'melee') { this.hammer(t); return; }
    let a = mz.a;
    if (def.sweep) { this.sweepT += 1; a += Math.sin(this.sweepT * 0.5) * (10 * Math.PI / 180); }
    m.fireWeapon(mz.x, mz.y, a, def);
    this.nextShot = t + def.rate;
    if (this.weapon.id !== 'pistol') {
      this.weapon.ammo--;
      if (this.weapon.ammo <= 0) { this.setWeapon('pistol'); m.banner('SEM MUNICAO', 0xc0c0c0, 900); }
    }
  }

  hammer(t: number) {
    const m = this.m;
    const x0 = this.x, x1 = this.x + this.facing * 30;
    m.targets.getChildren().slice().forEach((e: any) => {
      if (!e.alive || !e.hittable) return;
      const inX = this.facing > 0 ? e.x > x0 - 4 && e.x < x1 : e.x < x0 + 4 && e.x > x1;
      if (inX && Math.abs(e.cy() - (this.y - 14)) < 26) e.hurt(5, { kind: 'melee', x: e.x, y: e.cy() });
    });
    const img = m.add.image(this.x + this.facing * 10, this.y - 16, 'items', 'hammer').setDepth(7).setOrigin(0.5, 1).setFlipX(this.facing < 0);
    img.setAngle(-90 * this.facing);
    m.tweens.add({ targets: img, angle: 60 * this.facing, duration: 140, onComplete: () => img.destroy() });
    this.knifeUntil = t + 180; this.nextShot = t + WEAPONS.H.rate;
    sfx.knife();
  }

  throwGrenade(t: number) {
    const m = this.m;
    this.grenades--;
    const vx = this.facing * 135 + this.B.velocity.x * 0.4;
    new Grenade(m, this.x + this.facing * 4, this.y - 22, vx, -210, 'p');
    this.throwUntil = t + 220; this.nextBomb = t + 350;
    sfx.grenade();
  }

  setWeapon(id: string, ammo?: number, until?: number) {
    this.weapon = { id, ammo: ammo ?? WEAPONS[id].ammo, until };
  }

  /** Caixa de arma; duas caixas diferentes em até 5 s viram arma híbrida (GDD 15.1). */
  pickCrate(letter: string) {
    const m = this.m;
    if (letter === 'G') { this.grenades += 10; m.banner('GRANADAS +10', 0x80ff80, 900); sfx.crate(); return; }
    const t = m.T;
    const cur = this.weapon.id;
    const base = WEAPONS[letter];
    if (WEAPONS[cur]?.base && cur !== letter && t - this.lastCrate.t <= 5000) {
      const key = fuseKey(cur, letter);
      const hy = WEAPONS[key];
      if (hy) {
        const ammo = Math.round((this.weapon.ammo + base.ammo) * 0.5);
        this.setWeapon(key, ammo);
        this.lastCrate = { id: '', t: -99999 };
        m.banner('FUSAO! ' + hy.name, 0xffe040, 1500);
        m.flashScreen(0xffffff, 0.5);
        sfx.fuse();
        return;
      }
    }
    if (cur === letter) this.weapon.ammo += base.ammo;
    else this.setWeapon(letter);
    this.lastCrate = { id: letter, t };
    m.banner('ARMA NOVA! ' + base.name, base.color, 1100);
    sfx.crate();
  }

  hurt() {
    if (!this.canBeHit()) return;
    if (this.colete) {
      this.colete = false;
      this.invulnUntil = this.m.T + 1200;
      this.m.banner('O COLETE SEGUROU!', 0x80ff80, 900);
      sfx.hurt();
      return;
    }
    this.die();
  }

  die() {
    const m = this.m;
    if (this.dead) return;
    this.dead = true;
    this.deadUntil = m.T + 1400; this.deathStart = m.T;
    this.setVisible(true).setAlpha(1);
    this.B.enable = true;
    this.setFrame('dead0');
    this.B.setSize(10, 24, false).setOffset(7, 4);
    this.B.setVelocity(-this.facing * 60, -160);
    sfx.die();
    m.onPlayerDeath();
  }

  respawn() {
    const m = this.m;
    this.dead = false;
    this.setPosition(m.camX + 50, 30);
    this.B.setVelocity(0, 0);
    this.invulnUntil = m.T + 2200;
    this.setWeapon('pistol');
    this.grenades = 10;
    this.colete = false;
  }

  enterVehicle(v: any) {
    this.vehicle = v; v.occupied = true; v.enteredAt = this.m.T;
    this.setVisible(false);
    this.B.enable = false;
    this.m.usedVehicle = true;
    this.m.banner('TATU!', 0x80ff80, 700);
    sfx.crate();
  }

  exitVehicle(kill: boolean) {
    const v = this.vehicle;
    if (!v) return;
    v.occupied = false;
    this.vehicle = null;
    this.setVisible(true);
    this.B.enable = true;
    this.setPosition(v.x, v.y - 26);
    this.B.setVelocity(0, -230);
    this.invulnUntil = this.m.T + 1000;
    if (kill) { this.invulnUntil = 0; this.die(); }
  }

  victory() { this.setFrame('victory'); this.B.setVelocityX(0); if (this.y > GROUND_Y) this.y = GROUND_Y; }
}
