# criar-site

Skill para o [Claude Code](https://claude.com/claude-code) que cria sites de alto impacto do zero, do briefing à publicação, em 8 etapas com barra de progresso.

Você conta quem é o cliente, manda os arquivos e aprova as decisões importantes. O Claude cuida da pesquisa, do conceito, dos textos, das animações, da montagem e dos testes.

## As 8 etapas

1. **Briefing:** perguntas sobre cliente, objetivo, conteúdo e arquivos
2. **Pesquisa e materiais:** site atual, concorrentes e referências
3. **Conceito:** uma ideia que conduz o site inteiro, para você aprovar
4. **Textos e imagens**
5. **Protótipo:** o site rodando no seu computador, para você aprovar
6. **Montagem:** no Wix Studio Two (padrão) ou em outro destino
7. **Testes:** computador e celular, com cliques de verdade nos links
8. **Publicação:** só com a sua autorização

## Requisitos

- Claude Code
- [Node.js](https://nodejs.org) 22 ou mais novo
- Microsoft Edge ou Google Chrome, para os testes
- Para montar no Wix: uma conta Wix e o conector do Wix ligado no Claude

## Instalação

Clone o repositório:

```
git clone https://github.com/samuel-git923/criar-site.git
cd criar-site
```

Sem Git: clique em **Code > Download ZIP** no topo desta página, extraia e abra o terminal na pasta extraída.

Depois rode o instalador.

**Windows (PowerShell)**

```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1
```

**Mac e Linux**

```bash
bash instalar.sh
```

### Instalação manual

Copie `skills/criar-site` para `~/.claude/skills/` e os arquivos de `agents/` para `~/.claude/agents/`. No Windows, `~` é a sua pasta de usuário, como `C:\Users\SeuNome`.

## Como usar

Abra uma conversa nova no Claude Code e digite `/criar-site`, ou peça:

> Cria um site para a minha cafeteria

Para continuar um site já começado, abra o Claude Code na mesma pasta e peça para continuar.

## Atualizar

Rode `git pull` e o instalador de novo. As suas anotações em `referencias/aprendizados.md` são mantidas. Outras mudanças que você tenha feito nos arquivos da skill são substituídas.

## O que vem no repositório

| Pasta | Conteúdo |
|---|---|
| `skills/criar-site` | a skill, com guias, modelo de protótipo e scripts |
| `agents` | `site-pesquisador` (pesquisa) e `site-revisor` (testes), usados pela skill |

## Desinstalar

Apague `~/.claude/skills/criar-site`, `~/.claude/agents/site-pesquisador.md` e `~/.claude/agents/site-revisor.md`.

## Licença

[MIT](LICENSE): pode usar, copiar, modificar e distribuir, mantendo o aviso de licença.
