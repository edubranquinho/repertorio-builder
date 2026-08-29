<script setup lang="ts">
import type { RepertoireNode } from '../types/repertoire';
import RepertoireTreeNode from './RepertoireTreeNode.vue';

const props = defineProps<{
  root: RepertoireNode;
  currentPath: RepertoireNode[];
}>();

const emit = defineEmits<{
  (e: 'select', path: RepertoireNode[]): void;
}>();

function relay(path: RepertoireNode[]) {
  emit('select', path);
}

function goToRoot() {
  emit('select', [props.root]);
}

function isAtRoot(): boolean {
  return props.currentPath.length === 1;
}
</script>

<template>
  <div class="repertoire-tree">
    <h3 class="tree-title">O que já foi construído</h3>

    <p v-if="root.children.length === 0" class="empty-hint">
      Nenhum lance cadastrado ainda. Jogue no tabuleiro para começar a
      construir o repertório.
    </p>

    <div v-else class="tree-scroll">
      <button
        class="root-btn"
        :class="{ current: isAtRoot() }"
        @click="goToRoot"
      >
        Início
      </button>
      <ul class="tree-root">
        <RepertoireTreeNode
          v-for="child in root.children"
          :key="child.id"
          :node="child"
          :ancestors="[root]"
          :current-path="currentPath"
          @select="relay"
        />
      </ul>
    </div>
  </div>
</template>

<style scoped>
.repertoire-tree {
  background: #1e1e1e;
  border-radius: 8px;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.tree-title {
  margin: 0;
  font-size: 0.9rem;
  color: #aaa;
  font-weight: 600;
}

.empty-hint {
  margin: 0;
  color: #888;
  font-size: 0.85rem;
  font-style: italic;
}

.tree-scroll {
  max-height: 320px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.root-btn {
  align-self: flex-start;
  background: none;
  border: none;
  color: #ddd;
  font-size: 0.85rem;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 0.25rem;
}

.root-btn:hover {
  background: #2c2c2c;
}

.root-btn.current {
  background: #4c8bf5;
  color: white;
}

.tree-root {
  list-style: none;
  margin: 0;
  padding-left: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
</style>
