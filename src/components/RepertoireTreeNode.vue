<script setup lang="ts">
import type { RepertoireNode } from '../types/repertoire';

const props = defineProps<{
  node: RepertoireNode;
  ancestors: RepertoireNode[]; // caminho da raiz até o pai deste nó (não inclui o nó)
  currentPath: RepertoireNode[]; // caminho atualmente selecionado no tabuleiro
}>();

const emit = defineEmits<{
  (e: 'select', path: RepertoireNode[]): void;
}>();

function isCurrent(): boolean {
  return props.currentPath[props.currentPath.length - 1]?.id === props.node.id;
}

function select() {
  emit('select', [...props.ancestors, props.node]);
}

function relay(path: RepertoireNode[]) {
  emit('select', path);
}
</script>

<template>
  <li>
    <button
      class="tree-node"
      :class="{ current: isCurrent() }"
      :title="node.comment || undefined"
      @click="select"
    >
      {{ node.san }}
      <span v-if="node.comment" class="comment-dot" title="Tem comentário">💬</span>
    </button>
    <ul v-if="node.children.length" class="tree-children">
      <RepertoireTreeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :ancestors="[...ancestors, node]"
        :current-path="currentPath"
        @select="relay"
      />
    </ul>
  </li>
</template>

<style scoped>
.tree-node {
  background: none;
  border: none;
  color: #ddd;
  font-size: 0.85rem;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  cursor: pointer;
  text-align: left;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.tree-node:hover {
  background: #2c2c2c;
}

.tree-node.current {
  background: #4c8bf5;
  color: white;
}

.comment-dot {
  font-size: 0.7rem;
  opacity: 0.8;
}

.tree-children {
  list-style: none;
  margin: 0;
  padding-left: 1.1rem;
  border-left: 1px solid #333;
}
</style>
