# Motion, interação e cursor

## O padrão desta skill
Se o usuário pedir outro estilo, o pedido dele manda. Sem pedido, muito motion, no nível dos sites da Apple: chegada que impressiona, textos e imagens com entradas variadas, borda que brilha e muda de cor no hover, brilho atrás dos objetos seguindo o mouse, cursor próprio, 3D quando combina com o cliente, e a próxima seção interagindo com a atual. O que evitar: efeito discreto, foto parada que se mexe um pouco, cartão que não reage ao mouse, site quase igual ao antigo.

## A ideia condutora
Uma coisa real do cliente atravessa o site do começo ao fim. Exemplos que funcionaram:
- **Consultor de imóveis:** uma porta abre com a rolagem, a sala vira café, clínica e loja, anoitece, e a porta volta no final.
- **Prédio à beira-mar:** um dia no prédio. Amanhece na abertura, entra-se no apartamento, sobe-se a torre enquanto escurece, termina com ele aceso à noite.
- **Café:** o grão se abre, cai, atravessa as seções e termina na xícara.

Para achar a do cliente, procure: um **percurso** (dia, viagem, preparo, obra), uma **transformação** (antes e depois, bruto e pronto) ou um **objeto** que passa por todas as cenas.

## Decisões por cena
| Decisão | Opções que funcionam |
|---|---|
| Chegada | objeto primeiro, palavra gigante surgindo **atrás** dele, frente abrindo nas laterais, texto por último |
| Rolagem presa | câmera que mergulha, janela que se abre, objeto 3D que gira, ambiente que muda de luz |
| Passagem | onda ou forma da marca que cobre a tela, máscara que troca uma imagem pela outra, folha que sobe sobre a anterior |
| Texto | palavra a palavra por máscara, linha a linha, desfoque que limpa. Varie entre cenas |
| Imagem | recorte que se abre, paralaxe interna, chegada em alturas diferentes |
| Cartões | borda cônica girando, brilho atrás seguindo o mouse, inclinação, foto que revela a partir do ponteiro |
| Cursor | forma tirada do logo, com halo atrasado que cresce sobre links |
| Final | volta ao começo da ideia, transformado, com um convite só |

Alterne cenas intensas com cenas calmas de leitura. Duas ou três cenas presas à rolagem bastam; se tudo prende, a pessoa se cansa.

## Regras que evitam defeito
- **A chegada é só CSS.** Uma versão que esperava o código de animação deixou a abertura vazia por mais de 7 segundos. O conteúdo aparece mesmo se o código falhar.
- **Movimento contínuo vai direto no estilo do elemento** (`transform`, `opacity`, `clip-path`), dentro de um laço que só roda com a cena visível. Não use estado do React por quadro. O `useCena` de `modelos/prototipo/src/lib/motor.ts` já faz isso, com suavização.
- **Celular é versão própria:** sem cursor nem hover, o cartão no centro da tela acende sozinho, trilhas mais curtas, enquadramento refeito. Botão fixo não pode cobrir texto nem outro botão.
- **Movimento reduzido:** respeite `prefers-reduced-motion` em toda cena.
- **Cursor próprio** só com mouse de verdade, nunca dentro do editor, e o normal volta em campos de texto.
- **Tudo que acende no hover acende também no foco do teclado.**
- **Links para dentro de uma cena presa** devem parar onde o conteúdo já está visível, não no começo da trilha. Marque o destino por classe, não por id gerado, e teste com clique real no site publicado.
- Título com quebra de linha: confira o corte à direita entre 1280 e 1920 px e em 375 px.

## 3D
Só quando o objeto for a ideia (prédio, produto, embalagem). Use three.js, crie a cena quando a seção se aproxima, limite a densidade de pixels a 2, libere tudo ao sair e tenha uma imagem de reserva. Compare com a alternativa mais leve, que muitas vezes basta: camadas recortadas com paralaxe.

## O que o modelo já traz
- `motor.ts`: `useCena` (progresso da rolagem, mouse e tempo suavizados), `useEntradas` (liga `data-on` nos itens `data-r`), `trecho`, `suave`, `mix`, `onda`, `foto`.
- `partes.tsx`: `Palavras` (texto que entra palavra a palavra; `|` quebra a linha).
- `site-abertura`, `site-cartoes`, `site-cursor`: exemplos técnicos para refazer com a marca.
