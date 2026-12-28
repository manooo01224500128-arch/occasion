// Builds the whole website into ONE file: docs/index.html
import { build } from 'esbuild';
import { compile } from 'tailwindcss';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const read = f => fs.readFileSync(f, 'utf8');
const files = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]);

const js = (await build({
  entryPoints: ['src/main.tsx'], bundle: true, minify: true, write: false, format: 'iife', target: ['es2020', 'safari15'],
  jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'inline',
  nodePaths: (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean),
})).outputFiles[0].text;

// Tailwind: hand it every word found in the source; it keeps the ones that are class names.
const compiler = await compile(read('src/styles/app.css'), {
  base: process.cwd(),
  loadStylesheet: async id => {
    const file = require.resolve(id === 'tailwindcss' ? 'tailwindcss/index.css' : id);
    return { path: file, base: path.dirname(file), content: read(file) };
  },
});
const words = new Set(files('src').filter(f => f.endsWith('.tsx')).flatMap(f => read(f).split(/[\s"'`{}<>=;,]+/)));
const css = compiler.build([...words]) + read('src/styles/experience.css');

const fonts = 'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@700&family=Baloo+Bhaijaan+2:wght@400;700&family=Cairo:wght@400;600;700&family=DM+Sans:wght@400;600;700&family=Fredoka:wght@400;600;700&family=Lora:ital,wght@0,400;0,600;1,400&family=Playfair+Display:ital,wght@0,700;1,500;1,700&display=swap';
const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ctext y='26' font-size='26'%3E🎁%3C/text%3E%3C/svg%3E";
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#9a2b4d">
<meta property="og:title" content="Something special for you">
<title>Occasion</title>
<link rel="icon" href="${icon}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fonts}" media="print" onload="this.media='all'">
<style>${css}</style>
</head>
<body>
<div id="root"><p style="text-align:center;margin-top:40vh">Loading… · جارٍ التحميل</p></div>
<noscript>Please enable JavaScript. · يرجى تفعيل جافاسكربت.</noscript>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>`;
fs.mkdirSync('docs', { recursive: true });
fs.writeFileSync('docs/index.html', html);
console.log('Built docs/index.html', Math.round(html.length / 1024), 'KB');
