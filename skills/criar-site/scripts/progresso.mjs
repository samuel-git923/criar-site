// Barra de progresso da skill criar-site. Guarda o estado em <pasta>/progresso.json.
// Uso: node progresso.mjs <pasta> [iniciar "Nome do cliente" | etapa N | concluir N | reabrir N]
import fs from 'node:fs';
import path from 'node:path';

const ETAPAS = ['Briefing', 'Pesquisa e materiais', 'Conceito', 'Textos e imagens', 'Protótipo', 'Montagem', 'Testes', 'Publicação'];
const [pasta, acao = 'ver', valor] = process.argv.slice(2);
const sair = (m) => { console.error(m); process.exit(1); };
if (!pasta) sair('Informe a pasta do projeto.');
const arq = path.join(pasta, 'progresso.json');
let e = fs.existsSync(arq) ? JSON.parse(fs.readFileSync(arq, 'utf8')) : null;

if (acao === 'iniciar') {
  if (e) sair(`Já existe um projeto aqui (${e.cliente}). Use "ver" para retomar.`);
  if (!valor) sair('Informe o nome do cliente.');
  fs.mkdirSync(pasta, { recursive: true });
  e = { cliente: valor, atual: 1, feitas: [] };
} else {
  if (!e) sair('Nenhum projeto nesta pasta. Use: iniciar "Nome do cliente".');
  if (acao !== 'ver') {
    const n = Number(valor);
    if (!Number.isInteger(n) || n < 1 || n > ETAPAS.length) sair(`A etapa vai de 1 a ${ETAPAS.length}.`);
    if (acao === 'etapa') e.atual = n;
    else if (acao === 'concluir') {
      e.feitas = [...new Set([...e.feitas, n])].sort((a, b) => a - b);
      e.atual = ETAPAS.findIndex((_, i) => !e.feitas.includes(i + 1)) + 1; // 0 = tudo pronto
    } else if (acao === 'reabrir') { e.feitas = e.feitas.filter((x) => x !== n); e.atual = n; }
    else sair(`Ação desconhecida: ${acao}`);
  }
}
if (acao !== 'ver') fs.writeFileSync(arq, `${JSON.stringify(e, null, 2)}\n`);

const total = ETAPAS.length;
const barra = ETAPAS.map((_, i) => (e.feitas.includes(i + 1) ? '█' : i + 1 === e.atual ? '▒' : '░').repeat(2)).join('');
const pct = Math.round((e.feitas.length / total) * 100);
const onde = e.atual ? `Etapa ${e.atual} de ${total}: ${ETAPAS[e.atual - 1]}` : 'Site concluído';
console.log(`**${e.cliente}** · ${onde}\n\`${barra}\` ${pct}%`);
