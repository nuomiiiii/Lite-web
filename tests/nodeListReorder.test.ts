import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  moveNodeGroupToIndex,
  nodeListReorderGroup,
} from "../src/utils/nodeListReorder.ts";

const nodes = ["a", "b", "c", "d", "e"].map((uuid) => ({ uuid }));
const group = (...ids: string[]) => new Set(ids);
const uuidsOf = (list: readonly { uuid: string }[] | null) =>
  list ? list.map((node) => node.uuid) : null;

test("moves a non-contiguous selection as one block preserving relative order", () => {
  assert.deepEqual(uuidsOf(nodeListReorderGroup(nodes, group("b", "d"), "e", false)), [
    "a", "c", "b", "d", "e",
  ]);
  assert.deepEqual(uuidsOf(nodeListReorderGroup(nodes, group("b", "d"), "a", false)), [
    "b", "d", "a", "c", "e",
  ]);
  assert.deepEqual(uuidsOf(nodeListReorderGroup(nodes, group("b", "d"), "a", true)), [
    "a", "b", "d", "c", "e",
  ]);
  assert.deepEqual(uuidsOf(nodeListReorderGroup(nodes, group("b", "d"), "e", true)), [
    "a", "c", "e", "b", "d",
  ]);
});

test("ignores drops onto the moving group or unchanged positions", () => {
  assert.equal(nodeListReorderGroup(nodes, group("b", "d"), "b", false), null);
  assert.equal(nodeListReorderGroup(nodes, group("b", "d"), "d", true), null);
  assert.equal(nodeListReorderGroup(nodes, group("a", "b"), "c", false), null);
  assert.equal(nodeListReorderGroup(nodes, group(), "a", false), null);
  assert.equal(nodeListReorderGroup(nodes, group("a"), "missing", false), null);
});

test("moves a selected group to a page boundary index", () => {
  const list = Array.from({ length: 7 }, (_, index) => ({ uuid: `n${index + 1}` }));
  const moving = new Set(["n2", "n5"]);
  assert.deepEqual(uuidsOf(moveNodeGroupToIndex(list, moving, 0)), [
    "n2", "n5", "n1", "n3", "n4", "n6", "n7",
  ]);
  assert.deepEqual(uuidsOf(moveNodeGroupToIndex(list, moving, 3)), [
    "n1", "n3", "n4", "n2", "n5", "n6", "n7",
  ]);
  assert.deepEqual(uuidsOf(moveNodeGroupToIndex(list, moving, 99)), [
    "n1", "n3", "n4", "n6", "n7", "n2", "n5",
  ]);
  assert.equal(
    moveNodeGroupToIndex(list, new Set(["n2", "n3"]), 1),
    null,
  );
});

test("server list drag reorders the whole selection when dragging a selected row", () => {
  const pageSource = readFileSync(
    new URL("../src/pages/admin/index.tsx", import.meta.url),
    "utf8",
  );
  assert.match(pageSource, /movingGroupUuids/);
  assert.match(pageSource, /nodeListReorderGroup\(/);
  assert.match(pageSource, /moveNodeGroupToIndex\(/);
  assert.match(pageSource, /setDraggingGroupIds/);
  assert.match(pageSource, /groupDragging=\{draggingGroupIds\.has\(node\.uuid\)\}/);
  assert.match(pageSource, /groupCount=\{draggingGroupIds\.size\}/);
  assert.match(pageSource, /draggingGroupIds\.size > 1 \? draggingGroupIds : undefined/);
});
