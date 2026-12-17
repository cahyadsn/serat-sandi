import type { Choice, GameState, Scene } from './story';

export function getVisibleChoices(scene: Scene, state: GameState): Choice[] {
  return (scene.choices ?? []).filter((choice) => {
    if (choice.hideWhenFlag && state.flags.includes(choice.hideWhenFlag)) return false;
    if (choice.hideWhenLocked && getChoiceLockReason(choice, state) !== null) return false;
    return true;
  });
}

export function getChoiceLockReason(choice: Choice, state: GameState): string | null {
  const r = choice.requires;
  if (!r) return null;
  if (r.evidence && !r.evidence.every((id) => state.evidence.includes(id))) {
    return choice.lockText ?? 'Bukti belum cukup.';
  }
  if (r.flags && !r.flags.every((flag) => state.flags.includes(flag))) {
    return choice.lockText ?? 'Jalan ini belum terbuka.';
  }
  if (r.anyFlags && !r.anyFlags.some((flag) => state.flags.includes(flag))) {
    return choice.lockText ?? 'Jalan ini belum terbuka.';
  }
  if (r.notFlags && r.notFlags.some((flag) => state.flags.includes(flag))) {
    return choice.lockText ?? 'Jalan ini sudah tertutup.';
  }
  if (r.minEvidence !== undefined && state.evidence.length < r.minEvidence) {
    return choice.lockText ?? 'Bukti belum cukup.';
  }
  if (r.minTrust !== undefined && state.trust < r.minTrust) {
    return choice.lockText ?? 'Kepercayaan Sinuhun belum cukup.';
  }
  if (r.minBond !== undefined && state.bond < r.minBond) {
    return choice.lockText ?? 'Ikatan dengan Ayu belum cukup kuat.';
  }
  return null;
}
