/**
 * Build a minimal, provider-agnostic Jupyter/Colab notebook (.ipynb) skeleton
 * for regenerating only the items listed in a delta plan.
 */
export function buildBatchNotebook({ title = "Game Audio Delta Batch", delta, outputDir = "audio_out" } = {}) {
  const regenCount = delta?.regenItems?.length ?? 0;
  const deleteIds = delta?.deleteIds ?? [];

  const mdCell = (source) => ({
    cell_type: "markdown",
    metadata: {},
    source: source.split("\n").map((line, i, arr) => (i < arr.length - 1 ? `${line}\n` : line)),
  });

  const codeCell = (source) => ({
    cell_type: "code",
    execution_count: null,
    metadata: {},
    outputs: [],
    source: source.split("\n").map((line, i, arr) => (i < arr.length - 1 ? `${line}\n` : line)),
  });

  return {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: {
      kernelspec: { name: "python3", display_name: "Python 3" },
      language_info: { name: "python", version: "3.10" },
    },
    cells: [
      mdCell(`# ${title}\n\n- Items to regenerate: **${regenCount}**\n- Stale IDs to remove: **${deleteIds.length}**`),
      codeCell(
        `import json\nfrom pathlib import Path\n\nOUT_DIR = Path(${JSON.stringify(outputDir)})\nOUT_DIR.mkdir(parents=True, exist_ok=True)\n\nDELTA = json.loads(${JSON.stringify(JSON.stringify(delta ?? { keepIds: [], regenItems: [], deleteIds: [] }))})\nprint("Keep:", len(DELTA.get("keepIds", [])), "Regen:", len(DELTA.get("regenItems", [])), "Delete:", len(DELTA.get("deleteIds", [])))`
      ),
      codeCell(
        `# 1. Remove stale audio files from previous runs\nfor stale_id in DELTA.get("deleteIds", []):\n    target = OUT_DIR / f"{stale_id}.mp3"\n    if target.exists():\n        target.unlink()\n        print("Removed", target.name)`
      ),
      codeCell(
        `# 2. Plug in your TTS / BGM / SFX backend (e.g., ACE-Step, TangoFlux, IndexTTS2)\nfor item in DELTA.get("regenItems", []):\n    print("TODO generate:", item["id"], item.get("speaker", ""))`
      ),
    ],
  };
}
