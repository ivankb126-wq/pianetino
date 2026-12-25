// Puts everything into one file for trying it out: node scripts/single.mjs "<path>"
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
let html = read('index.html').replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${read('style.css')}</style>`).replace(/<link rel="(manifest|apple-touch-icon|icon)".*\n/g, '');
html = html.replace(/<script src="([\w.]+)"><\/script>/g, (_, f) => `<script>\n${read(f)}</script>`);
writeFileSync(process.argv[2], html);
console.log('written', html.length);
