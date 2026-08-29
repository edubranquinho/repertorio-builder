<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { TheChessboard, type BoardApi, type MoveEvent } from 'vue3-chessboard';
import { useRepertoireStore } from '../stores/repertoire';
import type { RepertoireNode, Side } from '../types/repertoire';
import MoveHistoryPanel from './MoveHistoryPanel.vue';
import RepertoireTree from './RepertoireTree.vue';

const store = useRepertoireStore();

const side = ref<Side>('white');
let boardApi: BoardApi | undefined;

// Caminho atual desde a raiz até a posição exibida no tabuleiro.
const path = ref<RepertoireNode[]>([store.rootOf(side.value)]);
const currentNode = computed(() => path.value[path.value.length - 1]);
const commentDraft = ref('');

watch(currentNode, (node) => {
  commentDraft.value = node.comment;
});

function resetBoardToPath() {
  if (!boardApi) return;
  boardApi.setPosition(currentNode.value.fen);
}

function switchSide(newSide: Side) {
  side.value = newSide;
  path.value = [store.rootOf(newSide)];
  if (boardApi) {
    boardApi.setConfig({ orientation: newSide }, false);
    resetBoardToPath();
  }
}

function onBoardCreated(api: BoardApi) {
  boardApi = api;
  boardApi.setConfig({ orientation: side.value }, false);
}

function handleMove(event: MoveEvent) {
  const parent = currentNode.value;
  const node = store.ensureMove(side.value, parent.id, event.san, event.after);
  path.value.push(node);
}

function jumpTo(index: number) {
  path.value = path.value.slice(0, index + 1);
  resetBoardToPath();
}

function selectPath(newPath: RepertoireNode[]) {
  path.value = newPath;
  resetBoardToPath();
}

function removeCurrentNode() {
  if (path.value.length < 2) return; // não remove a raiz
  const node = currentNode.value;
  const parent = path.value[path.value.length - 2];
  store.removeNode(side.value, parent.id, node.id);
  path.value.pop();
  resetBoardToPath();
}

function saveComment() {
  store.updateComment(side.value, currentNode.value.id, commentDraft.value);
}

function goToStart() {
  jumpTo(0);
}

// Ao trocar de lado, a árvore raiz muda de referência — sincroniza se o
// store recarregar os dados (ex: importação de JSON).
watch(
  () => store.rootOf(side.value),
  (root) => {
    path.value = [root];
    resetBoardToPath();
  },
);

function exportRepertoire() {
  const blob = new Blob([store.exportJson()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'meu-repertorio.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importRepertoire(evt: Event) {
  const input = evt.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    store.importJson(String(reader.result));
    path.value = [store.rootOf(side.value)];
    resetBoardToPath();
  };
  reader.readAsText(file);
  input.value = '';
}
</script>

<template>
  <div class="builder">
    <div class="side-selector">
      <span>Repertório de:</span>
      <button
        :class="{ active: side === 'white' }"
        @click="switchSide('white')"
      >
        Brancas
      </button>
      <button
        :class="{ active: side === 'black' }"
        @click="switchSide('black')"
      >
        Pretas
      </button>
    </div>

    <p class="hint">
      Jogue os lances livremente no tabuleiro. Cada lance novo é adicionado
      automaticamente ao repertório na posição atual. Para criar uma
      variante alternativa (outra resposta do adversário), volte para a
      posição anterior clicando nela na lista de lances e jogue outro lance.
    </p>

    <div class="main-area">
      <div class="board-wrapper">
        <TheChessboard
          :board-config="{ coordinates: true }"
          player-color="both"
          @board-created="onBoardCreated"
          @move="handleMove"
        />
      </div>

      <div class="side-panel">
        <RepertoireTree
          :root="store.rootOf(side)"
          :current-path="path"
          @select="selectPath"
        />

        <MoveHistoryPanel :path="path" @jump="jumpTo" />

        <div class="actions">
          <button @click="goToStart">Voltar ao início</button>
          <button
            class="danger"
            :disabled="path.length < 2"
            @click="removeCurrentNode"
          >
            Remover este lance (e o que vem depois)
          </button>
        </div>

        <div class="comment-box" v-if="path.length > 1">
          <label for="comment">Comentário para "{{ currentNode.san }}"</label>
          <textarea
            id="comment"
            v-model="commentDraft"
            rows="3"
            placeholder="Ex: ideia do lance, transposição, armadilha..."
            @blur="saveComment"
          />
        </div>

        <div class="import-export">
          <button @click="exportRepertoire">Exportar repertório (.json)</button>
          <label class="import-label">
            Importar repertório (.json)
            <input type="file" accept="application/json" @change="importRepertoire" />
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.builder {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.side-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.side-selector button {
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid #3a3a3a;
  background: #2c2c2c;
  color: #eee;
  cursor: pointer;
}

.side-selector button.active {
  background: #4c8bf5;
  border-color: #4c8bf5;
  color: white;
}

.hint {
  color: #aaa;
  font-size: 0.9rem;
  max-width: 60ch;
}

.main-area {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
  align-items: flex-start;
}

.board-wrapper {
  width: min(500px, 90vw);
  flex-shrink: 0;
}

/* A lib do tabuleiro tem uma regra (@media orientation: landscape) que
   dimensiona o tabuleiro com base em 90vh, ignorando a largura do
   container. Sobrescrevemos aqui para ele respeitar nosso layout. */
.board-wrapper :deep(.main-wrap) {
  width: 100% !important;
  max-width: 100% !important;
  height: auto !important;
}

.side-panel {
  flex: 1;
  min-width: 280px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.actions button {
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  border: 1px solid #3a3a3a;
  background: #2c2c2c;
  color: #eee;
  cursor: pointer;
}

.actions button.danger {
  border-color: #a33;
  color: #f88;
}

.actions button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.comment-box {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.comment-box textarea {
  background: #1e1e1e;
  border: 1px solid #3a3a3a;
  border-radius: 6px;
  color: #eee;
  padding: 0.5rem;
  font-family: inherit;
  resize: vertical;
}

.import-export {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  align-items: center;
}

.import-export button,
.import-label {
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  border: 1px solid #3a3a3a;
  background: #2c2c2c;
  color: #eee;
  cursor: pointer;
  font-size: 0.85rem;
}

.import-label input {
  display: none;
}
</style>
