import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { computeAudioDelta } from "../src/delta.mjs";
import { buildBatchNotebook } from "../src/notebook.mjs";

test("computes keep, regen, and delete deltas accurately", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "audio-delta-"));
  fs.writeFileSync(path.join(dir, "line_keep.mp3"), "ok");
  fs.writeFileSync(path.join(dir, "line_missing.mp3"), "ok");
  fs.unlinkSync(path.join(dir, "line_missing.mp3"));

  const prevItems = [
    { id: "line_keep", speaker: "npc", ttsText: "hello" },
    { id: "line_changed", speaker: "npc", ttsText: "old text" },
    { id: "line_removed", speaker: "npc", ttsText: "bye" },
    { id: "line_missing", speaker: "npc", ttsText: "same text" },
  ];
  const nextItems = [
    { id: "line_keep", speaker: "npc", ttsText: "hello" },
    { id: "line_changed", speaker: "npc", ttsText: "new text" },
    { id: "line_added", speaker: "npc", ttsText: "welcome" },
    { id: "line_missing", speaker: "npc", ttsText: "same text" },
  ];

  const delta = computeAudioDelta({ nextItems, prevItems, audioDir: dir });
  assert.deepEqual(delta.keepIds, ["line_keep"]);
  assert.deepEqual(
    delta.regenItems.map((x) => x.id),
    ["line_changed", "line_added", "line_missing"]
  );
  assert.deepEqual(delta.deleteIds, ["line_changed", "line_missing", "line_removed"]);

  fs.rmSync(dir, { recursive: true, force: true });
});

test("builds a valid nbformat 4 batch notebook", () => {
  const nb = buildBatchNotebook({
    title: "Test Batch",
    delta: { keepIds: ["a"], regenItems: [{ id: "b", speaker: "narrator" }], deleteIds: ["c"] },
  });
  assert.equal(nb.nbformat, 4);
  assert.equal(nb.cells.length, 4);
});
