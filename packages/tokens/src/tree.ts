export interface KouTreeNode {
  id: string;
  label: string;
  /** Short grey text on the right, such as a count */
  hint?: string;
  disabled?: boolean;
  children?: readonly KouTreeNode[];
}

export interface KouTreeRow {
  node: KouTreeNode;
  /** Starts at 1 */
  level: number;
  parentId?: string;
  /** It or a node above it is disabled */
  disabled: boolean;
  /** Position among its siblings, starting at 1 */
  position: number;
  siblings: number;
}

export type KouCheckState = "all" | "some" | "none";

export const isBranch = (node: KouTreeNode): boolean => Boolean(node.children?.length);

/** The rows on screen, top to bottom: children only where the parent is open */
export function treeRows(nodes: readonly KouTreeNode[], open: ReadonlySet<string>, parent?: KouTreeRow): KouTreeRow[] {
  return nodes.flatMap((node, idx) => {
    const row: KouTreeRow = {
      node,
      level: (parent?.level ?? 0) + 1,
      parentId: parent?.node.id,
      disabled: Boolean(node.disabled || parent?.disabled),
      position: idx + 1,
      siblings: nodes.length
    };
    return [row, ...(node.children && open.has(node.id) ? treeRows(node.children, open, row) : [])];
  });
}

/** Every node that has children */
export function branchIds(nodes: readonly KouTreeNode[]): string[] {
  return nodes.flatMap((node) => (isBranch(node) ? [node.id, ...branchIds(node.children ?? [])] : []));
}

/** The nodes from the root down to id; empty when it is not in the tree */
export function treePath(nodes: readonly KouTreeNode[], id: string): KouTreeNode[] {
  for (const node of nodes) {
    if (node.id === id) return [node];
    const rest = treePath(node.children ?? [], id);
    if (rest.length > 0) return [node, ...rest];
  }
  return [];
}

function leaves(node: KouTreeNode): KouTreeNode[] {
  return isBranch(node) ? (node.children ?? []).flatMap(leaves) : [node];
}

/** Leaves below a node that a click may change */
function freeLeaves(node: KouTreeNode): string[] {
  if (node.disabled) return [];
  return isBranch(node) ? (node.children ?? []).flatMap(freeLeaves) : [node.id];
}

export function checkState(node: KouTreeNode, checked: ReadonlySet<string>): KouCheckState {
  const all = leaves(node);
  const count = all.filter((leaf) => checked.has(leaf.id)).length;
  return count === 0 ? "none" : count === all.length ? "all" : "some";
}

/** Checks everything below a node, or clears it when all of it is checked already */
export function toggleChecked(node: KouTreeNode, checked: readonly string[]): string[] {
  const own = freeLeaves(node);
  const before = new Set(checked);
  if (own.every((id) => before.has(id))) {
    const drop = new Set(own);
    return checked.filter((id) => !drop.has(id));
  }
  return [...checked, ...own.filter((id) => !before.has(id))];
}

/** Keeps matching nodes with everything above and below them */
export function filterTree(nodes: readonly KouTreeNode[], query: string): readonly KouTreeNode[] {
  const text = query.trim().toLowerCase();
  if (!text) return nodes;
  return nodes.flatMap((node) => {
    if (node.label.toLowerCase().includes(text)) return [node];
    const children = filterTree(node.children ?? [], text);
    return children.length > 0 ? [{ ...node, children }] : [];
  });
}
