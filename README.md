# Repertório de Aberturas de Xadrez

Projeto pessoal em **Vue 3 + TypeScript** para montar um repertório de
aberturas de xadrez e depois treiná-lo contra um "adversário automático"
que joga as respostas que você mesmo cadastrou.

## Como rodar

```bash
npm install
npm run dev
```

Depois abra o endereço que o Vite mostrar no terminal (geralmente
`http://localhost:5173`).

Para gerar uma versão de produção (arquivos estáticos):

```bash
npm run build
npm run preview
```

## Como funciona

O repertório é modelado como uma **árvore de lances** (veja
`src/types/repertoire.ts`):

- A raiz é a posição inicial.
- Cada nó tem o lance (SAN) que levou até ele, o FEN resultante e uma
  lista de filhos (os lances seguintes possíveis).
- Nas posições em que é sua vez de jogar, o ideal é ter só um filho — o
  lance que você escolheu jogar.
- Nas posições em que é a vez do adversário, você pode ter vários
  filhos — uma resposta sua para cada lance que ele pode fazer.

Existem duas árvores independentes, uma para o repertório de **brancas**
e outra para o de **pretas**, guardadas em `localStorage` no seu
navegador (chave `chess-repertoire-data-v1`). Não há backend: os dados
ficam só no seu computador, no seu navegador. Use os botões de
**Exportar/Importar** na aba "Construir" para fazer backup ou levar o
repertório para outro navegador/computador.

### Aba "Construir"

- Jogue livremente no tabuleiro. Cada lance novo que você joga é
  adicionado automaticamente à árvore, a partir da posição atual.
- Para cadastrar mais de uma resposta do adversário à mesma jogada sua,
  volte para a posição anterior clicando nela na lista de lances (no
  topo do painel lateral) e jogue outro lance a partir dali — isso cria
  um novo ramo (irmão) na árvore.
- Dá para remover um lance (e tudo o que vem depois dele) e adicionar
  comentários a qualquer lance (ex: a ideia por trás dele, uma
  armadilha, etc).

### Aba "Treinar"

- Escolha o lado que quer treinar (brancas ou pretas).
- Você só pode mover as peças do seu lado. Quando é a vez do
  adversário, o app escolhe automaticamente (de forma aleatória, se
  houver mais de uma opção) um lance entre os que você cadastrou para
  aquela posição.
- Se você jogar um lance que não está no repertório, o app desfaz o
  lance no tabuleiro e mostra qual(is) lance(s) estava(m) esperado(s)
  ali.
- Ao chegar numa posição sem continuação cadastrada, o app avisa que
  você chegou ao fim da preparação daquela linha.

## Stack usada

- [Vue 3](https://vuejs.org/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) como bundler/dev server
- [Pinia](https://pinia.vuejs.org/) para o estado da aplicação
- [vue3-chessboard](https://github.com/qwerty084/vue3-chessboard) para o
  tabuleiro (usa [chessground](https://github.com/lichess-org/chessground)
  do Lichess e [chess.js](https://github.com/jhlywa/chess.js) por baixo
  dos panos)

## Possíveis evoluções futuras

- Mostrar a árvore inteira do repertório (não só a linha atual) num
  painel lateral, com navegação por clique.
- Estatísticas de treino por linha/variante (não só um contador global).
- Detectar automaticamente o nome da abertura via API do Lichess (o
  `vue3-chessboard` já expõe `getOpeningName()`).
- Persistir em backend/nuvem em vez de `localStorage`, se quiser acessar
  de vários dispositivos.
- Permitir treinar uma variante específica escolhida manualmente, em
  vez de sempre começar do zero.

## Licença e observação importante

Este projeto usa `vue3-chessboard`, que depende do `chessground`
(licenciado sob **GPL-3.0**). Como é um projeto pessoal, isso não é um
problema — mas se um dia você pensar em transformar isso em algo
comercial/fechado, vale revisar as implicações dessa licença antes.
