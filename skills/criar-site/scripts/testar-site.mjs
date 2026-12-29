// Testa uma pagina no computador e no celular, num Edge ou Chrome invisivel e separado.
// Uso: node testar-site.mjs <url> <pasta-de-saida> [maxLinks=12]
// Grava fotos .jpg e relatorio.json. Nao envia formularios e nao abre links externos: so os lista.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, saida, max = '12'] = process.argv.slice(2);
if (!url || !saida) { console.error('Uso: node testar-site.mjs <url> <pasta-de-saida> [maxLinks]'); process.exit(1); }
fs.mkdirSync(saida, { recursive: true });
const exe = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find((f) => fs.existsSync(f));
if (!exe) { console.error('Não achei Edge nem Chrome.'); process.exit(1); }

const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });
// Um navegador por tela: duas abas no mesmo navegador congelam uma delas e estragam o teste.
async function navegador() {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'testar-site-'));
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--hide-scrollbars', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', 'about:blank'], { stdio: 'ignore' });
  const saiu = new Promise((ok) => { proc.once('exit', ok); });
  let porta;
  const fechar = async () => {
    try {
      const v = await (await fetch(`http://127.0.0.1:${porta}/json/version`)).json();
      const b = new WebSocket(v.webSocketDebuggerUrl);
      await new Promise((ok, x) => { b.onopen = ok; b.onerror = x; });
      b.send('{"id":1,"method":"Browser.close"}');
      await Promise.race([saiu, espera(5000)]);
    } catch { proc.kill(); }
    await espera(800);
    try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 }); } catch { console.error('Sobrou o perfil temporário:', perfil); }
  };
  try {
    const arq = path.join(perfil, 'DevToolsActivePort');
    for (let i = 0; i < 60 && !fs.existsSync(arq); i += 1) await espera(250);
    await espera(200);
    porta = fs.readFileSync(arq, 'utf8').split('\n')[0].trim();
  } catch (e) { await fechar(); throw e; }
  return { porta, fechar };
}
const relatorio = { url, quando: new Date().toISOString(), telas: {} };

async function abrir(porta, largura, altura, celular) {
  const alvo = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find((x) => x.type === 'page');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise((r, x) => { ws.onopen = r; ws.onerror = x; });
  let id = 0;
  const pend = new Map();
  const erros = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') erros.push((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 200));
  };
  const cmd = (method, params = {}) => new Promise((r, x) => {
    id += 1;
    const t = setTimeout(() => x(new Error(`${method} passou de 30 s`)), 30000);
    pend.set(id, (d) => { clearTimeout(t); if (d.error) x(new Error(d.error.message)); else r(d.result); });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const js = async (expression) => {
    const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await cmd('Page.enable');
  await cmd('Runtime.enable');
  await cmd('Emulation.setFocusEmulationEnabled', { enabled: true });
  await cmd('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: celular });
  if (celular) await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
  return { cmd, js, erros, fechar: () => ws.close() };
}

// espera a rolagem comecar e assentar
const ASSENTAR = `(async()=>{const e=ms=>new Promise(r=>setTimeout(r,ms));const y0=scrollY;let y=y0,igual=0;for(let i=0;i<40;i++){await e(200);if(Math.abs(scrollY-y)<1)igual++;else igual=0;y=scrollY;if(igual>=(Math.abs(y-y0)<2?15:5))break}return Math.round(scrollY)})()`;
const LINKS = `[...document.querySelectorAll('a[href]')].map((a,i)=>{const h=a.getAttribute('href');const u=new URL(a.href,location.href);const r=a.getBoundingClientRect();return{i,texto:(a.innerText||a.getAttribute('aria-label')||a.querySelector('img')?.alt||'').trim().replace(/\\s+/g,' ').slice(0,60),href:h,interno:!!u.hash&&u.origin===location.origin&&u.pathname===location.pathname,visivel:!!(r.width&&r.height)&&getComputedStyle(a).visibility!=='hidden'}})`;

async function testar(nome, largura, altura, celular) {
  const nav = await navegador();
  try { await roteiro(nav.porta, nome, largura, altura, celular); } finally { await nav.fechar(); }
}

async function roteiro(porta, nome, largura, altura, celular) {
  const t = await abrir(porta, largura, altura, celular);
  const foto = async (k) => {
    const s = await t.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 72 });
    fs.writeFileSync(path.join(saida, `${nome}-${k}.jpg`), Buffer.from(s.data, 'base64'));
  };
  const r = { avisos: [] };
  await t.cmd('Page.navigate', { url });
  await espera(1500);
  await foto('0-chegada-1s5');
  await espera(2000);
  await foto('0-chegada-3s5');
  await espera(4500);

  Object.assign(r, await t.js(`({titulo:document.title,idioma:document.documentElement.lang,robots:document.querySelector('meta[name=robots]')?.content||'',descricao:document.querySelector('meta[name=description]')?.content||'',h1:[...document.querySelectorAll('h1')].map(h=>h.innerText.trim().replace(/\\s+/g,' ')),altura:document.documentElement.scrollHeight,sobraLateral:document.documentElement.scrollWidth-innerWidth,primeiraPintura:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0)})`));
  if (r.sobraLateral > 1) r.avisos.push(`A página passa ${r.sobraLateral}px da largura da tela.`);
  if (r.h1.length !== 1) r.avisos.push(`A página tem ${r.h1.length} títulos principais (h1).`);

  // percorre a pagina para carregar tudo e fotografar
  for (let k = 1; k <= 7; k += 1) {
    await t.js(`scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*${k / 7},behavior:'instant'})`);
    await espera(900);
    await foto(`${k}-rolagem`);
  }
  r.fps = await t.js(`(async()=>{const alt=document.documentElement.scrollHeight-innerHeight;scrollTo({top:0,behavior:'instant'});let n=0;const t0=performance.now();await new Promise(f=>{const p=()=>{n++;const d=performance.now()-t0;scrollTo({top:alt*d/4000,behavior:'instant'});d<4000?requestAnimationFrame(p):f()};requestAnimationFrame(p)});return Math.round(n/4)})()`);
  r.imagensQuebradas = await t.js(`[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.currentSrc).map(i=>i.currentSrc.slice(0,160))`);
  r.contatos = await t.js(`[...new Set([...[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>/^(tel:|mailto:)|wa\\.me|whatsapp|instagram|facebook|youtube|linkedin/i.test(h)),...(document.body.innerText.match(/\\(?\\d{2}\\)?\\s?9?\\d{4}[-\\s]\\d{4}|[\\w.+-]+@[\\w-]+\\.[\\w.]+/g)||[])])]`);

  // clica de verdade em cada link da propria pagina
  await t.js("scrollTo({top:0,behavior:'instant'})");
  await espera(600);
  const links = await t.js(LINKS);
  r.linksExternos = links.filter((l) => !l.interno).map((l) => ({ texto: l.texto, href: l.href }));
  const vistos = new Set();
  const internos = links.filter((l) => l.interno).filter((l) => { const k = `${l.texto}|${l.href}`; if (vistos.has(k)) return false; vistos.add(k); return true; });
  const clicar = internos.filter((l) => l.visivel).slice(0, Number(max));
  r.cliques = [];
  r.linksNaoTestados = internos.filter((l) => !clicar.includes(l)).map((l) => ({ texto: l.texto, href: l.href, motivo: l.visivel ? 'passou do limite' : 'escondido (menu fechado?)' }));
  const topo = (f) => t.js(`scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*${f},behavior:'instant'})`);
  const clique = async (l) => {
    const p = await t.js(`(async()=>{const a=document.querySelectorAll('a[href]')[${l.i}];if(!a)return null;const ok=()=>{const r=a.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const e=document.elementFromPoint(x,y);return{x,y,de:Math.round(scrollY),livre:!!e&&(a===e||a.contains(e)||e.contains(a))}};let o=ok();if(!o.livre){a.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>setTimeout(r,700));o=ok()}return o})()`);
    if (!p?.livre) return null;
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await t.cmd('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
    const para = await t.js(ASSENTAR);
    return { texto: l.texto, href: l.href, de: p.de, para, moveu: Math.abs(para - p.de) > 4 };
  };
  for (const l of clicar) {
    await topo(0);
    await espera(400);
    let c = await clique(l);
    // um link que leva ao topo nao se move quando ja se esta nele: tenta de novo do meio da pagina
    if (c && !c.moveu) { await topo(0.5); await espera(400); c = (await clique(l)) || c; }
    if (!c) { r.linksNaoTestados.push({ texto: l.texto, href: l.href, motivo: 'coberto por outro elemento' }); continue; }
    r.cliques.push(c);
    if (!c.moveu) r.avisos.push(`O clique em "${l.texto}" (${l.href}) não moveu a página.`);
    if (r.cliques.length <= 8) await foto(`clique-${r.cliques.length}`);
  }
  r.errosDeCodigo = [...new Set(t.erros)].slice(0, 10);
  if (r.imagensQuebradas.length) r.avisos.push(`${r.imagensQuebradas.length} imagem(ns) quebrada(s).`);
  if (r.errosDeCodigo.length) r.avisos.push(`${r.errosDeCodigo.length} erro(s) de código no console.`);
  relatorio.telas[nome] = r;
  t.fechar();
}

let falhou = false;
const fim = await Promise.allSettled([testar('computador', 1440, 900, false), testar('celular', 375, 812, true)]);
fim.forEach((f, i) => { if (f.status === 'rejected') { falhou = true; relatorio.telas[i ? 'celular' : 'computador'] = { falha: String(f.reason?.message || f.reason) }; } });
fs.writeFileSync(path.join(saida, 'relatorio.json'), JSON.stringify(relatorio, null, 2));
console.log(JSON.stringify(relatorio, null, 1));
process.exit(falhou ? 1 : 0);
