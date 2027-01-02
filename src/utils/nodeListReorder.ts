export function nodeListInsertAfter(
  pointerY: number,
  overTop: number,
  overHeight: number,
): boolean {
  return pointerY > overTop + overHeight / 2;
}

export function nodeListReorderIndex(
  oldIndex: number,
  overIndex: number,
  insertAfter: boolean,
): number {
  if (overIndex < 0 || oldIndex === overIndex) return oldIndex;
  if (insertAfter) {
    return oldIndex < overIndex ? overIndex : overIndex + 1;
  }
  return oldIndex < overIndex ? overIndex - 1 : overIndex;
}

export function moveNodeGroupToIndex<T extends { uuid: string }>(
  nodes: readonly T[],
  movingUuids: ReadonlySet<string>,
  insertIndex: number,
): T[] | null {
  const moving = nodes.filter((node) => movingUuids.has(node.uuid));
  if (moving.length === 0) return null;
  const remaining = nodes.filter((node) => !movingUuids.has(node.uuid));
  const index = Math.max(0, Math.min(insertIndex, remaining.length));
  const next = [...remaining.slice(0, index), ...moving, ...remaining.slice(index)];
  if (next.every((node, position) => node.uuid === nodes[position]?.uuid)) return null;
  return next;
}

export function nodeListReorderGroup<T extends { uuid: string }>(
  nodes: readonly T[],
  movingUuids: ReadonlySet<string>,
  overUuid: string,
  insertAfter: boolean,
): T[] | null {
  if (movingUuids.has(overUuid)) return null;
  const remaining = nodes.filter((node) => !movingUuids.has(node.uuid));
  const overIndex = remaining.findIndex((node) => node.uuid === overUuid);
  if (overIndex < 0) return null;
  return moveNodeGroupToIndex(nodes, movingUuids, overIndex + (insertAfter ? 1 : 0));
}
