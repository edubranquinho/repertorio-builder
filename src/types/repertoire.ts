export type Side = 'white' | 'black';

export const START_FEN =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export interface RepertoireNode {
  id: string;
  /** SAN do lance que levou a esta posição. null apenas na raiz. */
  san: string | null;
  /** FEN resultante após este lance. */
  fen: string;
  /** Comentário opcional (ex: nome da variante, ideia do lance). */
  comment: string;
  children: RepertoireNode[];
}

export interface Repertoire {
  side: Side;
  root: RepertoireNode;
}

export interface RepertoireData {
  white: Repertoire;
  black: Repertoire;
}

function makeId(): string {
  return crypto.randomUUID();
}

export function createRootNode(): RepertoireNode {
  return {
    id: makeId(),
    san: null,
    fen: START_FEN,
    comment: '',
    children: [],
  };
}

export function createEmptyRepertoire(side: Side): Repertoire {
  return { side, root: createRootNode() };
}

export function createNode(san: string, fen: string): RepertoireNode {
  return { id: makeId(), san, fen, comment: '', children: [] };
}

/** Busca um nó pelo id em toda a árvore (busca em profundidade). */
export function findNodeById(
  root: RepertoireNode,
  id: string,
): RepertoireNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return null;
}

/** Busca um filho direto pelo SAN do lance. */
export function findChildBySan(
  node: RepertoireNode,
  san: string,
): RepertoireNode | undefined {
  return node.children.find((c) => c.san === san);
}

/** Remove um nó (e sua subárvore) da árvore, dado o id do pai. */
export function removeChild(parent: RepertoireNode, childId: string): void {
  parent.children = parent.children.filter((c) => c.id !== childId);
}

/** Determina de quem é a vez de jogar a partir de uma dada profundidade (depth 0 = posição inicial). */
export function nextMoverIsWhite(depth: number): boolean {
  return depth % 2 === 0;
}

/** Diz se, numa dada profundidade, é a vez do "meu" lado (o lado do repertório) jogar. */
export function isMySide(depth: number, side: Side): boolean {
  return side === 'white' ? nextMoverIsWhite(depth) : !nextMoverIsWhite(depth);
}

/** Conta quantas linhas completas (folhas) existem na árvore, para estatísticas simples. */
export function countLeaves(node: RepertoireNode): number {
  if (node.children.length === 0) return 1;
  return node.children.reduce((sum, c) => sum + countLeaves(c), 0);
}
