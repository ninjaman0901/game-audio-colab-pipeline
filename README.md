# game-audio-colab-pipeline

Zero-dependency Node.js CLI and library for **incremental game audio (voice / BGM / SFX) pipelines**.

Compute exact `keep` / `regen` / `delete` deltas between manifest versions and emit a clean **Colab / Jupyter notebook (`.ipynb`)** that regenerates only changed or missing lines—saving GPU time when iterating on dialogue or sound prompts.

## Quick Start

```bash
# Compute delta between previous and next voice manifests
node src/cli.mjs delta \
  --next voice_manifest.json \
  --prev voice_manifest.prev.json \
  --audio-dir ./audio \
  --out delta.json

# Generate a Colab batch notebook for only changed/new items
node src/cli.mjs notebook \
  --next voice_manifest.json \
  --prev voice_manifest.prev.json \
  --title "Voice Delta Batch" \
  --out regen_batch.ipynb
```

## Tests

```bash
npm test
```

## 中文简介

零依赖的游戏音频增量生成管线 CLI：对比前后两版台词/BGM/SFX 清单（支持可选云端快照），精准输出需要保留、重新生成与清理的 ID 列表，并自动生成仅处理增量任务的 Colab Notebook 骨架。

## License

MIT — see [LICENSE](LICENSE).
