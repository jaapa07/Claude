// Garante que o Markdown dos READMEs sempre termina e nunca deixa HTML bruto passar.
// node tests/md-fuzz.mjs
import { readFileSync } from 'node:fs';
globalThis.document = undefined;
const { md } = await import('../js/md.js');
const gh = JSON.parse(readFileSync(new URL('../data/github.json', import.meta.url)));
let n = 0; const bad = [];
const texts = [];
for (const g of Object.values(gh.games)) for (const s of g.sections || []) if (typeof s.md === 'string') texts.push(s.md);
const parts = ['|', '| a |', '|---|', '- ', '1. x', '```', '# t', '&gt;', '> q', '<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '[x](javascript:alert(1))', '**', '*', '  | b', '   ', '\n', 'texto'];
for (let k = 0; k < 4000; k++) { let s = ''; for (let j = 0; j < 12; j++) s += parts[(Math.random() * parts.length) | 0] + (Math.random() < .5 ? '\n' : ''); texts.push(s); }
for (const t of texts) {
  const out = md(t); n++;
  if (/<script|<img|<iframe|\son\w+=|href="(?!https:)/i.test(out)) bad.push(out.slice(0, 160));
}
console.log(`${n} textos processados (${n - 4000} trechos reais de README), ${bad.length} com HTML perigoso`);
if (bad.length) console.log(bad.slice(0, 3));
process.exit(bad.length ? 1 : 0);
