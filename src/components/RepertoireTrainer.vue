<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { TheChessboard, type BoardApi, type MoveEvent } from 'vue3-chessboard';
import { useRepertoireStore } from '../stores/repertoire';
import {
  findChildBySan,
  isMySide,
  type RepertoireNode,
  type Side,
} from '../types/repertoire';
import MoveHistoryPanel from './MoveHistoryPanel.vue';

const store = useRepertoireStore();

const side = ref<Side>('white');
let boardApi: BoardApi | undefined;
let ignoreNextMoveEvent = false;

const path = ref<RepertoireNode[]>([store.rootOf(side.value)]);
const currentNode = computed(() => path.value[path.value.length - 1]);

type Feedback = { type: 'correct' | 'wrong' | 'info'; text: string } | null;
const feedback = ref<Feedback>(null);
const stats = reactive({ correct: 0, wrong: 0 });

function isMyTurnNow(): boolean {
  return isMySide(path.value.length - 1, side.value);
}

function autoOpponentMove() {
  const node = currentNode.value;
  if (node.children.length === 0) {
    feedback.value = {
      type: 'info',
      text: 'Fim da linha preparada por aqui — não há mais respostas do adversário registradas nesta posição.',
    };
    return;
  }
  const child = node.children[Math.floor(Math.random() * node.children.length)];
  ignoreNextMoveEvent = true;
  boardApi?.move(child.san as string);
  path.value.push(child);

  if (child.children.length === 0 && isMyTurnNow()) {
    feedback.value = {
      type: 'info',
      text: 'Fim da linha preparada — você está livre para continuar por conta própria a partir daqui.',
    };
  }
}

function handleMove(event: MoveEvent) {
  if (ignoreNextMoveEvent) {
    ignoreNextMoveEvent = false;
    return;
  }

  const parent = currentNode.value;
  const match = findChildBySan(parent, event.san);

  if (match) {
    path.value.push(match);
    stats.correct += 1;
    feedback.value = { type: 'correct', text: 'Lance correto!' };

    if (match.children.length === 0) {
      feedback.value = {
        type: 'info',
        text: 'Você chegou ao fim da sua preparação nesta linha. Parabéns!',
      };
    } else {
      window.setTimeout(autoOpponentMove, 350);
    }
  } else {
    stats.wrong += 1;
    const options = parent.children.map((c) => c.san).join(', ');
    feedback.value = {
      type: 'wrong',
      text: options
        ? `Fora do repertório. Lance(s) esperado(s): ${options}`
        : 'Fora do repertório — você ainda não preparou nenhuma continuação aqui.',
    };
    boardApi?.undoLastMove();
  }
}

function startTraining() {
  path.value = [store.rootOf(side.value)];
  feedback.value = null;
  boardApi?.resetBoard();
  boardApi?.setConfig({ orientation: side.value }, false);
  if (!isMyTurnNow()) {
    window.setTimeout(autoOpponentMove, 300);
  }
}

function switchSide(newSide: Side) {
  side.value = newSide;
  startTraining();
}

function onBoardCreated(api: BoardApi) {
  boardApi = api;
  boardApi.setConfig({ orientation: side.value }, false);
  if (!isMyTurnNow()) {
    window.setTimeout(autoOpponentMove, 300);
  }
}

function jumpTo(index: number) {
  // Na tela de treino, "pular" para um ponto anterior reinicia o treino
  // até essa jogada, para preservar a alternância correta de turnos.
  const target = path.value[index];
  path.value = path.value.slice(0, index + 1);
  boardApi?.setPosition(target.fen);
}

const hasContent = computed(
  () => store.rootOf(side.value).children.length > 0,
);
</script>

<template>
  <div class="trainer">
    <div class="side-selector">
      <span>Treinar repertório de:</span>
      <button :class="{ active: side === 'white' }" @click="switchSide('white')">
        Brancas
      </button>
      <button :class="{ active: side === 'black' }" @click="switchSide('black')">
        Pretas
      </button>
    </div>

    <p v-if="!hasContent" class="empty-warning">
      Você ainda não cadastrou nenhum lance no repertório de
      {{ side === 'white' ? 'brancas' : 'pretas' }}. Vá até a aba
      "Construir" para começar.
    </p>

    <template v-else>
      <div class="main-area">
        <div class="board-wrapper">
          <TheChessboard
            :board-config="{ coordinates: true }"
            :player-color="side"
            @board-created="onBoardCreated"
            @move="handleMove"
          />
        </div>

        <div class="side-panel">
          <MoveHistoryPanel :path="path" @jump="jumpTo" />

          <div
            v-if="feedback"
            class="feedback"
            :class="feedback.type"
          >
            {{ feedback.text }}
          </div>

          <div class="stats">
            <span class="correct-count">Acertos: {{ stats.correct }}</span>
            <span class="wrong-count">Erros: {{ stats.wrong }}</span>
          </div>

          <div v-if="currentNode.comment" class="comment-display">
            💡 {{ currentNode.comment }}
          </div>

          <button class="restart-btn" @click="startTraining">
            Reiniciar treino
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.trainer {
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

.empty-warning {
  color: #f0c040;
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

.feedback {
  padding: 0.6rem 0.8rem;
  border-radius: 6px;
  font-size: 0.9rem;
}

.feedback.correct {
  background: #1f3d24;
  color: #7ee08b;
  border: 1px solid #2e5c37;
}

.feedback.wrong {
  background: #3d1f1f;
  color: #f28b8b;
  border: 1px solid #5c2e2e;
}

.feedback.info {
  background: #1f2c3d;
  color: #8bbdf2;
  border: 1px solid #2e455c;
}

.stats {
  display: flex;
  gap: 1rem;
  font-size: 0.9rem;
}

.correct-count {
  color: #7ee08b;
}

.wrong-count {
  color: #f28b8b;
}

.comment-display {
  background: #2c2c1e;
  border: 1px solid #4a4a2e;
  border-radius: 6px;
  padding: 0.6rem 0.8rem;
  font-size: 0.85rem;
  color: #e0d080;
}

.restart-btn {
  align-self: flex-start;
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  border: 1px solid #3a3a3a;
  background: #2c2c2c;
  color: #eee;
  cursor: pointer;
}
</style>
