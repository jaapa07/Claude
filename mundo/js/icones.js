// Ícones desenhados: os do toque (24x24, traço na cor do texto) e os dos cartões de ganho (40x40, coloridos).
export const TOQUE = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  mapa: '<path d="M9 4 3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20"/>',
  camera: '<path d="M4 8h3.2l1.8-2.8h6L16.8 8H20a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.4" r="3.6"/>',
  assobio: '<path d="M2.5 9.5h11a5 5 0 1 1-4.9 6l-6.1-1.6z"/><circle cx="13.5" cy="14.5" r="1.3" fill="currentColor" stroke="none"/><path d="M15 2.5v3M20.5 4.5l-2 2.3"/>',
  vara: '<path d="M3 21 19 3M19 3v10.5a2.3 2.3 0 0 1-4.6 0"/><circle cx="8.6" cy="17.3" r="2.1"/>',
  lanca: '<path d="M3.5 20.5 15.5 8.5M14 5.5l6.5-2-2 6.5-3 1-2.5-2.5z"/>',
  arco: '<path d="M8 3c8 1.5 11.5 5 13 13M8 3l13 13"/><path d="M3 21 13.5 10.5M3 21v-4M3 21h4"/>',
  cajado: '<path d="M4 21 13.5 11.5"/><path d="m17 2.5 4.5 4.5L17 11.5 12.5 7z"/><path d="M7 4v3M5.5 5.5h3M20 14v3M18.5 15.5h3"/>',
  rola: '<path d="M19.5 12a7.5 7.5 0 1 1-2.6-5.7"/><path d="M17.5 2.5v4.3h-4.3"/><path d="M12 9.5a2.5 2.5 0 1 1-2.5 2.5"/>',
  espada: '<path d="m20.5 3.5-1.2 5.2-8.3 8.3-4-4 8.3-8.3z"/><path d="M4.5 11.5l8 8M8.7 15.3l-5.2 5.2"/>',
  pata: '<g fill="currentColor" stroke="none"><path d="M12 11.8c-3.1 0-5.7 3-5.7 5.6 0 1.9 1.3 2.9 2.9 2.9 1.1 0 1.8-.5 2.8-.5s1.7.5 2.8.5c1.6 0 2.9-1 2.9-2.9 0-2.6-2.6-5.6-5.7-5.6z"/><ellipse cx="9" cy="6.7" rx="1.9" ry="2.7"/><ellipse cx="15" cy="6.7" rx="1.9" ry="2.7"/><ellipse cx="4.5" cy="11.3" rx="1.7" ry="2.3" transform="rotate(-18 4.5 11.3)"/><ellipse cx="19.5" cy="11.3" rx="1.7" ry="2.3" transform="rotate(18 19.5 11.3)"/></g>',
  corre: '<circle cx="15.2" cy="4.2" r="1.9" fill="currentColor" stroke="none"/><path d="m13.5 8.3-2.7 5.4 3.7 2.5-.6 5M10.8 13.7l-2 3.6H4M13.5 8.3l2.9 3 3.6-.7M13.5 8.3H9.3l-2.2 3.2"/>',
  pulo: '<path d="M12 16V3.5M6 9.3l6-5.8 6 5.8M6.5 20.5h11"/>',
  solta: '<path d="M4 3v18M13.5 4v13.5M8.7 13l4.8 4.8 4.8-4.8"/>',
  mao: '<path d="M8.8 12.5V5.2a1.7 1.7 0 0 1 3.4 0v5.3M12.2 10.5V9.3a1.65 1.65 0 0 1 3.3 0v2M15.5 11.3v-.6a1.65 1.65 0 0 1 3.3 0v4.5c0 3.6-2.3 6-5.7 6-2.7 0-4.1-1.2-5.4-3.3L5 13.7a1.6 1.6 0 0 1 2.7-1.7l1.1 1.6"/>',
  fala: '<path d="M4.5 4.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H11L6.5 20.5v-4h-2A1.5 1.5 0 0 1 3 15V6a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" stroke-width="2.8"/>',
  pipa: '<path d="m12 2.5 6.3 6.7L12 17 5.7 9.2zM12 2.5V17M5.7 9.2h12.6M12 17c2.2 1-.5 2.7 1.8 4.5"/>',
  mergulha: '<path d="M7 4.5 17.5 15M18 7.5V16H9.5M3.5 10.5l5 5"/>',
  fecha: '<path d="m6 6 12 12M18 6 6 18"/>',
  selfie: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M9 10v.6M15 10v.6M8.8 14.2c1.7 2.2 4.7 2.2 6.4 0"/>',
  desce: '<path d="M13 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h7M11 12h10M17 8l4 4-4 4"/>',
  vela: '<path d="M11.5 3v14M11.5 4c5 2.5 7.5 6.5 7.5 11h-7.5M3.5 18.5h17c-1 2-2.6 2.7-5 2.7H8.7c-2.6 0-4.2-.7-5.2-2.7z"/>',
};
export const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${TOQUE[n] || TOQUE.mao}</svg>`;

export const GANHO = {
  vara: '<path stroke="#8a5a30" stroke-width="3.4" d="M6 34 31 7"/><path d="M31 7c3 6 3 11 2 16"/><circle cx="33" cy="25" r="3" fill="#ff5a3c"/><circle cx="14" cy="27" r="4" fill="#ffcf33"/>',
  camera: '<path fill="#27c4d6" d="M6 13h6l3-5h10l3 5h6v19H6z"/><circle cx="20" cy="22" r="6.5" fill="#fff6e6"/><circle cx="20" cy="22" r="2.6" fill="#0b3440"/><circle cx="30" cy="17" r="1.2" fill="#ff5a3c"/>',
  luneta: '<path fill="#27c4d6" d="M5 15l15-4v18L5 25z"/><path fill="#ffcf33" d="M20 9h6v22h-6z"/><path fill="#cfeef2" d="M26 7c7 6 7 20 0 26z"/>',
  cafe: '<path fill="#ff5a3c" d="M9 17h18v8c0 5-4 8-9 8s-9-3-9-8z"/><path d="M27 19h3.5a3.5 3.5 0 0 1 0 7.5H27M14 12c-2-3 2-4 0-7M21 12c-2-3 2-4 0-7"/>',
  cha: '<path fill="#2fae72" d="M8 20c0-9 7-13 24-14 0 16-5 23-14 23-5 0-10-3-10-9z"/><path d="M6 35c3-9 9-15 17-19"/>',
  garrafa: '<path fill="#5fbf9a" d="M16 5h8v7l5 7v13a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V19l5-7z"/><path fill="#fff6e6" d="M15 20h10v10H15z"/><path stroke="#8a5a30" stroke-width="5" d="M18 5.5h4"/>',
  pipa: '<path fill="#ffcf33" d="M20 4 32 16 20 30 8 16z"/><path fill="#ff5a3c" d="M20 4 32 16H20zM8 16h12v14z"/><path d="M20 30c4 2-1 4 3 7"/>',
  bau: '<path fill="#b9773f" d="M6 18h28v14H6z"/><path fill="#8a5a30" d="M6 18c0-7 4-10 8-10h12c4 0 8 3 8 10z"/><path fill="#ffcf33" d="M16.5 15.5h7v7h-7z"/>',
  brisa: '<path fill="#e8fff8" d="M20 8c8 0 13 5 13 12s-5 12-13 12-13-5-13-12S12 8 20 8z"/><path d="M20 8c-1-4 5-6 7-3M10 29c-3 3-6 2-6-1"/><circle cx="15.5" cy="19" r="1.5" fill="#0b3440"/><circle cx="24.5" cy="19" r="1.5" fill="#0b3440"/>',
  peixe: '<path fill="#ff8a5a" d="M6 20c5-8 15-9 21-2l7-6v16l-7-6c-6 7-16 6-21-2z"/><circle cx="13" cy="18.5" r="1"/>',
};
// que desenho combina com o título do cartão
const QUAL = [[/vara/i, 'vara'], [/câmera/i, 'camera'], [/luneta/i, 'luneta'], [/café/i, 'cafe'], [/chá|fôlego/i, 'cha'], [/garrafa/i, 'garrafa'], [/pipa/i, 'pipa'], [/tesouro/i, 'bau'], [/brisa/i, 'brisa']];
export const doGanho = t => QUAL.find(([r]) => r.test(t))?.[1];
export const svgGanho = n => GANHO[n] ? `<svg viewBox="0 0 40 40" aria-hidden="true">${GANHO[n]}</svg>` : '';
