#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { computeAudioDelta } from "./delta.mjs";
import { buildBatchNotebook } from "./notebook.mjs";

function parseArgs(argv) {
  const args = { cmd: argv[0], opts: {} };
  for (let i = 1; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) args.opts[key] = true;
      else {
        args.opts[key] = next;
        i += 1;
      }
    }
  }
  return args;
}

function readItems(filePath, key) {
  if (!filePath || !fs.existsSync(filePath)) return [];
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (Array.isArray(data)) return data;
  if (key && Array.isArray(data[key])) return data[key];
  return data.items ?? data.lines ?? [];
}

const { cmd, opts } = parseArgs(process.argv.slice(2));
if (cmd !== "delta" && cmd !== "notebook") {
  console.error("Usage: game-audio-pipeline <delta|notebook> --next <file> [--prev <file>] [--remote <file>] [--audio-dir <dir>] [--out <file>]");
  process.exit(1);
}

const key = opts.key || null;
const delta = computeAudioDelta({
  nextItems: readItems(opts.next, key),
  prevItems: readItems(opts.prev, key),
  remoteItems: opts.remote ? readItems(opts.remote, key) : null,
  audioDir: opts["audio-dir"] || null,
  extension: opts.ext || ".mp3",
});

const output = cmd === "notebook" ? buildBatchNotebook({ title: opts.title || "Game Audio Delta Batch", delta }) : delta;
if (opts.out) {
  fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
  fs.writeFileSync(opts.out, JSON.stringify(output, null, 2), "utf8");
  console.log(`Wrote ${opts.out}: keep=${delta.stats.keep}, regen=${delta.stats.regen}, delete=${delta.stats.delete}`);
} else {
  console.log(JSON.stringify(output, null, 2));
}
