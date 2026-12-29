# Montagem no Wix Studio Two

Vivido em dezembro de 2026. O guia oficial manda; se ele divergir daqui, siga o guia e anote em `aprendizados.md`.

## Ordem
1. Carregue as ferramentas do conector Wix. Chame `WixREADME` e `StartStudioTwoSite`, que devolvem o guia atual. Leia as partes de componente próprio (`editor-react-component`), animação, estrutura da página e "salvar e verificar".
2. Crie o site pelo caminho do guia. O nome interno **não aceita acento** ("Café Sertão" falha, "Cafe Sertao" passa). O nome visível mantém o acento.
3. O projeto roda numa máquina remota do Wix. Os comandos vão por `ExecuteWixAPI`, no serviço `origami-executions`, e a raiz do projeto é `/user-code`. Dispare o comando e consulte o resultado em laço.
4. Antes de desenhar em cima, confirme que o site aceita código próprio: `packages/site-code/package.json` existe e um componente mínimo passa nas verificações. Se não existir, o guia explica que o usuário precisa abrir o site uma vez no editor.
5. Se o site já tem conteúdo, guarde um backup do código antes de mudar.
6. Suba as imagens (abaixo), troque cada `@@U:nome@@` pelo endereço do Wix e envie as cenas.
7. Rode `yarn tsc`, `yarn lint` e `yarn build`. Só salve se os três passarem.
8. Salve com `wix origami import-site`, a partir da **raiz do projeto**. Isso salva sem publicar.
9. Exporte de novo para uma pasta vazia e confira se textos, links e âncoras sobreviveram.
10. Ajuste o idioma do site para `pt` (vem em inglês) e, em demonstração, o `noindex`. Preencha título e descrição da página.

## Cenas no Wix
- Vão para `packages/site-code/src/extensions/site/components/<nome>/`. O caminho de `lib` muda: `../lib/` vira `../../../../lib/`.
- Use o gerador de componentes do projeto e depois confira o arquivo de registro. O manifesto que deixa os textos editáveis no painel é gerado no envio.
- Cada texto editável precisa de classe própria e `elementProps`, como o guia de componente descreve. O modelo do protótipo tem as classes; falta ligar o `elementProps`.
- O Wix força `height: auto` na raiz do componente. A altura da cena vem de um `::after`, como no modelo.
- O Wix só ativa cada componente quando ele chega perto da tela. Código que vale para a página toda (cliques em links, por exemplo) fica na abertura.
- **Os ids mudam** ao salvar e ao publicar. Localize por classe (`.site-abertura`), nunca por id.

## Envio de arquivos
- `UploadImageToWixSite` só aceita arquivos de dentro da pasta da sessão, e **dois por chamada** quando o caminho é longo. Faça várias chamadas em paralelo.
- Imagem que já está em endereço público pode ir por URL, sem baixar.
- Código vai como um `.tar.xz` anexado. A leitura de volta corta por volta de 100 mil caracteres: busque em pedaços e confira a assinatura (md5).

## Prévia e publicação
- A prévia usa um motor diferente do site publicado: efeitos de mouse prontos do Wix e links do menu não funcionaram nela, e funcionaram no ar. Não conserte isso às cegas.
- O editor pede login: só o usuário entra. Para ver a página real sem ele, rode o projeto exportado no computador (cerca de 1,5 GB; confira o espaço antes).
- **Publicar é clique do usuário no editor.** O guia do Studio Two proíbe publicar pela API, e quando isso foi feito a página atualizou, mas o código das cenas continuou antigo. Salve, mande `https://manage.wix.com/editor/<siteId>` e peça o clique em **Publicar**.
- Para saber se o código novo entrou, procure no site público um trecho que só existe na versão nova.

## Erros de serviço
Erro 500 ou tempo esgotado **não significa que falhou**: o salvamento pode ter terminado. Leia o estado (`git log`, processos, registro do import) antes de repetir. No Windows, caminhos muito longos quebram a extração e o Node: trabalhe numa pasta de caminho curto.

## Testar de verdade
O painel do navegador do app congela animações quando está oculto, e o teste perde o valor. Use `scripts/testar-site.mjs`, que abre um navegador separado e clica como uma pessoa. A rolagem do Wix leva alguns segundos por salto: espere assentar antes de medir.
