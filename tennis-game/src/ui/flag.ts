// Small country flags drawn as inline SVG from the three colours each player/country carries.
// Most are tricolours (vertical or horizontal); a few get their own simple drawing.

const k = (c: [string, string, string]) => c.join(',').toLowerCase();
const HORIZONTAL = new Set([
  '#000000,#dd0000,#ffce00', // Germany
  '#ffffff,#0039a6,#d52b1e', // Russia
  '#74acdf,#ffffff,#74acdf', // Argentina
  '#aa151b,#f1bf00,#aa151b', // Spain
  '#b22234,#ffffff,#3c3b6e', // USA (simplified)
]);

export function flagSvg(c: [string, string, string]): string {
  const key = k(c);
  const open = '<svg viewBox="0 0 30 20" preserveAspectRatio="none" aria-hidden="true">';
  if (key === '#009c3b,#ffdf00,#002776') // Brazil
    return `${open}<rect width="30" height="20" fill="#009c3b"/><polygon points="15,2.2 27.5,10 15,17.8 2.5,10" fill="#ffdf00"/><circle cx="15" cy="10" r="4.6" fill="#002776"/></svg>`;
  if (key === '#ffffff,#bc002d,#ffffff') // Japan
    return `${open}<rect width="30" height="20" fill="#ffffff"/><circle cx="15" cy="10" r="5.6" fill="#bc002d"/></svg>`;
  if (key === '#006aa7,#fecc00,#006aa7') // Sweden
    return `${open}<rect width="30" height="20" fill="#006aa7"/><rect x="9" width="3.6" height="20" fill="#fecc00"/><rect y="8.2" width="30" height="3.6" fill="#fecc00"/></svg>`;
  if (key === '#74acdf,#ffffff,#74acdf') // Argentina (with the sun)
    return `${open}<rect width="30" height="20" fill="#74acdf"/><rect y="6.67" width="30" height="6.67" fill="#ffffff"/><circle cx="15" cy="10" r="2" fill="#f6b40e"/></svg>`;
  if (HORIZONTAL.has(key))
    return `${open}<rect width="30" height="6.7" fill="${c[0]}"/><rect y="6.66" width="30" height="6.7" fill="${c[1]}"/><rect y="13.33" width="30" height="6.7" fill="${c[2]}"/></svg>`;
  return `${open}<rect width="10.1" height="20" fill="${c[0]}"/><rect x="10" width="10.1" height="20" fill="${c[1]}"/><rect x="20" width="10" height="20" fill="${c[2]}"/></svg>`;
}
