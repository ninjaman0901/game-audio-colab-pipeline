import fs from "node:fs";
import path from "node:path";

/**
 * Compute an incremental keep/regen/delete plan for voice or SFX manifests.
 *
 * Each item is compared by `id` plus `signature(item)`. When `remoteManifest` is
 * provided (e.g., from cloud storage), it takes precedence over `prevManifest`
 * so stale remote files are scheduled for deletion cleanly.
 */
export function computeAudioDelta({
  nextItems,
  prevItems = [],
  remoteItems = null,
  audioDir = null,
  extension = ".mp3",
  signature = (item) => `${item.speaker ?? ""}\0${item.text ?? item.ttsText ?? item.prompt ?? ""}`,
} = {}) {
  const prevMap = new Map(prevItems.map((item) => [item.id, signature(item)]));
  const remoteMap = remoteItems ? new Map(remoteItems.map((item) => [item.id, signature(item)])) : null;
  const nextMap = new Map(nextItems.map((item) => [item.id, item]));

  const keepIds = [];
  const regenItems = [];
  const deleteSet = new Set();

  for (const item of nextItems) {
    const nextSig = signature(item);
    const hasLocalFile = audioDir ? fs.existsSync(path.join(audioDir, `${item.id}${extension}`)) : true;
    const remoteSig = remoteMap ? remoteMap.get(item.id) : undefined;
    const localSig = prevMap.get(item.id);

    if (remoteSig !== undefined) {
      if (remoteSig === nextSig) {
        keepIds.push(item.id);
      } else {
        regenItems.push(item);
        deleteSet.add(item.id);
      }
    } else if (localSig !== undefined && localSig === nextSig && hasLocalFile) {
      keepIds.push(item.id);
    } else {
      regenItems.push(item);
      if (localSig !== undefined || remoteSig !== undefined) {
        deleteSet.add(item.id);
      }
    }
  }

  const allPriorIds = new Set([
    ...prevMap.keys(),
    ...(remoteMap ? remoteMap.keys() : []),
  ]);
  for (const id of allPriorIds) {
    if (!nextMap.has(id)) deleteSet.add(id);
  }

  return {
    keepIds,
    regenItems,
    deleteIds: [...deleteSet].sort(),
    stats: {
      totalNext: nextItems.length,
      keep: keepIds.length,
      regen: regenItems.length,
      delete: deleteSet.size,
    },
  };
}
