// 2D UI particles from the UI kit atlas (src/ui/kit/fx_atlas.webp, bundled by style.css: 8 frames × 4 rows of 192 px).
// Rows: brilho (sparkle), impacto (hit burst), rastro (swoosh), bola (spinning ball, loops).
// The atlas is a CSS background, so it only downloads the first time an effect is shown.
export type FxKind = 'brilho' | 'impacto' | 'rastro' | 'bola';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** One-shot sprite burst centred at (x, y) in `parent`'s coordinates. */
export function fxBurst(parent: HTMLElement, kind: Exclude<FxKind, 'bola'>, x: number, y: number, size = 96, rot = 0) {
  if (reduced() || !parent.isConnected) return;
  const d = document.createElement('i');
  d.className = `kfx ${kind}`;
  d.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;transform:rotate(${rot}deg)`;
  parent.appendChild(d);
  setTimeout(() => d.remove(), 400);
}

/** Sparkle at a random spot inside `el` (relative to `parent`). */
export function fxSparkleOn(parent: HTMLElement, el: HTMLElement, size = 70) {
  const p = parent.getBoundingClientRect(), r = el.getBoundingClientRect();
  if (!r.width) return;
  fxBurst(parent, 'brilho', r.left - p.left + r.width * (0.15 + Math.random() * 0.75), r.top - p.top + r.height * (0.15 + Math.random() * 0.7), size * (0.7 + Math.random() * 0.6));
}

/** Looping spinning-ball sprite (inline element). */
export const fxBall = (cls = '') => `<i class="kfx bola loop ${cls}" aria-hidden="true"></i>`;

/** Confirm feedback for any focusable menu element: pressed state + hit burst on the UI layer. */
export function confirmFx(el: HTMLElement) {
  el.classList.add('pressed');
  setTimeout(() => el.classList.remove('pressed'), 140);
  const ui = document.getElementById('ui');
  if (!ui) return;
  const p = ui.getBoundingClientRect(), r = el.getBoundingClientRect();
  if (!r.width) return;
  fxBurst(ui, 'impacto', r.left - p.left + Math.min(64, r.width * 0.2), r.top - p.top + r.height / 2, Math.max(120, Math.min(190, r.height * 2.4)));
}
