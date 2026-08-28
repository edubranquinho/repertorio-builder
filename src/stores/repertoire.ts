import { defineStore } from 'pinia';
import {
  createEmptyRepertoire,
  createNode,
  findChildBySan,
  findNodeById,
  removeChild,
  type RepertoireData,
  type RepertoireNode,
  type Side,
} from '../types/repertoire';

const STORAGE_KEY = 'chess-repertoire-data-v1';

function loadFromStorage(): RepertoireData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as RepertoireData;
    } catch {
      // dados corrompidos, ignora e recria
    }
  }
  return {
    white: createEmptyRepertoire('white'),
    black: createEmptyRepertoire('black'),
  };
}

export const useRepertoireStore = defineStore('repertoire', {
  state: (): { data: RepertoireData } => ({
    data: loadFromStorage(),
  }),

  getters: {
    /** Retorna a raiz da árvore de um lado do repertório. */
    rootOf:
      (state) =>
      (side: Side): RepertoireNode =>
        state.data[side].root,
  },

  actions: {
    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    },

    /**
     * Garante que existe um nó filho com o SAN informado a partir do parentId.
     * Se já existir, apenas o retorna. Se não existir, cria e adiciona.
     */
    ensureMove(
      side: Side,
      parentId: string,
      san: string,
      fen: string,
    ): RepertoireNode {
      const root = this.rootOf(side);
      const parent = findNodeById(root, parentId);
      if (!parent) {
        throw new Error(`Nó pai não encontrado: ${parentId}`);
      }
      const existing = findChildBySan(parent, san);
      if (existing) return existing;

      const node = createNode(san, fen);
      parent.children.push(node);
      this.persist();
      return node;
    },

    removeNode(side: Side, parentId: string, childId: string) {
      const root = this.rootOf(side);
      const parent = findNodeById(root, parentId);
      if (!parent) return;
      removeChild(parent, childId);
      this.persist();
    },

    updateComment(side: Side, nodeId: string, comment: string) {
      const root = this.rootOf(side);
      const node = findNodeById(root, nodeId);
      if (!node) return;
      node.comment = comment;
      this.persist();
    },

    resetRepertoire(side: Side) {
      this.data[side] = createEmptyRepertoire(side);
      this.persist();
    },

    exportJson(): string {
      return JSON.stringify(this.data, null, 2);
    },

    importJson(json: string) {
      const parsed = JSON.parse(json) as RepertoireData;
      this.data = parsed;
      this.persist();
    },
  },
});
