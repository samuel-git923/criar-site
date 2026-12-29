// Junta as cenas de cenas.json numa pagina em pub/. Uso: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const es = await import('esbuild');
const cenas = JSON.parse(fs.readFileSync('cenas.json', 'utf8'));
const faltam = cenas.filter((c) => !fs.existsSync(`src/${c}/${c}.tsx`));
if (faltam.length) { console.error('Cenas sem arquivo:', faltam.join(', ')); process.exit(1); }
const nome = (c) => c.split('-').map((x) => x[0].toUpperCase() + x.slice(1)).join('');
const entrada = [
  "import { createRoot } from 'react-dom/client';",
  ...cenas.map((c) => `import ${nome(c)} from './src/${c}/${c}'; import { defaultProps as d${nome(c)} } from './src/${c}/${c}.props';`),
  `createRoot(document.getElementById('r')).render(<>${cenas.map((c) => `<${nome(c)} id="${c}" {...d${nome(c)}} />`).join('')}</>);`,
].join('\n');
// @@U:nome@@ nos props vira a imagem local aqui e o endereco do Wix na montagem
const imagens = { name: 'imagens', setup(b) { b.onLoad({ filter: /\.props\.ts$/ }, (a) => ({ contents: fs.readFileSync(a.path, 'utf8').replace(/@@U:([\w-]+)@@/g, '/img/$1.webp'), loader: 'ts' })); } };
fs.mkdirSync('pub/img', { recursive: true });
const r = await es.build({ stdin: { contents: entrada, resolveDir: process.cwd(), loader: 'tsx' }, bundle: true, outfile: 'pub/app.js', jsx: 'automatic', plugins: [imagens], loader: { '.module.css': 'local-css', '.woff2': 'file' }, minify: true, metafile: true, define: { 'process.env.NODE_ENV': '"production"' } });
fs.writeFileSync('pub/index.html', '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Protótipo</title><link rel="stylesheet" href="app.css"><style>body{margin:0}</style><div id="r"></div><script src="app.js"></script>');
for (const [k, v] of Object.entries(r.metafile.outputs)) console.log(k, `${Math.round(v.bytes / 1024)} KB`);
