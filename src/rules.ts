import { cleanSnapshot } from './story';
import type { Choice, EvidenceId, GameState, Scene, SceneId } from './story';

export const HEARING_START: SceneId = 'sidang_bantah_1';

export function rememberHearingStart(state: GameState): GameState {
  if (state.sceneId !== HEARING_START || state.hearingCheckpoint) return state;
  return { ...state, hearingCheckpoint: cleanSnapshot(state) };
}

export function carryHearingStart(previous: GameState, next: GameState): GameState {
  if (!previous.hearingCheckpoint || next.hearingCheckpoint) return next;
  return {
    ...next,
    hearingCheckpoint: {
      ...previous.hearingCheckpoint,
      evidence: [...previous.hearingCheckpoint.evidence],
      flags: [...previous.hearingCheckpoint.flags],
      tones: { ...previous.hearingCheckpoint.tones },
    },
  };
}

export function restoreHearingStart(state: GameState): GameState | null {
  const cp = state.hearingCheckpoint;
  if (!cp || cp.sceneId !== HEARING_START) return null;
  return {
    sceneId: cp.sceneId,
    trust: cp.trust,
    bond: cp.bond,
    evidence: [...cp.evidence],
    flags: [...cp.flags],
    tones: { ...cp.tones },
    hearingCheckpoint: {
      sceneId: cp.sceneId,
      trust: cp.trust,
      bond: cp.bond,
      evidence: [...cp.evidence],
      flags: [...cp.flags],
      tones: { ...cp.tones },
    },
  };
}

export function recordPresentedEvidence(
  state: GameState,
  choice: Choice,
): EvidenceId[] | undefined {
  if (state.sceneId !== 'sidang_bantah_1' && state.sceneId !== 'sidang_bantah_2') {
    return state.presentedEvidence;
  }
  const shown = choice.requires?.evidence ?? [];
  if (shown.length === 0) return state.presentedEvidence ?? [];
  return Array.from(new Set([...(state.presentedEvidence ?? []), ...shown]));
}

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
