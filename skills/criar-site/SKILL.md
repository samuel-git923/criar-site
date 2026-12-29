---
name: criar-site
description: Cria sites de alto impacto do zero em 8 etapas, com barra de progresso, do briefing à publicação - perguntas iniciais sobre cliente, conteúdo, logos e arquivos, conceito, textos, motion, cursor próprio, 3D, montagem no Wix Studio Two e testes. Use sempre que o usuário pedir para criar, recriar, refazer ou modernizar um site, landing page ou página de cliente ("cria um site para...", "novo site", "refaz o site do cliente"), ou para continuar um site já começado com esta skill, mesmo que não cite a skill. Não use para um ajuste pontual em site pronto nem para sistemas e painéis.
---

# Criar site

O objetivo é um site que faça o olho do cliente brilhar e funcione bem para quem visita. O usuário decide o que só ele sabe (cliente, conteúdo, arquivos, desejos). Você decide o resto e conduz.

A lição que originou esta skill: a primeira versão de um site tinha bons efeitos soltos por cima da estrutura antiga e foi recusada por ser "simples demais". A segunda foi aprovada porque **uma única ideia conduzia o site inteiro**. Efeito sem ideia é enfeite.

## Progresso

Cada projeto tem uma pasta própria dentro da pasta de trabalho da sessão (ex.: `site-nome-do-cliente/`). O estado fica em `progresso.json`, então dá para parar e retomar em outra conversa.

```
node "$HOME/.claude/skills/criar-site/scripts/progresso.mjs" <pasta> iniciar "Nome do cliente"
node "$HOME/.claude/skills/criar-site/scripts/progresso.mjs" <pasta> etapa 3
node "$HOME/.claude/skills/criar-site/scripts/progresso.mjs" <pasta> concluir 3
node "$HOME/.claude/skills/criar-site/scripts/progresso.mjs" <pasta> ver
```

O usuário quer enxergar onde está, e a saída de comandos não aparece para ele. Por isso:
- **Copie as duas linhas do script no começo da mensagem** ao abrir cada etapa, ao pedir uma decisão e na mensagem final de cada resposta. Não desenhe a barra de cabeça.
- Mantenha também a lista de tarefas do app com as 8 etapas (`mcp__ccd_turn__update_plan` no app; no terminal, a ferramenta de tarefas que houver). Em etapas longas, detalhe os passos da etapa atual.
- Só conclua uma etapa quando o critério de "pronto" dela for verdade.

**Ao começar:** procure `*/progresso.json` na pasta de trabalho. Se houver, mostre a barra, leia o `briefing.md` e siga de onde parou. Se não, comece pela etapa 1.

## As 8 etapas

| # | Etapa | Pronto quando | Para e espera o usuário? |
|---|---|---|---|
| 1 | Briefing | o essencial está respondido em `briefing.md` | sim, pelas respostas |
| 2 | Pesquisa e materiais | site atual, referências e arquivos analisados | não |
| 3 | Conceito | o usuário aprovou a ideia e o mapa de cenas | **sim** |
| 4 | Textos e imagens | todo texto e imagem de cada cena existe | só se faltar algo que só ele tem |
| 5 | Protótipo | o usuário aprovou o site rodando no computador dele | **sim** |
| 6 | Montagem | salvo no editor, sem publicar | não |
| 7 | Testes | sem defeito grave aberto | não |
| 8 | Publicação | no ar e conferido no endereço público | **sim**, antes de publicar |

### 1. Briefing
Leia `referencias/perguntas.md`. Primeiro aproveite o que o usuário já disse, anexou ou linkou, e pergunte só o que falta. Crie a pasta, copie `modelos/briefing.md` para dentro dela e preencha. Diga o que é essencial e o que pode vir depois: material faltando não trava o começo.

### 2. Pesquisa e materiais
- Chame o agente `site-pesquisador` com o site atual, até 3 concorrentes e as referências. Ele devolve um resumo e poupa esta conversa. Se o cliente não tem site nem referências, pule.
- Enquanto isso, confira você os arquivos: tamanho das imagens, logo em vetor ou fundo transparente, fontes, vídeo.
- Vídeo de referência: extraia quadros (ffmpeg) e olhe em sequência. Referência serve pelo **movimento**, não pela marca nem pelas cores.
- Registre no briefing o que falta e quem precisa mandar.

### 3. Conceito
Comece com **uma pergunta aberta, só uma**: *"Tem algo específico que você quer ver neste site, como uma animação, transição, efeito no mouse, estrutura ou site que você admira? Se não tiver, eu crio tudo."* Não pergunte efeito por efeito: decidir isso é trabalho seu.

Depois leia `referencias/motion.md` e crie:
1. **A ideia condutora**, em uma frase, nascida de algo real do cliente (produto, lugar, gesto, símbolo da marca). Teste: se ela servir para o concorrente, ainda é genérica.
2. **O mapa de cenas:** para cada cena, o que a pessoa entende, o que ela vê acontecer e como essa cena vira a próxima.
3. **As decisões de motion:** chegada, entradas, hover, cursor, elemento de ligação, 3D só se servir à ideia, e a versão do celular.

Apresente **uma recomendação** e no máximo uma alternativa em duas linhas. Mostre o mapa de forma curta e espere a aprovação: refazer conceito custa minutos, refazer site custa horas.

### 4. Textos e imagens
- Título grande com o fato mais forte, não com adjetivo. Se a frase serve para qualquer concorrente, reescreva. Texto visível em português correto, com acentos.
- Botões mudam conforme o que a pessoa acabou de ler, em vez de repetir o mesmo sete vezes.
- Nada inventado: número, prazo, preço, depoimento e prêmio só com fonte do cliente. O que faltar entra como pendência no briefing, nunca como dado plausível.
- Imagens: primeiro as do cliente, com uso autorizado. **Antes de gastar créditos de qualquer serviço pago, pergunte, com a quantidade e o custo.**
- Recortes em camadas (frente, objeto, fundo) são o que permite profundidade e texto atrás do objeto. Exporte em WebP, com até 2000 px de largura.

### 5. Protótipo
Copie `modelos/prototipo/` para a pasta do projeto e rode `npm install`. As cenas são componentes React que depois vão para o Wix sem reescrever.
- `cenas.json` define a ordem; cada cena fica em `src/<nome>/` com `.tsx`, `.module.css` e `.props.ts`. As imagens ficam em `pub/img/nome.webp` e entram nos props como `@@U:nome@@`.
- `node build.mjs` monta, `npx tsc --noEmit` confere os tipos, `node serve.mjs` abre em `http://127.0.0.1:4177`.
- As cenas do modelo são exemplos técnicos. Troque desenho, cores, fontes e a forma do cursor pela marca do cliente; entregar o visual do modelo é falhar.
- Faça a abertura primeiro e olhe com calma, porque ela decide a impressão. Depois as demais, na ordem da página. Construa todas você mesmo: as cenas se passam o bastão, e dividi-las entre agentes quebra essa ligação.
- Rode `scripts/testar-site.mjs` no endereço local e **olhe as fotos** no computador e no celular antes de mostrar.

Mostre ao usuário o endereço local e um resumo do que acontece em cada cena. Ajuste até ele aprovar.

### 6. Montagem
Destino padrão: Wix Studio Two. Leia `referencias/wix-studio-two.md` antes da primeira chamada, porque ele guarda os erros que custaram horas. Para outro destino, mantenha as etapas e siga a documentação oficial dele. Salve sem publicar.

### 7. Testes
Chame o agente `site-revisor` com o endereço, o mapa de cenas e a lista de links esperados. Ele não participou da construção, então não herda os seus pontos cegos. Corrija o que for grave e chame de novo só para conferir as correções. Se corrigir algo no editor, salve um novo backup do código.

A prévia do Wix não reproduz tudo (efeitos de mouse e alguns links só funcionam no ar). O que não deu para testar antes de publicar vira lista para a etapa 8.

### 8. Publicação
Antes, confirme com o usuário:
- **É para valer ou demonstração?** Em demonstração: sem contato real, `noindex` ligado e aviso onde houver conteúdo ilustrativo.
- Autorização para publicar, e que endereço usar.

Depois de publicado, rode o teste de novo **no endereço público**, com atenção aos links de contato: já aconteceu de acertarem na cópia local e pararem no lugar errado no ar. Só diga que está pronto depois disso.

Entregue: link, o que cada cena faz, o que ficou pendente e onde está o backup. Ofereça apagar `node_modules` e cópias de teste (uma cópia do Wix ocupa cerca de 1,5 GB) e só apague com o sim.

## Agentes
São dois, e só estes: `site-pesquisador` (etapa 2) e `site-revisor` (etapa 7). As outras etapas ficam com você porque dependem de conversa com o usuário ou de uma visão única do site. Se um agente não estiver disponível, faça o trabalho dele aqui, seguindo `~/.claude/agents/<nome>.md`.

## Aprender a cada site
Ao concluir, anote em `referencias/aprendizados.md` o que o próximo site deve saber: erro que custou tempo, recurso novo, preferência dita pelo usuário. Uma linha por item, com data, sem dado confidencial de cliente. Leia esse arquivo no começo da etapa 3 e da 6.
