<script setup lang="ts">
import type { RepertoireNode } from '../types/repertoire';

const props = defineProps<{
  path: RepertoireNode[]; // inclui a raiz no índice 0
}>();

const emit = defineEmits<{
  (e: 'jump', index: number): void;
}>();

// Agrupa os lances em pares (branco, preto) para exibição estilo PGN.
function pairs(): { moveNumber: number; white?: RepertoireNode; whiteIdx?: number; black?: RepertoireNode; blackIdx?: number }[] {
  const moves = props.path.slice(1); // remove raiz
  const result: ReturnType<typeof pairs> = [];
  for (let i = 0; i < moves.length; i += 2) {
    result.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: moves[i],
      whiteIdx: i + 1,
      black: moves[i + 1],
      blackIdx: i + 2,
    });
  }
  return result;
}
</script>

<template>
  <div class="move-history">
    <button
      class="root-btn"
      :class="{ active: path.length === 1 }"
      @click="emit('jump', 0)"
    >
      Início
    </button>
    <span v-for="p in pairs()" :key="p.moveNumber" class="move-pair">
      <span class="move-number">{{ p.moveNumber }}.</span>
      <button
        v-if="p.white"
        class="move-btn"
        :class="{ active: p.whiteIdx === path.length - 1 }"
        @click="emit('jump', p.whiteIdx!)"
      >
        {{ p.white.san }}
      </button>
      <button
        v-if="p.black"
        class="move-btn"
        :class="{ active: p.blackIdx === path.length - 1 }"
        @click="emit('jump', p.blackIdx!)"
      >
        {{ p.black.san }}
      </button>
    </span>
    <span v-if="path.length === 1" class="empty-hint">Nenhum lance ainda</span>
  </div>
</template>

<style scoped>
.move-history {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
  padding: 0.75rem;
  background: #1e1e1e;
  border-radius: 8px;
  min-height: 2.5rem;
}

.move-pair {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
}

.move-number {
  color: #888;
  font-size: 0.85rem;
  margin-left: 0.25rem;
}

.move-btn,
.root-btn {
  background: #2c2c2c;
  border: 1px solid #3a3a3a;
  color: #eee;
  border-radius: 4px;
  padding: 0.2rem 0.5rem;
  font-size: 0.9rem;
  cursor: pointer;
}

.move-btn:hover,
.root-btn:hover {
  background: #3a3a3a;
}

.move-btn.active,
.root-btn.active {
  background: #4c8bf5;
  border-color: #4c8bf5;
  color: white;
}

.empty-hint {
  color: #888;
  font-size: 0.85rem;
  font-style: italic;
}
</style>
