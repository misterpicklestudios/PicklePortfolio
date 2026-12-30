// Puts the game together in dist/: one script, the page, the fonts, and the same products and prices as Rip Room
import { build } from 'esbuild'; import fs from 'node:fs'; const v = JSON.parse(fs.readFileSync('package.json')).version, idx = JSON.parse(fs.readFileSync('../site/rip/data/index.json'));
fs.rmSync('dist', { recursive: true, force: true }); fs.cpSync('app', 'dist', { recursive: true }); fs.mkdirSync('dist/fonts'); for (const f of ['bowlby-one', 'figtree']) fs.copyFileSync(`../site/fonts/${f}.woff2`, `dist/fonts/${f}.woff2`); fs.cpSync('../site/rip/data', 'dist/data', { recursive: true });
fs.copyFileSync('promos.json', 'dist/data/promos.json');
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', legalComments: 'eof', outfile: 'dist/app.js', define: { 'globalThis.RIP_VERSION': JSON.stringify(v + '/' + idx.at) } }); console.log('dist', v, (fs.statSync('dist/app.js').size / 1024).toFixed(0) + ' kB');
