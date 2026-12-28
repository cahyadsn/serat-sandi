import { strict as assert } from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  BRANCH_POINTS,
  BRANCH_POINT_IDS,
  CHAPTERS,
  ENDINGS,
  ENDING_HINTS,
  ENDING_HINT_THRESHOLD,
  ENDING_ORDER,
  EVIDENCE,
  EVIDENCE_ORDER,
  MEDALS,
  MEDAL_ORDER,
  RESOLVE_OUTCOME,
  SCENE_ILLUSTRATIONS,
  SCENES,
  TONES as TONE_ORDER,
  WATAK_EPILOGUES,
  cleanSnapshot,
  createInitialState,
  createToneCounts,
  getEarnedMedals,
  getEndingHint,
  getSceneIllustration,
  getToneTotal,
  getWatak,
  getWatakEpilogue,
  matchCondition,
  mergeMedals,
  recordTone,
  resolveEnding,
} from '../src/story.ts';
import {
  carryBranchPoints,
  carryHearingStart,
  getChoiceLockReason,
  getVisibleChoices,
  recordPresentedEvidence,
  rememberBranchPoint,
  rememberHearingStart,
  restoreBranchPoint,
  restoreHearingStart,
} from '../src/rules.ts';
import {
  buildEndingSummary,
  inferFinalResolve,
  listJourneyEntries,
  listUnmetRequirements,
} from '../src/summary.ts';
import {
  buildEndingShareData,
  buildEndingShareText,
  shareCardFileName,
} from '../src/share.ts';
import {
  DEFAULT_READING_SETTINGS,
  READING_FONT_OPTIONS,
  READING_LINE_OPTIONS,
  READING_WIDTH_OPTIONS,
  backupFileName,
  exportProgressBackup,
  parseMedals,
  parseProgressBackup,
  parseReadingSettings,
  parseSavedGame,
  parseUnlockedEndings,
} from '../src/App.tsx';
import type {
  Choice,
  Condition,
  EndingId,
  EvidenceId,
  GameState,
  ResolveKind,
  Scene,
  SceneId,
} from '../src/story.ts';

const TONE_SET = new Set<string>(['nalar', 'rasa', 'nyali', 'siasat']);
const EVIDENCE_CATEGORIES = new Set<string>(['Dokumen', 'Kesaksian', 'Jejak']);
const EVIDENCE_DOCUMENTS = new Set<string>([
  'surat_cap',
  'tiket',
  'karbon',
  'buku_besar',
  'daftar',
  'laporan',
  'peta',
]);

function clamp(n: number): number {
  return Math.max(0, Math.min(100, n));
}

function stateWith(overrides: Partial<GameState> = {}): GameState {
  return {
    ...createInitialState(),
    ...overrides,
    evidence: [...(overrides.evidence ?? [])],
    flags: [...(overrides.flags ?? [])],
    tones: { ...(overrides.tones ?? createToneCounts()) },
  };
}

function copyState(state: GameState): GameState {
  return {
    sceneId: state.sceneId,
    trust: state.trust,
    bond: state.bond,
    evidence: [...state.evidence],
    flags: [...state.flags],
    tones: { ...state.tones },
  };
}

function nextState(state: GameState, choice: Choice, sceneId: SceneId): GameState {
  const fx = choice.effects ?? {};
  return {
    sceneId,
    trust: clamp(state.trust + (fx.trust ?? 0)),
    bond: clamp(state.bond + (fx.bond ?? 0)),
    evidence: [...new Set([...state.evidence, ...(fx.addEvidence ?? [])])],
    flags: [...new Set([...state.flags, ...(fx.flags ?? [])])],
    tones: recordTone(state.tones, choice.tone),
  };
}

function stateKey(state: GameState): string {
  return [
    state.sceneId,
    state.trust,
    state.bond,
    [...state.evidence].sort().join(','),
    [...state.flags].sort().join(','),
  ].join('|');
}

function conditionFlags(cond: Condition): string[] {
  return [...(cond.flags ?? []), ...(cond.anyFlags ?? []), ...(cond.notFlags ?? [])];
}

const KNOWN_FLAGS = (() => {
  const flags = new Set<string>();
  for (const scene of Object.values(SCENES)) {
    for (const choice of scene.choices ?? []) {
      for (const flag of choice.effects?.flags ?? []) flags.add(flag);
      if (choice.resolve) {
        for (const flag of resolveEnding(createInitialState(), choice.resolve).extraFlags) {
          flags.add(flag);
        }
      }
    }
  }
  return flags;
})();

const ALL_RESOLVE_KINDS = (() => {
  const kinds = new Set<ResolveKind>();
  for (const scene of Object.values(SCENES)) {
    for (const choice of scene.choices ?? []) {
      if (choice.resolve) kinds.add(choice.resolve);
    }
  }
  return kinds;
})();

interface ChoiceObservation {
  sceneId: SceneId;
  index: number;
  text: string;
  hasRequirement: boolean;
  hasHideFlag: boolean;
  hasHideLocked: boolean;
  visible: number;
  hidden: number;
  locked: number;
  unlocked: number;
}

interface ExplorationResult {
  stateCount: number;
  scenes: Set<SceneId>;
  evidence: Set<EvidenceId>;
  observations: Map<string, ChoiceObservation>;
  endingCounts: Record<EndingId, number>;
  endingSamples: Partial<Record<EndingId, GameState>>;
  variantSamples: Map<string, GameState>;
  resolveKinds: Set<ResolveKind>;
}

function exploreStory(): ExplorationResult {
  const initial = createInitialState();
  const seen = new Set<string>([stateKey(initial)]);
  const queue: GameState[] = [initial];
  const enqueue = (next: GameState) => {
    const key = stateKey(next);
    if (seen.has(key)) return;
    seen.add(key);
    queue.push(next);
  };
  const scenes = new Set<SceneId>();
  const evidence = new Set<EvidenceId>();
  const observations = new Map<string, ChoiceObservation>();
  const endingCounts = Object.fromEntries(
    ENDING_ORDER.map((id) => [id, 0]),
  ) as Record<EndingId, number>;
  const endingSamples: Partial<Record<EndingId, GameState>> = {};
  const variantSamples = new Map<string, GameState>();
  const resolveKinds = new Set<ResolveKind>();
  const preHearingStates: GameState[] = [];

  const observe = (
    scene: Scene,
    choice: Choice,
    index: number,
    state: GameState,
    visibleChoices: Set<Choice>,
  ): { visible: boolean; unlocked: boolean } => {
    const observationKey = `${scene.id}:${index}`;
    let obs = observations.get(observationKey);
    if (!obs) {
      obs = {
        sceneId: scene.id,
        index,
        text: choice.text,
        hasRequirement: Boolean(choice.requires),
        hasHideFlag: Boolean(choice.hideWhenFlag),
        hasHideLocked: Boolean(choice.hideWhenLocked),
        visible: 0,
        hidden: 0,
        locked: 0,
        unlocked: 0,
      };
      observations.set(observationKey, obs);
    }

    if (!visibleChoices.has(choice)) {
      obs.hidden++;
      return { visible: false, unlocked: false };
    }
    obs.visible++;

    if (getChoiceLockReason(choice, state) !== null) {
      obs.locked++;
      return { visible: true, unlocked: false };
    }
    obs.unlocked++;
    return { visible: true, unlocked: true };
  };

  const recordResolution = (state: GameState, kind: ResolveKind) => {
    resolveKinds.add(kind);
    const result = resolveEnding(state, kind);
    const resolvedState: GameState = {
      ...copyState(state),
      flags: [...new Set([...state.flags, ...result.extraFlags])],
    };
    endingCounts[result.endingId]++;
    if (!endingSamples[result.endingId]) {
      endingSamples[result.endingId] = copyState(resolvedState);
    }
    const ending = ENDINGS[result.endingId];
    (ending.variants ?? []).forEach((variant, variantIndex) => {
      if (matchCondition(variant.when, resolvedState)) {
        variantSamples.set(`${result.endingId}:${variantIndex}`, copyState(resolvedState));
      }
    });
  };

  while (queue.length > 0) {
    const state = queue.pop()!;

    const scene = SCENES[state.sceneId];
    scenes.add(scene.id);
    for (const id of state.evidence) evidence.add(id);

    if (scene.id === 'sidang') {
      preHearingStates.push(copyState(state));
    } else if (scene.next) {
      enqueue({ ...copyState(state), sceneId: scene.next });
    }

    const visibleChoices = new Set(getVisibleChoices(scene, state));
    (scene.choices ?? []).forEach((choice, index) => {
      const status = observe(scene, choice, index, state, visibleChoices);
      if (!status.unlocked) return;
      if (choice.resolve) {
        recordResolution(state, choice.resolve);
      } else if (choice.next) {
        enqueue(nextState(state, choice, choice.next));
      }
    });
  }

  const round1 = SCENES.sidang_bantah_1;
  const round2 = SCENES.sidang_bantah_2;
  const verdict = SCENES.sidang_putusan;
  if (preHearingStates.length > 0) {
    scenes.add(round1.id);
    scenes.add(round2.id);
    scenes.add(verdict.id);
  }

  for (const pre of preHearingStates) {
    const round1State: GameState = { ...copyState(pre), sceneId: round1.id };
    const round1Visible = new Set(getVisibleChoices(round1, round1State));
    const deltas1 = new Set<number>();
    (round1.choices ?? []).forEach((choice, index) => {
      const status = observe(round1, choice, index, round1State, round1Visible);
      if (status.unlocked) deltas1.add(choice.effects?.trust ?? 0);
    });

    const round2State: GameState = { ...copyState(pre), sceneId: round2.id };
    const round2Visible = new Set(getVisibleChoices(round2, round2State));
    const deltas2 = new Set<number>();
    (round2.choices ?? []).forEach((choice, index) => {
      const status = observe(round2, choice, index, round2State, round2Visible);
      if (status.unlocked) deltas2.add(choice.effects?.trust ?? 0);
    });

    if (deltas1.size === 0 || deltas2.size === 0) continue;

    const trustCandidates = new Set<number>([
      clamp(pre.trust + Math.min(...deltas1) + Math.min(...deltas2)),
      clamp(pre.trust + Math.max(...deltas1) + Math.max(...deltas2)),
    ]);

    for (const trust of trustCandidates) {
      const verdictState: GameState = { ...copyState(pre), sceneId: verdict.id, trust };
      const verdictVisible = new Set(getVisibleChoices(verdict, verdictState));
      (verdict.choices ?? []).forEach((choice, index) => {
        const status = observe(verdict, choice, index, verdictState, verdictVisible);
        if (!status.unlocked) return;
        if (choice.resolve) recordResolution(verdictState, choice.resolve);
      });
    }
  }

  return {
    stateCount: seen.size,
    scenes,
    evidence,
    observations,
    endingCounts,
    endingSamples,
    variantSamples,
    resolveKinds,
  };
}

const exploration = exploreStory();

function sceneChoice(sceneId: SceneId, textFragment: string): Choice {
  const found = (SCENES[sceneId].choices ?? []).find((choice) =>
    choice.text.includes(textFragment),
  );
  assert.ok(found, `Pilihan "${textFragment}" tidak ditemukan di adegan ${sceneId}.`);
  return found;
}

function syntheticChoice(requires: Choice['requires'], lockText?: string): Choice {
  return {
    text: 'Pilihan uji',
    tone: 'nalar',
    next: 'sidang',
    requires,
    ...(lockText !== undefined ? { lockText } : {}),
  };
}

test('semua adegan dan pilihan valid serta dapat dijangkau', () => {
  const chapterNumbers = new Set(CHAPTERS.map((chapter) => chapter.n));
  assert.equal(chapterNumbers.size, CHAPTERS.length, 'Nomor bab tidak boleh ganda.');
  for (const chapter of CHAPTERS) {
    assert.ok(chapter.roman.trim().length > 0, `Bab ${chapter.n} tidak punya angka Romawi.`);
    assert.ok(chapter.title.trim().length > 0, `Bab ${chapter.n} tidak punya judul.`);
  }

  for (const [sceneKey, scene] of Object.entries(SCENES)) {
    const where = `Adegan ${sceneKey}`;
    assert.equal(scene.id, sceneKey, `${where}: id tidak sama dengan kunci adegan.`);
    assert.ok(chapterNumbers.has(scene.chapter), `${where}: bab ${scene.chapter} tidak dikenal.`);
    assert.ok(scene.title.trim().length > 0, `${where}: judul kosong.`);
    assert.ok(scene.location.trim().length > 0, `${where}: lokasi kosong.`);
    assert.ok(scene.date.trim().length > 0, `${where}: tanggal kosong.`);
    assert.ok(scene.paragraphs.length > 0, `${where}: tidak punya paragraf.`);
    assert.ok(
      scene.paragraphs.every((paragraph) => paragraph.trim().length > 0),
      `${where}: ada paragraf kosong.`,
    );

    const choices = scene.choices ?? [];
    assert.ok(
      choices.length > 0 || scene.next !== undefined,
      `${where}: tidak punya pilihan atau lanjutan.`,
    );
    if (scene.next !== undefined) {
      assert.ok(scene.next in SCENES, `${where}: lanjutan "${scene.next}" tidak ada.`);
    }

    const hasResolveChoice = choices.some((choice) => choice.resolve !== undefined);
    if (hasResolveChoice) {
      assert.equal(scene.isFinal, true, `${where}: pilihan akhir hanya boleh ada di adegan akhir.`);
    }

    choices.forEach((choice, index) => {
      const cw = `${where}, pilihan ${index + 1}`;
      assert.ok(choice.text.trim().length > 0, `${cw}: teks kosong.`);
      assert.ok(TONE_SET.has(choice.tone), `${cw}: nada "${choice.tone}" tidak dikenal.`);

      const hasNext = choice.next !== undefined;
      const hasResolve = choice.resolve !== undefined;
      assert.notEqual(hasNext, hasResolve, `${cw}: harus punya tepat satu tujuan.`);
      if (choice.next !== undefined) {
        assert.ok(choice.next in SCENES, `${cw}: tujuan "${choice.next}" tidak ada.`);
      }
      if (choice.resolve !== undefined) {
        assert.ok(choice.resolve in RESOLVE_OUTCOME, `${cw}: keputusan "${choice.resolve}" tidak dikenal.`);
      }
      if (choice.hideWhenLocked) {
        assert.ok(choice.requires, `${cw}: hideWhenLocked harus punya syarat.`);
      }
      if (choice.requires) {
        assert.ok(
          choice.lockText !== undefined && choice.lockText.trim().length > 0,
          `${cw}: pilihan bersyarat harus punya lockText.`,
        );
      } else if (choice.lockText !== undefined) {
        assert.fail(`${cw}: lockText dipakai tanpa syarat.`);
      }
    });
  }

  const allSceneIds = Object.keys(SCENES) as SceneId[];
  assert.deepEqual(
    [...exploration.scenes].sort(),
    [...allSceneIds].sort(),
    'Ada adegan yang tidak dapat dijangkau dari awal cerita.',
  );

  for (const scene of Object.values(SCENES)) {
    (scene.choices ?? []).forEach((choice, index) => {
      const key = `${scene.id}:${index}`;
      const obs = exploration.observations.get(key);
      assert.ok(obs, `Pilihan ${key} tidak pernah tercatat.`);
      assert.ok(obs.visible > 0, `Pilihan ${key} ("${obs.text}") tidak pernah terlihat.`);
      assert.equal(
        obs.locked + obs.unlocked,
        obs.visible,
        `Pilihan ${key}: jumlah terkunci dan terbuka tidak sama dengan jumlah terlihat.`,
      );

      if (choice.requires) {
        if (choice.hideWhenLocked) {
          assert.equal(obs.locked, 0, `Pilihan bukti ${key} tidak boleh tampil terkunci.`);
          assert.ok(obs.unlocked > 0, `Pilihan bukti ${key} tidak pernah dapat diajukan.`);
        } else {
          assert.ok(obs.locked > 0, `Pilihan terkunci ${key} tidak pernah terkunci.`);
          assert.ok(obs.unlocked > 0, `Pilihan terkunci ${key} tidak pernah terbuka.`);
        }
      } else {
        assert.equal(obs.locked, 0, `Pilihan tanpa syarat ${key} pernah terkunci.`);
      }

      if (choice.hideWhenFlag) {
        assert.ok(obs.hidden > 0, `Pilihan ${key} tidak pernah disembunyikan.`);
        assert.ok(obs.visible > 0, `Pilihan ${key} tidak pernah tampil.`);
      } else if (!choice.hideWhenLocked) {
        assert.equal(obs.hidden, 0, `Pilihan tanpa hideWhenFlag ${key} pernah disembunyikan.`);
      }
    });
  }
});

test('referensi bukti, bendera, dan kondisi valid', () => {
  const knownEvidence = new Set<string>(EVIDENCE_ORDER);

  const checkEvidence = (ids: readonly string[], where: string) => {
    for (const id of ids) {
      assert.ok(knownEvidence.has(id), `${where}: bukti "${id}" tidak dikenal.`);
    }
  };
  const checkFlags = (flags: ReadonlyArray<string | undefined>, where: string) => {
    for (const flag of flags) {
      if (flag === undefined) continue;
      assert.ok(KNOWN_FLAGS.has(flag), `${where}: bendera "${flag}" tidak pernah diset.`);
    }
  };
  const checkTone = (tone: string | undefined, where: string) => {
    if (tone === undefined) return;
    assert.ok(TONE_SET.has(tone), `${where}: nada "${tone}" tidak dikenal.`);
  };

  for (const scene of Object.values(SCENES)) {
    (scene.choices ?? []).forEach((choice, index) => {
      const where = `${scene.id}, pilihan ${index + 1}`;
      if (choice.requires) {
        checkEvidence(choice.requires.evidence ?? [], where);
        checkFlags(
          [
            ...(choice.requires.flags ?? []),
            ...(choice.requires.anyFlags ?? []),
            ...(choice.requires.notFlags ?? []),
          ],
          where,
        );
      }
      checkFlags([choice.hideWhenFlag], where);
      checkEvidence(choice.effects?.addEvidence ?? [], where);
      checkFlags(choice.effects?.flags ?? [], where);
    });

    (scene.branches ?? []).forEach((branch, index) => {
      const where = `${scene.id}, cabang ${index + 1}`;
      assert.ok(branch.paragraphs.length > 0, `${where}: tidak punya paragraf.`);
      assert.ok(
        branch.paragraphs.every((paragraph) => paragraph.trim().length > 0),
        `${where}: ada paragraf kosong.`,
      );
      checkEvidence(branch.when.evidence ?? [], where);
      checkFlags(conditionFlags(branch.when), where);
      checkTone(branch.when.tone, where);
    });
  }

  for (const ending of Object.values(ENDINGS)) {
    (ending.variants ?? []).forEach((variant, index) => {
      const where = `Akhir ${ending.id}, varian ${index + 1}`;
      assert.ok(variant.paragraphs.length > 0, `${where}: tidak punya paragraf.`);
      assert.ok(
        variant.paragraphs.every((paragraph) => paragraph.trim().length > 0),
        `${where}: ada paragraf kosong.`,
      );
      checkEvidence(variant.when.evidence ?? [], where);
      checkFlags(conditionFlags(variant.when), where);
      checkTone(variant.when.tone, where);
    });
  }
});

test('semua bukti dapat diperoleh', () => {
  assert.deepEqual(
    Object.keys(EVIDENCE).sort(),
    [...EVIDENCE_ORDER].sort(),
    'EVIDENCE dan EVIDENCE_ORDER tidak sinkron.',
  );
  for (const id of EVIDENCE_ORDER) {
    const evidence = EVIDENCE[id];
    assert.equal(evidence.id, id, `Data bukti ${id} punya id yang salah.`);
    assert.ok(evidence.title.trim().length > 0, `Bukti ${id} tidak punya judul.`);
    assert.ok(evidence.detail.trim().length > 0, `Bukti ${id} tidak punya rincian.`);
    assert.ok(
      EVIDENCE_CATEGORIES.has(evidence.category),
      `Bukti ${id} punya kategori tidak dikenal: ${evidence.category}.`,
    );
    assert.ok(
      EVIDENCE_DOCUMENTS.has(evidence.document),
      `Bukti ${id} punya bentuk dokumen tidak dikenal: ${evidence.document}.`,
    );
    assert.ok(evidence.excerpt.length > 0, `Bukti ${id} tidak punya kutipan arsip.`);
    assert.ok(
      evidence.excerpt.every((line) => line.trim().length > 0),
      `Bukti ${id} punya baris kutipan kosong.`,
    );
  }
  assert.equal(EVIDENCE.surat_sandi.document, 'surat_cap');
  assert.equal(EVIDENCE.surat_penarikan.document, 'surat_cap');
  assert.equal(EVIDENCE.tiket_gadai.document, 'tiket');
  assert.equal(EVIDENCE.konsep_kontrak.document, 'karbon');
  assert.equal(EVIDENCE.halaman_buku.document, 'buku_besar');
  assert.equal(EVIDENCE.buku_dana_gelap.document, 'buku_besar');
  assert.equal(EVIDENCE.daftar_imogiri.document, 'daftar');
  assert.equal(EVIDENCE.peta_gudang.document, 'peta');
  assert.deepEqual(
    [...exploration.evidence].sort(),
    [...EVIDENCE_ORDER].sort(),
    'Ada bukti yang tidak dapat diperoleh dari awal cerita.',
  );
});

test('getChoiceLockReason memeriksa semua jenis syarat', () => {
  assert.equal(getChoiceLockReason(syntheticChoice(undefined), stateWith()), null);

  assert.equal(
    getChoiceLockReason(syntheticChoice({ evidence: ['surat_sandi'] }, 'Terkunci.'), stateWith()),
    'Terkunci.',
  );
  assert.equal(
    getChoiceLockReason(
      syntheticChoice({ evidence: ['surat_sandi'] }, 'Terkunci.'),
      stateWith({ evidence: ['surat_sandi'] }),
    ),
    null,
  );

  assert.equal(
    getChoiceLockReason(syntheticChoice({ flags: ['a'] }, 'Terkunci.'), stateWith()),
    'Terkunci.',
  );
  assert.equal(
    getChoiceLockReason(syntheticChoice({ flags: ['a'] }, 'Terkunci.'), stateWith({ flags: ['a'] })),
    null,
  );

  assert.equal(
    getChoiceLockReason(syntheticChoice({ anyFlags: ['a', 'b'] }, 'Terkunci.'), stateWith()),
    'Terkunci.',
  );
  assert.equal(
    getChoiceLockReason(
      syntheticChoice({ anyFlags: ['a', 'b'] }, 'Terkunci.'),
      stateWith({ flags: ['b'] }),
    ),
    null,
  );

  assert.equal(
    getChoiceLockReason(syntheticChoice({ notFlags: ['a'] }, 'Terkunci.'), stateWith({ flags: ['a'] })),
    'Terkunci.',
  );
  assert.equal(
    getChoiceLockReason(syntheticChoice({ notFlags: ['a'] }, 'Terkunci.'), stateWith()),
    null,
  );

  assert.equal(
    getChoiceLockReason(
      syntheticChoice({ minEvidence: 2 }, 'Terkunci.'),
      stateWith({ evidence: ['surat_sandi'] }),
    ),
    'Terkunci.',
  );
  assert.equal(
    getChoiceLockReason(
      syntheticChoice({ minEvidence: 2 }, 'Terkunci.'),
      stateWith({ evidence: ['surat_sandi', 'peta_gudang'] }),
    ),
    null,
  );

  assert.equal(
    getChoiceLockReason(syntheticChoice({ minTrust: 40 }, 'Terkunci.'), stateWith({ trust: 39 })),
    'Terkunci.',
  );
  assert.equal(
    getChoiceLockReason(syntheticChoice({ minTrust: 40 }, 'Terkunci.'), stateWith({ trust: 40 })),
    null,
  );

  assert.equal(
    getChoiceLockReason(syntheticChoice({ minBond: 50 }, 'Terkunci.'), stateWith({ bond: 49 })),
    'Terkunci.',
  );
  assert.equal(
    getChoiceLockReason(syntheticChoice({ minBond: 50 }, 'Terkunci.'), stateWith({ bond: 50 })),
    null,
  );

  const combined = syntheticChoice({ minBond: 50, evidence: ['daftar_imogiri'] }, 'Terkunci.');
  assert.equal(getChoiceLockReason(combined, stateWith({ bond: 60 })), 'Terkunci.');
  assert.equal(getChoiceLockReason(combined, stateWith({ evidence: ['daftar_imogiri'] })), 'Terkunci.');
  assert.equal(
    getChoiceLockReason(combined, stateWith({ bond: 50, evidence: ['daftar_imogiri'] })),
    null,
  );

  assert.equal(
    getChoiceLockReason(syntheticChoice({ evidence: ['surat_sandi'] }), stateWith()),
    'Bukti belum cukup.',
  );
  assert.equal(
    getChoiceLockReason(syntheticChoice({ flags: ['x'] }), stateWith()),
    'Jalan ini belum terbuka.',
  );
  assert.equal(
    getChoiceLockReason(syntheticChoice({ notFlags: ['x'] }), stateWith({ flags: ['x'] })),
    'Jalan ini sudah tertutup.',
  );
  assert.equal(
    getChoiceLockReason(syntheticChoice({ minTrust: 80 }), stateWith()),
    'Kepercayaan Sinuhun belum cukup.',
  );
  assert.equal(
    getChoiceLockReason(syntheticChoice({ minBond: 80 }), stateWith()),
    'Ikatan dengan Ayu belum cukup kuat.',
  );
});

test('pilihan terkunci dan pilihan tersembunyi bekerja sesuai cerita', () => {
  const hub = SCENES.hub_selidik;
  const hubFinal = sceneChoice('hub_selidik', 'Tutup buku catatan');
  const leads = ['kepatihan_selesai', 'loji_selesai', 'tamansari_selesai'];
  const allLeadFlags = { flags: leads };

  assert.equal(getVisibleChoices(hub, stateWith()).length, 4);
  assert.ok(getVisibleChoices(hub, stateWith()).includes(hubFinal));
  assert.equal(
    getChoiceLockReason(hubFinal, stateWith({ flags: leads.slice(0, 2) })),
    hubFinal.lockText,
  );
  assert.equal(getChoiceLockReason(hubFinal, stateWith(allLeadFlags)), null);

  const afterKepatihan = getVisibleChoices(hub, stateWith({ flags: [leads[0]] }));
  assert.equal(afterKepatihan.length, 3);
  assert.ok(!afterKepatihan.some((choice) => choice.hideWhenFlag === leads[0]));

  const allLeadsDone = getVisibleChoices(hub, stateWith(allLeadFlags));
  assert.equal(allLeadsDone.length, 1);
  assert.equal(allLeadsDone[0], hubFinal);

  const gudang = sceneChoice('bab3_2', 'Perintahkan Kemat');
  assert.equal(getChoiceLockReason(gudang, stateWith()), gudang.lockText);
  assert.equal(getChoiceLockReason(gudang, stateWith({ evidence: ['peta_gudang'] })), null);

  const ayuWitness = sceneChoice('bab3_2', 'Minta Ayu memegang daftar nama');
  assert.equal(
    getChoiceLockReason(ayuWitness, stateWith({ bond: 60, evidence: ['halaman_buku'] })),
    ayuWitness.lockText,
  );
  assert.equal(
    getChoiceLockReason(ayuWitness, stateWith({ bond: 49, evidence: ['daftar_imogiri'] })),
    ayuWitness.lockText,
  );
  assert.equal(
    getChoiceLockReason(ayuWitness, stateWith({ bond: 50, evidence: ['daftar_imogiri'] })),
    null,
  );

  const flee = sceneChoice('sidang_putusan', 'Bantu Wirakusuma lolos');
  assert.equal(getChoiceLockReason(flee, stateWith()), flee.lockText);
  assert.equal(getChoiceLockReason(flee, stateWith({ flags: ['dengar_wirakusuma'] })), null);
  assert.equal(getChoiceLockReason(flee, stateWith({ flags: ['rencana_sowan'] })), null);

  const patih = sceneChoice('sidang_putusan', 'Serahkan berkas kepada Kanjeng Patih');
  const fiveEvidence: EvidenceId[] = [
    'surat_sandi',
    'tiket_gadai',
    'surat_penarikan',
    'konsep_kontrak',
    'daftar_imogiri',
  ];
  assert.equal(getChoiceLockReason(patih, stateWith({ evidence: fiveEvidence })), patih.lockText);
  assert.equal(
    getChoiceLockReason(patih, stateWith({ evidence: [...fiveEvidence, 'peta_gudang'] })),
    null,
  );

  const pangeran = sceneChoice('sidang_putusan', 'Serahkan berkas kepada Kanjeng Pangeran Suryalaga');
  assert.equal(getChoiceLockReason(pangeran, stateWith({ evidence: ['daftar_imogiri'] })), pangeran.lockText);
  assert.equal(getChoiceLockReason(pangeran, stateWith({ flags: ['suryalaga_sekutu'] })), pangeran.lockText);
  assert.equal(
    getChoiceLockReason(
      pangeran,
      stateWith({ flags: ['suryalaga_sekutu'], evidence: ['daftar_imogiri'] }),
    ),
    null,
  );

  const kePasar = sceneChoice('sidang_putusan', 'Serahkan salinan daftar nama ke pasar');
  assert.equal(kePasar.resolve, 'serahkan_rakyat');
  assert.equal(getChoiceLockReason(kePasar, stateWith({ evidence: ['daftar_imogiri'] })), kePasar.lockText);
  assert.equal(
    getChoiceLockReason(kePasar, stateWith({ evidence: ['daftar_imogiri', 'buku_dana_gelap'] })),
    null,
  );

  const keLoji = sceneChoice('sidang_putusan', 'Terima tawaran Van Loenen');
  assert.equal(keLoji.resolve, 'bekerja_loji');
  assert.equal(getChoiceLockReason(keLoji, stateWith()), keLoji.lockText);
  assert.equal(getChoiceLockReason(keLoji, stateWith({ flags: ['van_loenen_tertipu'] })), null);

  const keImogiri = sceneChoice('sidang_putusan', 'Bawa f 50.000 dan daftar nama ke Imogiri');
  assert.equal(keImogiri.resolve, 'kembalikan_tanah');
  assert.equal(
    getChoiceLockReason(keImogiri, stateWith({ evidence: ['daftar_imogiri', 'peta_gudang'] })),
    keImogiri.lockText,
  );
  assert.equal(
    getChoiceLockReason(
      keImogiri,
      stateWith({ evidence: ['daftar_imogiri', 'peta_gudang'], flags: ['uang_50_diselamatkan'] }),
    ),
    null,
  );

  const bela = sceneChoice('sidang_putusan', 'Bela Wirakusuma');
  assert.equal(bela.resolve, 'bela_wirakusuma');
  assert.equal(getChoiceLockReason(bela, stateWith({ evidence: ['surat_sandi', 'surat_ayah'] })), bela.lockText);
  assert.equal(
    getChoiceLockReason(
      bela,
      stateWith({ evidence: ['surat_sandi', 'surat_ayah'], flags: ['baca_surat_ayah'] }),
    ),
    null,
  );

  const akui = sceneChoice('sidang_putusan', 'Akui nama pertama');
  assert.equal(akui.resolve, 'akui_leluhur');
  assert.equal(getChoiceLockReason(akui, stateWith()), akui.lockText);
  assert.equal(getChoiceLockReason(akui, stateWith({ evidence: ['daftar_imogiri'] })), null);

  const bongkar = sceneChoice('sidang_putusan', 'Bongkar buku kedua Van Loenen');
  assert.equal(bongkar.resolve, 'bongkar_van_loenen');
  const tigaBukti: EvidenceId[] = ['buku_dana_gelap', 'slip_van_loenen', 'konsep_kontrak'];
  assert.equal(getChoiceLockReason(bongkar, stateWith({ evidence: tigaBukti.slice(0, 2) })), bongkar.lockText);
  assert.equal(getChoiceLockReason(bongkar, stateWith({ evidence: tigaBukti })), null);

  const akta = sceneChoice('sidang_putusan', 'Bentangkan akta 1879');
  assert.equal(akta.resolve, 'bongkar_sekutu');
  assert.equal(getChoiceLockReason(akta, stateWith({ flags: ['tahu_akta_1879'] })), akta.lockText);
  assert.equal(getChoiceLockReason(akta, stateWith({ evidence: ['daftar_imogiri'] })), akta.lockText);
  assert.equal(
    getChoiceLockReason(
      akta,
      stateWith({ evidence: ['daftar_imogiri'], flags: ['tahu_akta_1879'] }),
    ),
    null,
  );

  const pangeranSetia = sceneChoice('sidang_putusan', 'Ungkap bahwa ambisinya adalah umpan');
  assert.equal(pangeranSetia.resolve, 'buka_pangeran_setia');
  assert.equal(
    getChoiceLockReason(pangeranSetia, stateWith({ flags: ['tahu_pangeran_setia'] })),
    pangeranSetia.lockText,
  );
  assert.equal(
    getChoiceLockReason(pangeranSetia, stateWith({ evidence: ['daftar_imogiri'] })),
    pangeranSetia.lockText,
  );
  assert.equal(
    getChoiceLockReason(
      pangeranSetia,
      stateWith({ evidence: ['daftar_imogiri'], flags: ['tahu_pangeran_setia'] }),
    ),
    null,
  );
});

test('dua putaran bantahan memakai bukti yang dimiliki', () => {
  assert.equal(SCENES.sidang.next, 'sidang_bantah_1');
  assert.equal(SCENES.sidang_bantah_1.isFinal, true);
  assert.equal(SCENES.sidang_bantah_2.isFinal, true);
  assert.equal(SCENES.sidang_putusan.isFinal, true);

  const presented = new Set<EvidenceId>();
  for (const [sceneId, expectedNext] of [
    ['sidang_bantah_1', 'sidang_bantah_2'],
    ['sidang_bantah_2', 'sidang_putusan'],
  ] as const) {
    const scene = SCENES[sceneId];
    const choices = scene.choices ?? [];
    assert.ok(choices.length > 0, `Adegan ${sceneId} tidak punya pilihan.`);
    assert.ok(
      choices.every((choice) => choice.next === expectedNext),
      `Semua pilihan ${sceneId} harus lanjut ke ${expectedNext}.`,
    );

    const fallbacks = choices.filter((choice) => !choice.requires);
    assert.equal(fallbacks.length, 1, `${sceneId} harus punya tepat satu pilihan cadangan.`);
    assert.equal(
      fallbacks[0].hideWhenLocked,
      undefined,
      `Pilihan cadangan ${sceneId} tidak boleh menunggu bukti.`,
    );

    for (const choice of choices) {
      const fx = choice.effects ?? {};
      assert.equal(typeof fx.trust, 'number', `Pilihan ${sceneId} harus mengubah kepercayaan Sinuhun.`);
      assert.equal(fx.bond, undefined, `Pilihan ${sceneId} tidak boleh mengubah ikatan Ayu.`);
      assert.equal(fx.addEvidence, undefined, `Pilihan ${sceneId} tidak boleh menambah bukti.`);
      assert.equal(fx.flags, undefined, `Pilihan ${sceneId} tidak boleh menambah bendera.`);
    }

    const evidenceChoices = choices.filter((choice) => choice.hideWhenLocked);
    assert.ok(evidenceChoices.length > 0, `${sceneId} harus meminta bukti.`);
    for (const choice of evidenceChoices) {
      const req = choice.requires;
      assert.ok(req, `Pilihan ${sceneId} tanpa syarat bukti.`);
      assert.deepEqual(
        Object.keys(req),
        ['evidence'],
        `Pilihan ${sceneId} hanya boleh disyaratkan oleh bukti.`,
      );
      assert.equal(req.evidence?.length, 1, `Pilihan ${sceneId} harus memakai satu jenis bukti.`);
      assert.ok(choice.lockText, `Pilihan ${sceneId} harus punya lockText.`);
      const evidenceId = req.evidence[0];
      presented.add(evidenceId);
      assert.ok(
        !getVisibleChoices(scene, stateWith()).includes(choice),
        `Bukti ${evidenceId} tidak boleh tampil bila belum dimiliki.`,
      );
      assert.ok(
        getVisibleChoices(scene, stateWith({ evidence: [evidenceId] })).includes(choice),
        `Bukti ${evidenceId} harus tampil bila dimiliki.`,
      );
      assert.equal(getChoiceLockReason(choice, stateWith()), choice.lockText);
      assert.equal(getChoiceLockReason(choice, stateWith({ evidence: [evidenceId] })), null);
    }
  }

  assert.deepEqual(
    [...presented].sort(),
    [...EVIDENCE_ORDER].sort(),
    'Setiap bukti harus dapat diajukan pada putaran bantahan.',
  );
  assert.ok(
    (SCENES.sidang_putusan.choices ?? []).some((choice) => choice.resolve),
    'Putusan harus berisi keputusan akhir.',
  );
});

test('bantahan dapat diulang dari putusan atau akhir dengan berkas semula', () => {
  const beforeHearing = stateWith({
    sceneId: 'sidang',
    trust: 42,
    bond: 37,
    evidence: [
      'surat_sandi',
      'brankas_paksa',
      'kunci_rangkap',
      'tiket_gadai',
      'buku_dana_gelap',
      'daftar_imogiri',
    ],
    flags: ['uang_50_diselamatkan'],
  });

  assert.equal(
    rememberHearingStart(stateWith({ sceneId: 'sidang', trust: 42 })).hearingCheckpoint,
    undefined,
    'Adegan di luar awal bantahan tidak boleh menyimpan titik pulih bantahan.',
  );

  const atStart = rememberHearingStart({ ...beforeHearing, sceneId: 'sidang_bantah_1' });
  assert.ok(atStart.hearingCheckpoint, 'Awal bantahan harus menyimpan titik pulih.');
  assert.deepEqual(atStart.hearingCheckpoint, {
    sceneId: 'sidang_bantah_1',
    trust: beforeHearing.trust,
    bond: beforeHearing.bond,
    evidence: beforeHearing.evidence,
    flags: beforeHearing.flags,
    tones: beforeHearing.tones,
  });
  assert.equal(
    rememberHearingStart({ ...atStart, trust: 45 }).hearingCheckpoint,
    atStart.hearingCheckpoint,
    'Titik pulih bantahan tidak boleh tertimpa saat bantahan berjalan.',
  );

  const afterChoice = carryHearingStart(atStart, {
    ...stateWith({
      sceneId: 'sidang_bantah_2',
      trust: 46,
      bond: beforeHearing.bond,
      evidence: [...beforeHearing.evidence],
      flags: [...beforeHearing.flags],
    }),
  });
  assert.deepEqual(
    afterChoice.hearingCheckpoint,
    atStart.hearingCheckpoint,
    'Titik pulih harus terbawa saat pemain memilih bukti pada putaran bantahan.',
  );

  const afterRounds: GameState = {
    ...stateWith({
      sceneId: 'sidang_putusan',
      trust: 50,
      bond: beforeHearing.bond,
      evidence: [...beforeHearing.evidence],
      flags: [...beforeHearing.flags],
    }),
    hearingCheckpoint: afterChoice.hearingCheckpoint,
  };

  const retryFromVerdict = restoreHearingStart(afterRounds);
  assert.ok(retryFromVerdict, 'Putusan harus bisa kembali ke awal bantahan.');
  assert.equal(retryFromVerdict.sceneId, 'sidang_bantah_1');
  assert.equal(retryFromVerdict.trust, beforeHearing.trust, 'Kepercayaan harus kembali seperti sebelum bantahan.');
  assert.equal(retryFromVerdict.bond, beforeHearing.bond);
  assert.deepEqual(retryFromVerdict.evidence, beforeHearing.evidence);
  assert.deepEqual(retryFromVerdict.flags, beforeHearing.flags);
  assert.equal(retryFromVerdict.endingId, undefined);
  assert.equal(retryFromVerdict.checkpoint, undefined);
  assert.deepEqual(retryFromVerdict.hearingCheckpoint, atStart.hearingCheckpoint);
  assert.deepEqual(
    getVisibleChoices(SCENES.sidang_bantah_1, retryFromVerdict).map((choice) => choice.text),
    getVisibleChoices(SCENES.sidang_bantah_1, atStart).map((choice) => choice.text),
    'Pilihan bukti putaran pertama harus sama setelah mengulang.',
  );

  const endingState: GameState = {
    ...afterRounds,
    endingId: 'adil',
    checkpoint: cleanSnapshot(afterRounds),
  };
  const retryFromEnding = restoreHearingStart(endingState);
  assert.ok(retryFromEnding, 'Akhir cerita harus bisa kembali ke awal bantahan.');
  assert.equal(retryFromEnding.sceneId, 'sidang_bantah_1');
  assert.equal(retryFromEnding.trust, beforeHearing.trust, 'Kepercayaan harus kembali seperti sebelum bantahan.');
  assert.equal(retryFromEnding.endingId, undefined);
  assert.equal(retryFromEnding.checkpoint, undefined);
  assert.deepEqual(retryFromEnding.hearingCheckpoint, atStart.hearingCheckpoint);

  const round1 = getVisibleChoices(SCENES.sidang_bantah_1, retryFromEnding);
  assert.ok(round1.some((choice) => !choice.requires), 'Pilihan cadangan harus tetap ada.');
  assert.ok(
    round1.some((choice) => choice.requires?.evidence?.includes('brankas_paksa')),
    'Bukti yang dimiliki harus dapat diajukan lagi pada putaran pertama.',
  );
  assert.ok(
    round1.some((choice) => choice.requires?.evidence?.includes('kunci_rangkap')),
    'Pemain harus dapat mencoba bukti lain pada putaran pertama.',
  );
  assert.ok(
    getVisibleChoices(SCENES.sidang_bantah_2, retryFromEnding).some((choice) =>
      choice.requires?.evidence?.includes('buku_dana_gelap'),
    ),
    'Bukti putaran kedua harus tetap tersedia setelah mengulang.',
  );

  assert.equal(
    restoreHearingStart(stateWith({ sceneId: 'sidang_putusan' })),
    null,
    'Tanpa titik pulih, tombol ulang bantahan tidak boleh mengubah keadaan.',
  );
});

test('titik cabang penting tersimpan dan dapat dipulihkan dari layar akhir', () => {
  assert.deepEqual(BRANCH_POINT_IDS, ['regol', 'hub_selidik', 'bab3_1', 'bab3_2']);
  for (const point of BRANCH_POINTS) {
    const scene = SCENES[point.id];
    assert.ok(scene, `Adegan titik cabang ${point.id} harus ada.`);
    assert.ok((scene.choices?.length ?? 0) > 0, `Titik cabang ${point.id} harus punya pilihan.`);
    assert.ok(point.label.length > 0 && point.hint.length > 0, 'Titik cabang harus punya label dan petunjuk.');
  }

  const regol = stateWith({
    sceneId: 'regol',
    trust: 54,
    bond: 36,
    evidence: ['surat_sandi'],
    flags: ['peti_ibunda'],
    tones: { nalar: 2, rasa: 1, nyali: 0, siasat: 0 },
  });
  const atRegol = rememberBranchPoint(regol);
  assert.deepEqual(atRegol.branchCheckpoints?.regol, cleanSnapshot(regol));
  assert.equal(
    rememberBranchPoint({ ...atRegol, trust: 90 }).branchCheckpoints?.regol?.trust,
    54,
    'Titik cabang pertama tidak boleh tertimpa saat cerita berjalan.',
  );

  const atHub = rememberBranchPoint(
    carryBranchPoints(
      atRegol,
      stateWith({
        sceneId: 'hub_selidik',
        trust: 54,
        bond: 38,
        evidence: ['surat_sandi', 'halaman_buku'],
        flags: ['tahu_sekolah_ayu'],
      }),
    ),
  );
  assert.ok(atHub.branchCheckpoints?.regol, 'Titik cabang lama harus terbawa.');
  assert.deepEqual(atHub.branchCheckpoints?.hub_selidik?.evidence, ['surat_sandi', 'halaman_buku']);
  assert.deepEqual(atHub.branchCheckpoints?.hub_selidik?.flags, ['tahu_sekolah_ayu']);

  const atBab31 = rememberBranchPoint(
    carryBranchPoints(
      atHub,
      stateWith({
        sceneId: 'bab3_1',
        trust: 56,
        bond: 42,
        evidence: ['surat_sandi', 'halaman_buku', 'tiket_gadai'],
        flags: ['kepatihan_selesai', 'loji_selesai', 'tamansari_selesai'],
        tones: { nalar: 4, rasa: 2, nyali: 1, siasat: 2 },
      }),
    ),
  );
  const atBab32 = rememberBranchPoint(
    carryBranchPoints(
      atBab31,
      stateWith({
        sceneId: 'bab3_2',
        trust: 60,
        bond: 45,
        evidence: ['surat_sandi', 'halaman_buku', 'tiket_gadai', 'daftar_imogiri'],
        flags: ['kepatihan_selesai', 'loji_selesai', 'tamansari_selesai', 'dengar_wirakusuma'],
        tones: { nalar: 5, rasa: 2, nyali: 1, siasat: 2 },
      }),
    ),
  );
  assert.ok(atBab32.branchCheckpoints?.bab3_1);
  assert.ok(atBab32.branchCheckpoints?.bab3_2);

  const endingState: GameState = {
    ...atBab32,
    sceneId: 'sidang_putusan',
    endingId: 'adil',
    finalResolve: 'expose',
    presentedEvidence: ['surat_sandi'],
    checkpoint: cleanSnapshot(stateWith({ sceneId: 'sidang_putusan', trust: 60, bond: 45 })),
    hearingCheckpoint: {
      sceneId: 'sidang_bantah_1',
      trust: 60,
      bond: 45,
      evidence: [],
      flags: [],
      tones: createToneCounts(),
    },
  };

  const backToHub = restoreBranchPoint(endingState, 'hub_selidik');
  assert.ok(backToHub, 'Titik cabang Peta Penyelidikan harus dapat dipulihkan.');
  assert.equal(backToHub.sceneId, 'hub_selidik');
  assert.equal(backToHub.trust, 54);
  assert.equal(backToHub.bond, 38);
  assert.deepEqual(backToHub.evidence, ['surat_sandi', 'halaman_buku']);
  assert.deepEqual(backToHub.flags, ['tahu_sekolah_ayu']);
  assert.equal(backToHub.endingId, undefined);
  assert.equal(backToHub.finalResolve, undefined);
  assert.equal(backToHub.presentedEvidence, undefined);
  assert.equal(backToHub.checkpoint, undefined);
  assert.equal(backToHub.hearingCheckpoint, undefined);
  assert.ok(backToHub.branchCheckpoints?.regol);
  assert.ok(backToHub.branchCheckpoints?.hub_selidik);
  assert.equal(backToHub.branchCheckpoints?.bab3_1, undefined, 'Titik cabang sesudahnya harus dibuang.');
  assert.equal(backToHub.branchCheckpoints?.bab3_2, undefined, 'Titik cabang sesudahnya harus dibuang.');

  const backToRegol = restoreBranchPoint(endingState, 'regol');
  assert.ok(backToRegol);
  assert.deepEqual(Object.keys(backToRegol.branchCheckpoints ?? {}), ['regol']);
  assert.equal(restoreBranchPoint(stateWith({ sceneId: 'sidang_putusan' }), 'regol'), null);

  const retryHearing = restoreHearingStart(endingState);
  assert.ok(retryHearing);
  assert.ok(retryHearing.branchCheckpoints?.regol, 'Ulangi bantahan harus mempertahankan titik cabang.');
  assert.ok(retryHearing.branchCheckpoints?.bab3_2);

  const parsed = parseSavedGame(
    JSON.stringify({
      sceneId: 'sidang_putusan',
      trust: 50,
      bond: 30,
      evidence: ['surat_sandi'],
      flags: [],
      branchCheckpoints: {
        regol: {
          sceneId: 'regol',
          trust: 51,
          bond: 33,
          evidence: ['surat_sandi'],
          flags: ['peti_ibunda'],
        },
        hub_selidik: { sceneId: 'bab3_1', trust: 52, bond: 34, evidence: [], flags: [] },
        bab3_1: 'toString',
        bab3_2: { sceneId: '__proto__', trust: 50, bond: 30, evidence: [], flags: [] },
        toString: { sceneId: 'regol', trust: 50, bond: 30, evidence: [], flags: [] },
      },
    }),
  );
  assert.ok(parsed);
  assert.deepEqual(Object.keys(parsed.branchCheckpoints ?? {}), ['regol']);
  assert.equal(parsed.branchCheckpoints?.regol?.trust, 51);
  assert.deepEqual(parsed.branchCheckpoints?.regol?.flags, ['peti_ibunda']);

  const badBranches = parseSavedGame(
    JSON.stringify({ sceneId: 'sidang', branchCheckpoints: [] }),
  );
  assert.ok(badBranches);
  assert.equal(badBranches.branchCheckpoints, undefined);
});

test('keenam belas akhir dan semua varian epilog dapat dicapai', () => {
  assert.equal(ENDING_ORDER.length, 16, 'Cerita harus punya keenam belas akhir.');
  assert.equal(new Set(ENDING_ORDER).size, 16, 'Daftar akhir tidak boleh berisi id ganda.');
  assert.deepEqual(
    Object.keys(ENDINGS).sort(),
    [...ENDING_ORDER].sort(),
    'ENDINGS dan ENDING_ORDER tidak sinkron.',
  );

  for (const id of ENDING_ORDER) {
    const ending = ENDINGS[id];
    const where = `Akhir ${id}`;
    assert.equal(ending.id, id, `${where}: id tidak sama dengan kuncinya.`);
    assert.ok(ending.roman.trim().length > 0, `${where}: angka Romawi kosong.`);
    assert.ok(ending.title.trim().length > 0, `${where}: judul kosong.`);
    assert.ok(ending.kicker.trim().length > 0, `${where}: kicker kosong.`);
    assert.ok(ending.summary.trim().length > 0, `${where}: ringkasan kosong.`);
    assert.ok(ending.verdict.trim().length > 0, `${where}: putusan kosong.`);
    assert.ok(ending.paragraphs.length > 0, `${where}: tidak punya paragraf.`);
    assert.ok(
      ending.paragraphs.every((paragraph) => paragraph.trim().length > 0),
      `${where}: ada paragraf kosong.`,
    );
    assert.ok(exploration.endingCounts[id] > 0, `${where} tidak dapat dicapai dari awal cerita.`);
    assert.ok(exploration.endingSamples[id], `${where} tidak punya contoh keadaan akhir.`);

    (ending.variants ?? []).forEach((variant, variantIndex) => {
      const vw = `${where}, varian ${variantIndex + 1}`;
      assert.ok(variant.paragraphs.length > 0, `${vw}: tidak punya paragraf.`);
      assert.ok(
        variant.paragraphs.every((paragraph) => paragraph.trim().length > 0),
        `${vw}: ada paragraf kosong.`,
      );
      assert.ok(
        exploration.variantSamples.has(`${id}:${variantIndex}`),
        `${vw} tidak pernah aktif pada jalur mana pun.`,
      );
    });
  }

  assert.deepEqual(
    [...exploration.resolveKinds].sort(),
    [...ALL_RESOLVE_KINDS].sort(),
    'Ada keputusan akhir yang tidak dapat dipilih pada jalur mana pun.',
  );
});

test('bukti yang diajukan saat bantahan tercatat tanpa duplikat', () => {
  const first = sceneChoice('sidang_bantah_1', 'Ajukan pemeriksaan brankas');
  const silence = sceneChoice('sidang_bantah_1', 'Berdiam');
  const second = sceneChoice('sidang_bantah_2', 'Bacakan buku setoran dana gelap');
  const start = stateWith({
    sceneId: 'sidang_bantah_1',
    evidence: ['brankas_paksa', 'kunci_rangkap', 'buku_dana_gelap'],
  });

  assert.deepEqual(recordPresentedEvidence(start, first), ['brankas_paksa']);
  assert.deepEqual(recordPresentedEvidence(start, silence), []);

  const afterRoundOne: GameState = { ...start, presentedEvidence: ['brankas_paksa'] };
  assert.deepEqual(recordPresentedEvidence(afterRoundOne, silence), ['brankas_paksa']);

  const roundTwo: GameState = { ...afterRoundOne, sceneId: 'sidang_bantah_2' };
  assert.deepEqual(recordPresentedEvidence(roundTwo, second), ['brankas_paksa', 'buku_dana_gelap']);

  const outsideHearing = stateWith({ sceneId: 'sidang_putusan', presentedEvidence: ['surat_sandi'] });
  assert.deepEqual(recordPresentedEvidence(outsideHearing, first), ['surat_sandi']);

  const repeated: GameState = { ...roundTwo, presentedEvidence: ['brankas_paksa'] };
  const repeatedChoice: Choice = { ...second, requires: { evidence: ['brankas_paksa'] } };
  assert.deepEqual(recordPresentedEvidence(repeated, repeatedChoice), ['brankas_paksa']);
});

test('ringkasan akhir menjelaskan bukti bantahan, keputusan, syarat kurang, dan petunjuk', () => {
  const failedExpose = stateWith({
    sceneId: 'sidang_putusan',
    trust: 20,
    bond: 45,
    evidence: ['surat_sandi', 'brankas_paksa', 'tiket_gadai', 'surat_penarikan', 'slip_van_loenen'],
    flags: [
      'sindunegara_kooperatif',
      'van_loenen_tertipu',
      'baca_surat_ayah',
      'suryalaga_lawan',
      'rencana_sowan',
      'ruang_dikunci',
    ],
    endingId: 'gagal',
    finalResolve: 'expose',
    presentedEvidence: ['brankas_paksa', 'slip_van_loenen'],
  });
  const summary = buildEndingSummary(failedExpose);

  assert.deepEqual(summary.presentedEvidence, ['brankas_paksa', 'slip_van_loenen']);
  assert.deepEqual(
    summary.decisions.map((decision) => decision.topic),
    [
      'Sindunegara',
      'Van Loenen',
      'Surat Wirakusuma',
      'Suryalaga',
      'Wirakusuma di ruang brankas',
      'Sebelum fajar',
      'Putusan akhir',
    ],
  );
  assert.equal(summary.decisions[summary.decisions.length - 1]?.text, 'Membacakan semua bukti dan menuding Wirakusuma.');
  assert.deepEqual(summary.unmetRequirements, [
    'Buku Dana Gelap Loji belum ada di berkas.',
    'Daftar 127 Nama belum ada di berkas.',
    'Bukti di berkas baru 5 dari 6 yang dibutuhkan.',
    'f 50.000 di gudang Beringharjo belum diamankan.',
    'Kepercayaan Sinuhun baru 20, minimal 25.',
  ]);
  assert.ok(summary.missedHints.length > 0);
  assert.ok(summary.missedHints.every((hint) => hint.evidence.every((id) => !failedExpose.evidence.includes(id))));
  assert.deepEqual(
    summary.missedHints.flatMap((hint) => hint.evidence).sort(),
    EVIDENCE_ORDER.filter((id) => !failedExpose.evidence.includes(id)).sort(),
    'Setiap bukti yang terlewat harus punya petunjuk.',
  );
  for (const hint of summary.missedHints) {
    assert.ok(hint.scene.startsWith('Bab '), `Petunjuk "${hint.text}" harus menyebut adegan.`);
    assert.ok(hint.place.length > 0, `Petunjuk "${hint.text}" harus menyebut tempat.`);
  }
  const kunciHint = summary.missedHints.find((hint) => hint.evidence.includes('kunci_rangkap'));
  assert.ok(kunciHint);
  assert.equal(kunciHint.scene, 'Bab 1 · Tidak Ada yang Dijebol');
  assert.equal(kunciHint.place, 'Kraton — Gedhong Kuning');
  const bukuHint = summary.missedHints.find((hint) => hint.evidence.includes('buku_dana_gelap'));
  assert.ok(bukuHint);
  assert.equal(bukuHint.scene, 'Bab 3 · Orang Tua di Ruang Brankas');
  assert.equal(bukuHint.place, 'Kraton — Gedhong Kuning');
  const halamanHint = summary.missedHints.find((hint) => hint.evidence.includes('halaman_buku'));
  assert.ok(halamanHint);
  assert.equal(halamanHint.scene, 'Bab 1 · Perempuan di Bawah Beringin');
  assert.equal(halamanHint.place, 'Kraton — regol utara');
});

test('save lama tanpa catatan bukti bantahan tidak dianggap diam', () => {
  const legacy = stateWith({ endingId: 'gagal', finalResolve: 'expose', evidence: ['surat_sandi'] });
  assert.equal(legacy.presentedEvidence, undefined);
  assert.equal(buildEndingSummary(legacy).presentedEvidence, null);

  const silent = stateWith({ endingId: 'gagal', finalResolve: 'expose', presentedEvidence: [] });
  assert.deepEqual(buildEndingSummary(silent).presentedEvidence, []);
});

test('syarat kurang mengikuti jenis akhir dan sisa bukti', () => {
  const allEvidence = [...EVIDENCE_ORDER];
  const adil = stateWith({
    endingId: 'adil',
    finalResolve: 'expose',
    trust: 50,
    evidence: allEvidence,
    flags: ['uang_50_diselamatkan'],
    presentedEvidence: ['brankas_paksa', 'buku_dana_gelap'],
  });
  const adilSummary = buildEndingSummary(adil);
  assert.deepEqual(adilSummary.unmetRequirements, []);
  assert.deepEqual(adilSummary.missedHints, []);
  assert.deepEqual(adilSummary.presentedEvidence, ['brankas_paksa', 'buku_dana_gelap']);

  const setengah = stateWith({
    endingId: 'setengah',
    finalResolve: 'expose',
    trust: 50,
    evidence: allEvidence.slice(0, 8),
    presentedEvidence: ['brankas_paksa', 'halaman_buku'],
  });
  assert.deepEqual(listUnmetRequirements(setengah), [
    'Buku Dana Gelap Loji belum ada di berkas.',
    'Daftar 127 Nama belum ada di berkas.',
    'f 50.000 di gudang Beringharjo belum diamankan.',
  ]);

  const gagalBargain = stateWith({
    endingId: 'gagal',
    finalResolve: 'bargain',
    trust: 24,
    evidence: allEvidence.slice(0, 4),
  });
  assert.deepEqual(listUnmetRequirements(gagalBargain), [
    'Bukti di berkas baru 4 dari 5 yang dibutuhkan.',
    'Kepercayaan Sinuhun baru 24, minimal 25.',
  ]);

  const salah = stateWith({
    endingId: 'salah',
    evidence: allEvidence.slice(0, 3),
    flags: ['target_suryalaga'],
  });
  assert.equal(inferFinalResolve(salah), 'accuse_suryalaga');
  const salahSummary = buildEndingSummary(salah);
  assert.deepEqual(salahSummary.unmetRequirements, []);
  assert.equal(
    salahSummary.decisions[salahSummary.decisions.length - 1]?.text,
    'Menuding Suryalaga sebagai dalang.',
  );

  const legacyGagal = stateWith({ endingId: 'gagal', evidence: allEvidence.slice(0, 2) });
  assert.deepEqual(listUnmetRequirements(legacyGagal), [
    'Pilihan akhir tidak tercatat pada save lama. Ulangi putusan untuk melihat syarat yang kurang.',
  ]);

  const emptySummary = buildEndingSummary(stateWith());
  assert.deepEqual(
    emptySummary.missedHints.flatMap((hint) => hint.evidence).sort(),
    [...EVIDENCE_ORDER].sort(),
    'Tanpa bukti, semua jenis bukti harus diberi petunjuk.',
  );
  assert.equal(emptySummary.missedHints.length, 10);
  assert.ok(emptySummary.missedHints.every((hint) => hint.scene.length > 0 && hint.place.length > 0));

  const pasar = stateWith({
    endingId: 'pasar',
    finalResolve: 'serahkan_rakyat',
    evidence: allEvidence.slice(0, 9),
  });
  assert.deepEqual(listUnmetRequirements(pasar), []);
  assert.equal(inferFinalResolve(stateWith({ endingId: 'pasar' })), 'serahkan_rakyat');
  const pasarDecisions = buildEndingSummary(pasar).decisions;
  assert.equal(
    pasarDecisions[pasarDecisions.length - 1]?.text,
    'Menyerahkan daftar nama dan buku dana gelap kepada rakyat lewat pasar dan surau.',
  );

  const loji = stateWith({
    endingId: 'loji',
    finalResolve: 'bekerja_loji',
    evidence: allEvidence.slice(0, 5),
  });
  assert.deepEqual(listUnmetRequirements(loji), []);
  assert.equal(inferFinalResolve(stateWith({ endingId: 'loji' })), 'bekerja_loji');

  const imogiri = stateWith({
    endingId: 'imogiri',
    finalResolve: 'kembalikan_tanah',
    evidence: allEvidence.slice(0, 6),
  });
  assert.deepEqual(listUnmetRequirements(imogiri), []);
  assert.equal(inferFinalResolve(stateWith({ endingId: 'imogiri' })), 'kembalikan_tanah');

  const tanganDalem = stateWith({ endingId: 'tangan_dalem', finalResolve: 'bela_wirakusuma' });
  assert.deepEqual(listUnmetRequirements(tanganDalem), []);
  assert.equal(inferFinalResolve(stateWith({ endingId: 'tangan_dalem' })), 'bela_wirakusuma');
  assert.equal(
    buildEndingSummary(tanganDalem).decisions.slice(-1)[0]?.text,
    'Membela Wirakusuma dan menunjukkan bahwa surat bercap merah itu ditulisnya sendiri atas perintah Sinuhun.',
  );

  const namaPertama = stateWith({ endingId: 'nama_pertama', finalResolve: 'akui_leluhur' });
  assert.deepEqual(listUnmetRequirements(namaPertama), []);
  assert.equal(inferFinalResolve(stateWith({ endingId: 'nama_pertama' })), 'akui_leluhur');
  assert.equal(
    buildEndingSummary(namaPertama).decisions.slice(-1)[0]?.text,
    'Mengakui nama keluarga sendiri sebagai nama pertama di daftar Imogiri dan menghadap sebagai ahli waris pemilik tanah.',
  );

  const bukuKedua = stateWith({ endingId: 'buku_kedua', finalResolve: 'bongkar_van_loenen' });
  assert.deepEqual(listUnmetRequirements(bukuKedua), []);
  assert.equal(inferFinalResolve(stateWith({ endingId: 'buku_kedua' })), 'bongkar_van_loenen');
  assert.equal(
    buildEndingSummary(bukuKedua).decisions.slice(-1)[0]?.text,
    'Membongkar buku rekening pribadi Van Loenen dan menunjukkan bahwa dana gelap masuk ke kantongnya sendiri.',
  );

  const sekutuLama = stateWith({ endingId: 'sekutu_lama', finalResolve: 'bongkar_sekutu' });
  assert.deepEqual(listUnmetRequirements(sekutuLama), []);
  assert.equal(inferFinalResolve(stateWith({ endingId: 'sekutu_lama' })), 'bongkar_sekutu');
  assert.equal(
    buildEndingSummary(sekutuLama).decisions.slice(-1)[0]?.text,
    'Membentangkan akta 1879 dan menunjukkan bahwa Wirakusuma serta Van Loenen adalah sekutu sejak awal.',
  );

  const pangeranSetia = stateWith({ endingId: 'pangeran_setia', finalResolve: 'buka_pangeran_setia' });
  assert.deepEqual(listUnmetRequirements(pangeranSetia), []);
  assert.equal(inferFinalResolve(stateWith({ endingId: 'pangeran_setia' })), 'buka_pangeran_setia');
  assert.equal(
    buildEndingSummary(pangeranSetia).decisions.slice(-1)[0]?.text,
    'Menyerahkan berkas kepada Suryalaga dan mengungkap bahwa ambisinya adalah umpan bagi sindikat gula.',
  );

  for (const id of ENDING_ORDER) {
    const sample = exploration.endingSamples[id];
    assert.ok(sample, `Akhir ${id} harus punya contoh keadaan.`);
    const built = buildEndingSummary(sample);
    assert.deepEqual(
      built.missedHints.flatMap((hint) => hint.evidence).sort(),
      EVIDENCE_ORDER.filter((evidenceId) => !sample.evidence.includes(evidenceId)).sort(),
      `Akhir ${id} harus memberi petunjuk untuk setiap bukti yang terlewat.`,
    );
    assert.ok(
      built.missedHints.every((hint) => hint.scene.length > 0 && hint.place.length > 0),
      `Petunjuk akhir ${id} harus menyebut adegan dan tempat.`,
    );
  }
});

test('parsing save memvalidasi pilihan akhir dan bukti bantahan', () => {
  const parsed = parseSavedGame(
    JSON.stringify({
      sceneId: 'sidang_putusan',
      trust: 30,
      bond: 40,
      evidence: ['surat_sandi'],
      flags: [],
      endingId: 'gagal',
      finalResolve: 'expose',
      presentedEvidence: ['brankas_paksa', 'toString', '__proto__', 'brankas_paksa', 5, null],
    }),
  );
  assert.ok(parsed);
  assert.equal(parsed.finalResolve, 'expose');
  assert.deepEqual(parsed.presentedEvidence, ['brankas_paksa']);

  for (const badResolve of ['toString', 'constructor', '__proto__', 'menyerah', 42]) {
    const bad = parseSavedGame(
      JSON.stringify({
        sceneId: 'sidang_putusan',
        trust: 30,
        bond: 40,
        evidence: [],
        flags: [],
        endingId: 'gagal',
        finalResolve: badResolve,
        presentedEvidence: ['constructor', 'kunci_rangkap', '__proto__'],
      }),
    );
    assert.ok(bad);
    assert.equal(bad.finalResolve, undefined, `Pilihan akhir "${badResolve}" tidak boleh diterima.`);
    assert.deepEqual(bad.presentedEvidence, ['kunci_rangkap']);
  }
});

test('parsing save rusak hanya menerima kunci milik objek sendiri', () => {
  assert.equal(parseSavedGame(null), null);
  assert.equal(parseSavedGame(''), null);
  assert.equal(parseSavedGame('{bukan json'), null);
  assert.equal(parseSavedGame('null'), null);
  assert.equal(parseSavedGame('[]'), null);
  assert.equal(parseSavedGame('"adegan"'), null);
  assert.equal(parseSavedGame('{"sceneId":42}'), null);

  for (const inherited of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
    assert.equal(
      parseSavedGame(JSON.stringify({ sceneId: inherited, trust: 70, bond: 40 })),
      null,
      `Adegan "${inherited}" dari prototipe tidak boleh diterima.`,
    );
  }

  const parsed = parseSavedGame(
    JSON.stringify({
      sceneId: 'sidang_putusan',
      trust: 130,
      bond: -5,
      evidence: ['toString', 'constructor', '__proto__', 'surat_sandi', 'peta_gudang', 7, null],
      flags: ['uang_50_diselamatkan', 12, null, '__proto__'],
      endingId: 'toString',
      checkpoint: { sceneId: 'constructor', trust: 10, bond: 10, evidence: ['surat_sandi'], flags: [] },
      hearingCheckpoint: {
        sceneId: '__proto__',
        trust: 10,
        bond: 10,
        evidence: ['surat_sandi'],
        flags: [],
      },
    }),
  );
  assert.ok(parsed, 'Save dengan adegan sah harus tetap dapat dimuat.');
  assert.equal(parsed.sceneId, 'sidang_putusan');
  assert.equal(parsed.trust, 100, 'Kepercayaan di luar batas harus dijepit.');
  assert.equal(parsed.bond, 0, 'Ikatan di luar batas harus dijepit.');
  assert.deepEqual(parsed.evidence, ['surat_sandi', 'peta_gudang']);
  assert.deepEqual(parsed.flags, ['uang_50_diselamatkan', '__proto__']);
  assert.equal(parsed.endingId, undefined, 'Akhir dari prototipe tidak boleh diterima.');
  assert.equal(parsed.checkpoint, undefined, 'Snapshot dengan adegan prototipe harus dibuang.');
  assert.equal(parsed.hearingCheckpoint, undefined, 'Titik pulih dengan adegan prototipe harus dibuang.');

  const withSnapshots = parseSavedGame(
    JSON.stringify({
      sceneId: 'sidang_putusan',
      trust: 55,
      bond: 45,
      evidence: ['surat_sandi'],
      flags: [],
      endingId: 'adil',
      checkpoint: {
        sceneId: 'sidang_putusan',
        trust: 60,
        bond: 50,
        evidence: ['toString', 'surat_sandi', '__proto__'],
        flags: ['bendera', 'constructor'],
      },
      hearingCheckpoint: {
        sceneId: 'sidang_bantah_1',
        trust: 50,
        bond: 40,
        evidence: ['constructor', 'tiket_gadai'],
        flags: [],
      },
    }),
  );
  assert.ok(withSnapshots, 'Save dengan snapshot sah harus dapat dimuat.');
  assert.equal(withSnapshots.endingId, 'adil');
  assert.deepEqual(withSnapshots.checkpoint, {
    sceneId: 'sidang_putusan',
    trust: 60,
    bond: 50,
    evidence: ['surat_sandi'],
    flags: ['bendera', 'constructor'],
    tones: { nalar: 0, rasa: 0, nyali: 0, siasat: 0 },
  });
  assert.deepEqual(withSnapshots.hearingCheckpoint, {
    sceneId: 'sidang_bantah_1',
    trust: 50,
    bond: 40,
    evidence: ['tiket_gadai'],
    flags: [],
    tones: { nalar: 0, rasa: 0, nyali: 0, siasat: 0 },
  });

  const badSnapshots = parseSavedGame(
    JSON.stringify({
      sceneId: 'sidang',
      trust: 50,
      bond: 30,
      evidence: [],
      flags: [],
      checkpoint: [],
      hearingCheckpoint: 'toString',
    }),
  );
  assert.ok(badSnapshots);
  assert.equal(badSnapshots.checkpoint, undefined);
  assert.equal(badSnapshots.hearingCheckpoint, undefined);

  assert.deepEqual(parseUnlockedEndings(null), []);
  assert.deepEqual(parseUnlockedEndings('{bukan json'), []);
  assert.deepEqual(parseUnlockedEndings('{"0":"adil"}'), []);
  assert.deepEqual(
    parseUnlockedEndings(
      JSON.stringify(['toString', 'constructor', '__proto__', 'adil', 'kompromi', 9, null]),
    ),
    ['adil', 'kompromi'],
  );
});

test('parsing save membuang duplikat evidence dan flags di state dan snapshot', () => {
  const parsed = parseSavedGame(
    JSON.stringify({
      sceneId: 'sidang_putusan',
      trust: 50,
      bond: 30,
      evidence: ['surat_sandi', 'peta_gudang', 'surat_sandi', 'tiket_gadai', 'peta_gudang'],
      flags: ['uang_50_diselamatkan', 'warni_teman', 'uang_50_diselamatkan'],
      checkpoint: {
        sceneId: 'sidang_putusan',
        trust: 40,
        bond: 20,
        evidence: ['surat_sandi', 'surat_sandi', 'brankas_paksa', 'brankas_paksa'],
        flags: ['peti_ibunda', 'peti_ibunda', 'warni_teman'],
      },
      hearingCheckpoint: {
        sceneId: 'sidang_bantah_1',
        trust: 35,
        bond: 25,
        evidence: ['kunci_rangkap', 'kunci_rangkap', 'surat_sandi'],
        flags: ['baca_surat_ayah', 'baca_surat_ayah'],
      },
    }),
  );
  assert.ok(parsed);
  assert.deepEqual(parsed.evidence, ['surat_sandi', 'peta_gudang', 'tiket_gadai']);
  assert.deepEqual(parsed.flags, ['uang_50_diselamatkan', 'warni_teman']);
  assert.deepEqual(parsed.checkpoint?.evidence, ['surat_sandi', 'brankas_paksa']);
  assert.deepEqual(parsed.checkpoint?.flags, ['peti_ibunda', 'warni_teman']);
  assert.deepEqual(parsed.hearingCheckpoint?.evidence, ['kunci_rangkap', 'surat_sandi']);
  assert.deepEqual(parsed.hearingCheckpoint?.flags, ['baca_surat_ayah']);
});

test('resolveEnding memilih akhir sesuai kekuatan berkas', () => {
  const strongEvidence: EvidenceId[] = [
    'surat_sandi',
    'brankas_paksa',
    'kunci_rangkap',
    'halaman_buku',
    'tiket_gadai',
    'surat_penarikan',
    'slip_van_loenen',
    'konsep_kontrak',
    'daftar_imogiri',
    'buku_dana_gelap',
    'peta_gudang',
  ];

  const exposeStrong = stateWith({
    evidence: strongEvidence,
    flags: ['uang_50_diselamatkan'],
    trust: 50,
  });
  assert.deepEqual(resolveEnding(exposeStrong, 'expose'), { endingId: 'adil', extraFlags: [] });
  assert.deepEqual(resolveEnding(stateWith({ evidence: strongEvidence, trust: 50 }), 'expose'), {
    endingId: 'setengah',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding({ ...exposeStrong, trust: 24 }, 'expose'), {
    endingId: 'gagal',
    extraFlags: [],
  });
  assert.deepEqual(
    resolveEnding(
      stateWith({ evidence: strongEvidence.slice(0, 5), flags: ['uang_50_diselamatkan'], trust: 50 }),
      'expose',
    ),
    { endingId: 'gagal', extraFlags: [] },
  );

  assert.deepEqual(resolveEnding(stateWith({ evidence: strongEvidence.slice(0, 5), trust: 50 }), 'bargain'), {
    endingId: 'kompromi',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith({ evidence: strongEvidence.slice(0, 4), trust: 50 }), 'bargain'), {
    endingId: 'gagal',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith({ evidence: strongEvidence.slice(0, 5), trust: 24 }), 'bargain'), {
    endingId: 'gagal',
    extraFlags: [],
  });

  assert.deepEqual(resolveEnding(stateWith(), 'flee'), { endingId: 'dendam', extraFlags: [] });
  assert.deepEqual(resolveEnding(stateWith(), 'accuse_suryalaga'), {
    endingId: 'salah',
    extraFlags: ['target_suryalaga'],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'sacrifice_sindunegara'), {
    endingId: 'salah',
    extraFlags: ['target_sindunegara'],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'serahkan_patih'), { endingId: 'adat', extraFlags: [] });
  assert.deepEqual(resolveEnding(stateWith(), 'dukung_suryalaga'), {
    endingId: 'pangeran',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'serahkan_rakyat'), {
    endingId: 'pasar',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'bekerja_loji'), {
    endingId: 'loji',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'kembalikan_tanah'), {
    endingId: 'imogiri',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'bela_wirakusuma'), {
    endingId: 'tangan_dalem',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'akui_leluhur'), {
    endingId: 'nama_pertama',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'bongkar_van_loenen'), {
    endingId: 'buku_kedua',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'bongkar_sekutu'), {
    endingId: 'sekutu_lama',
    extraFlags: [],
  });
  assert.deepEqual(resolveEnding(stateWith(), 'buka_pangeran_setia'), {
    endingId: 'pangeran_setia',
    extraFlags: [],
  });
});

test('cerita sela baru terjangkau dan tidak mengubah syarat akhir', () => {
  const sela: SceneId[] = [
    'sela_garebeg',
    'sela_pasar',
    'sela_tamansari',
    'sela_kemat',
    'sela_ibunda',
    'sela_tulisan',
    'sela_loji',
    'sela_kauman',
    'sela_akta',
    'sela_pangeran',
  ];
  for (const id of sela) {
    assert.ok(exploration.scenes.has(id), `Adegan ${id} harus dapat dijangkau.`);
    assert.ok(SCENES[id].title.startsWith('Cerita Sela:'), `Adegan ${id} harus berjudul Cerita Sela.`);
    assert.ok(SCENES[id].paragraphs.length >= 3, `Adegan ${id} harus punya beberapa paragraf.`);
  }

  const bab3 = SCENES.bab3_2;
  const kemat = bab3.choices?.find((choice) => choice.next === 'sela_kemat');
  const flag = kemat?.hideWhenFlag;
  assert.ok(kemat, 'Pilihan cerita sela Kemat harus ada di bab3_2.');
  assert.ok(flag, 'Pilihan cerita sela Kemat harus punya hideWhenFlag.');
  assert.ok(getVisibleChoices(bab3, stateWith()).includes(kemat));
  assert.ok(
    !getVisibleChoices(bab3, stateWith({ flags: [flag] })).includes(kemat),
    'Pilihan cerita sela Kemat harus tersembunyi setelah diceritakan.',
  );
});

test('cerita sela meninggalkan akibat di sidang, putusan, dan epilog', () => {
  const selaFlags: Array<[SceneId, string]> = [
    ['sela_ibunda', 'peti_ibunda'],
    ['sela_garebeg', 'dengar_gamelan'],
    ['sela_sekolah', 'tahu_sekolah_ayu'],
    ['sela_tulisan', 'ingat_tujuh'],
    ['sela_akta', 'tahu_akta_1879'],
    ['sela_pangeran', 'tahu_pangeran_setia'],
  ];
  const selaFlagNames = new Set(selaFlags.map(([, flag]) => flag));
  const allSela: SceneId[] = [
    'sela_ibunda',
    'sela_garebeg',
    'sela_sekolah',
    'sela_warung',
    'sela_pasar',
    'sela_kauman',
    'sela_loji',
    'sela_imogiri',
    'sela_tamansari',
    'sela_kemat',
    'sela_tulisan',
    'sela_akta',
    'sela_pangeran',
  ];
  for (const id of allSela) {
    assert.ok(exploration.scenes.has(id), `Cerita sela ${id} harus dapat dijangkau.`);
  }

  const sidangBranchFlags = new Set(
    (SCENES.sidang.branches ?? []).flatMap((branch) => branch.when.flags ?? []),
  );
  const verdictChoices = SCENES.sidang_putusan.choices ?? [];
  const verdictChoiceFlags = new Set(
    verdictChoices.flatMap((choice) => [
      ...(choice.requires?.flags ?? []),
      ...(choice.requires?.anyFlags ?? []),
    ]),
  );
  const endingVariants = ENDING_ORDER.flatMap((id) =>
    (ENDINGS[id].variants ?? []).map((variant) => ({ id, when: variant.when })),
  );
  const endingVariantFlags = new Set(
    endingVariants.flatMap(({ when }) => [...(when.flags ?? []), ...(when.notFlags ?? [])]),
  );

  for (const [sceneId, flag] of selaFlags) {
    const exits =
      SCENES[sceneId].choices?.filter((choice) => choice.effects?.flags?.includes(flag)) ?? [];
    assert.ok(exits.length > 0, `Cerita sela ${sceneId} harus memberi penanda ${flag}.`);
    assert.ok(
      sidangBranchFlags.has(flag) || verdictChoiceFlags.has(flag) || endingVariantFlags.has(flag),
      `Penanda ${flag} dari ${sceneId} harus memengaruhi dialog sidang, pilihan putusan, atau epilog.`,
    );

    const base = stateWith({ evidence: ['daftar_imogiri'] });
    for (const kind of ALL_RESOLVE_KINDS) {
      assert.deepEqual(
        resolveEnding({ ...base, flags: [flag] }, kind),
        resolveEnding(base, kind),
        `Penanda ${flag} tidak boleh mengubah hasil keputusan ${kind}.`,
      );
    }
  }

  const lojiSide = { flags: ['loji_selesai'], notFlags: ['warni_teman'] };
  const tamansariSide = {
    flags: ['tamansari_selesai'],
    notFlags: ['suryalaga_sekutu', 'suryalaga_lawan', 'suryalaga_diamati'],
  };
  assert.ok(
    endingVariants.some(({ id, when }) => id === 'setengah' && JSON.stringify(when) === JSON.stringify(lojiSide)),
    'Kabar dari seberang Loji harus mengubah epilog setengah.',
  );
  assert.ok(
    endingVariants.some(({ id, when }) => id === 'loji' && JSON.stringify(when) === JSON.stringify(lojiSide)),
    'Kabar dari seberang Loji harus mengubah epilog Loji.',
  );
  assert.ok(
    endingVariants.some(({ id, when }) => id === 'adat' && JSON.stringify(when) === JSON.stringify(tamansariSide)),
    'Perjalanan Tamansari harus mengubah epilog adat.',
  );
  assert.ok(
    endingVariants.some(({ id, when }) => id === 'pasar' && JSON.stringify(when) === JSON.stringify(lojiSide)),
    'Jaringan seberang Loji harus mengubah epilog pasar.',
  );
  assert.ok(
    endingVariants.some(({ id, when }) => id === 'gagal' && JSON.stringify(when) === JSON.stringify(lojiSide)),
    'Jaringan seberang Loji harus mengubah epilog gagal.',
  );
  assert.ok(
    endingVariants.some(({ id, when }) => id === 'imogiri' && JSON.stringify(when) === JSON.stringify(tamansariSide)),
    'Perjalanan Tamansari harus mengubah epilog Imogiri.',
  );

  const warungExit = sceneChoice('sela_warung', 'Kembali ke meja carik');
  assert.ok(warungExit.effects?.flags?.includes('loji_selesai'));
  assert.ok(!warungExit.effects?.flags?.includes('warni_teman'));
  assert.ok(matchCondition(lojiSide, stateWith({ flags: ['loji_selesai'] })));
  assert.ok(!matchCondition(lojiSide, stateWith({ flags: ['loji_selesai', 'warni_teman'] })));

  const tamansariExit = sceneChoice('sela_tamansari', 'Naik kembali ke permukaan');
  assert.ok(tamansariExit.effects?.flags?.includes('tamansari_selesai'));
  assert.ok(matchCondition(tamansariSide, stateWith({ flags: ['tamansari_selesai'] })));
  assert.ok(!matchCondition(tamansariSide, stateWith({ flags: ['tamansari_selesai', 'suryalaga_sekutu'] })));

  assert.ok(
    getChoiceLockReason(
      sceneChoice('sidang_putusan', 'jaringan Pasar Gedhe'),
      stateWith({ evidence: ['daftar_imogiri'], flags: ['loji_selesai'] }),
    ) === null,
    'Jaringan Pasar Gedhe dan Kauman harus terbuka setelah sela seberang Loji.',
  );
  assert.ok(
    getChoiceLockReason(
      sceneChoice('sidang_putusan', 'jaringan Pasar Gedhe'),
      stateWith({ evidence: ['daftar_imogiri'], flags: ['loji_selesai', 'warni_teman'] }),
    ) !== null,
    'Jaringan Pasar Gedhe tidak terbuka bila kau memilih jalur Rara Warni.',
  );

  assert.deepEqual(
    sidangBranchFlags,
    new Set([
      'peti_ibunda',
      'tahu_sekolah_ayu',
      'dengar_gamelan',
      'ingat_tujuh',
      'kemat_bercerita',
      'tahu_akta_1879',
      'tahu_pangeran_setia',
    ]),
    'Dialog sidang harus memakai penanda sela yang ditentukan.',
  );

  const aktaDialog = (SCENES.sidang.branches ?? []).find((branch) =>
    branch.when.flags?.includes('tahu_akta_1879'),
  );
  assert.ok(
    aktaDialog?.paragraphs.some((paragraph) => paragraph.includes('1879')),
    'Dialog sidang harus menyebut akta 1879 dari cerita sela arsip Kepatihan.',
  );
  const pangeranDialog = (SCENES.sidang.branches ?? []).find((branch) =>
    branch.when.flags?.includes('tahu_pangeran_setia'),
  );
  assert.ok(
    pangeranDialog?.paragraphs.some((paragraph) => paragraph.includes('umpan')),
    'Dialog sidang harus memakai rahasia umpan Suryalaga dari cerita sela Tamansari.',
  );

  const pasarChoice = sceneChoice('sidang_putusan', 'jaringan Pasar Gedhe');
  assert.equal(pasarChoice.resolve, 'serahkan_rakyat');
  assert.deepEqual(pasarChoice.requires, {
    evidence: ['daftar_imogiri'],
    flags: ['loji_selesai'],
    notFlags: ['warni_teman'],
  });
  assert.ok(getChoiceLockReason(pasarChoice, stateWith({ evidence: ['daftar_imogiri'] })));

  const warniChoice = sceneChoice('sidang_putusan', 'Minta Rara Warni');
  assert.equal(warniChoice.resolve, 'bongkar_van_loenen');
  assert.deepEqual(warniChoice.requires, { evidence: ['buku_dana_gelap'], flags: ['warni_teman'] });
  assert.ok(getChoiceLockReason(warniChoice, stateWith({ evidence: ['buku_dana_gelap'] })));
  assert.equal(
    getChoiceLockReason(
      warniChoice,
      stateWith({ evidence: ['buku_dana_gelap'], flags: ['warni_teman'] }),
    ),
    null,
  );

  const selaVariantCount = endingVariants.filter(({ when }) => {
    const flags = [...(when.flags ?? []), ...(when.notFlags ?? [])];
    return flags.some(
      (flag) =>
        selaFlagNames.has(flag) ||
        flag === 'warni_teman' ||
        flag === 'loji_selesai' ||
        flag === 'tamansari_selesai',
    );
  }).length;
  assert.equal(selaVariantCount, 13, 'Varian epilog harus memakai penanda cerita sela yang ditentukan.');
});

test('arsip akhir menampilkan teka-teki tersegel setelah tiga akhir terbuka', () => {
  assert.equal(ENDING_HINT_THRESHOLD, 3, 'Petunjuk arsip harus terbuka setelah tiga akhir.');
  assert.deepEqual(
    Object.keys(ENDING_HINTS).sort(),
    [...ENDING_ORDER].sort(),
    'Setiap akhir harus punya satu teka-teki petunjuk.',
  );

  for (const id of ENDING_ORDER) {
    const hint = ENDING_HINTS[id];
    assert.ok(hint.trim().length >= 30, `Petunjuk akhir ${id} terlalu pendek.`);
    assert.ok(!hint.includes(ENDINGS[id].title), `Petunjuk akhir ${id} tidak boleh membocorkan judulnya.`);
    for (const count of [0, 1, ENDING_HINT_THRESHOLD - 1]) {
      assert.equal(
        getEndingHint(id, count),
        null,
        `Petunjuk akhir ${id} belum boleh tampil setelah ${count} akhir terbuka.`,
      );
    }
    for (const count of [ENDING_HINT_THRESHOLD, ENDING_HINT_THRESHOLD + 1, ENDING_ORDER.length]) {
      assert.equal(
        getEndingHint(id, count),
        hint,
        `Petunjuk akhir ${id} harus tampil setelah ${count} akhir terbuka.`,
      );
    }
  }
});

test('catatan perjalanan menyusun pilihan tersimpan menurut babak', () => {
  assert.deepEqual(listJourneyEntries(stateWith()), [], 'Tanpa pilihan, catatan perjalanan kosong.');

  const journey = listJourneyEntries(
    stateWith({
      flags: [
        'uang_50_diselamatkan',
        'ingat_tujuh',
        'van_loenen_ditolak',
        'kemat_bercerita',
        'baca_surat_ayah',
        'peti_ibunda',
      ],
    }),
  );
  assert.deepEqual(
    journey.map((entry) => entry.chapter),
    ['Bab I', 'Bab II', 'Bab II', 'Bab III', 'Bab III', 'Bab III'],
    'Catatan perjalanan harus urut babak, bukan urut bendera.',
  );
  assert.deepEqual(
    journey.map((entry) => entry.text),
    [
      'Membuka peti kayu ibunda dan membawa kertas tua.',
      'Menolak tawaran Van Loenen dengan sopan.',
      'Membuka surat Wirakusuma bersama Ayu.',
      'Mendengar pengakuan Kemat di lorong.',
      'Mengenali tulisan tangan angka tujuh pada surat bercap merah.',
      'Memerintahkan Kemat menggerebek gudang beras Beringharjo.',
    ],
  );

  const choices = [
    ['baca_surat_ayah', 'surat_di_ayu', 'surat_ditolak'],
    ['suryalaga_sekutu', 'suryalaga_lawan', 'suryalaga_diamati'],
    ['tangkap_awal', 'dengar_wirakusuma', 'rencana_sowan'],
  ];
  for (const group of choices) {
    const seen = group.map((flag) => listJourneyEntries(stateWith({ flags: [flag] })));
    for (const entries of seen) {
      assert.equal(entries.length, 1, `Satu pilihan harus menjadi satu langkah: ${JSON.stringify(entries)}`);
    }
    assert.equal(
      new Set(seen.map((entries) => entries[0].text)).size,
      group.length,
      'Pilihan yang berbeda harus punya catatan yang berbeda.',
    );
  }

  assert.equal(
    listJourneyEntries(
      stateWith({ flags: ['van_loenen_tertipu', 'suryalaga_dituduh'] }),
    )[0].text,
    'Membocorkan nama Suryalaga kepada Van Loenen.',
  );
  assert.equal(
    listJourneyEntries(stateWith({ flags: ['van_loenen_tertipu'] }))[0].text,
    'Berpura-pura tertarik pada tawaran Van Loenen.',
  );
  assert.equal(
    listJourneyEntries(stateWith({ flags: ['loji_selesai'] }))[0].text,
    'Mengamati pasar, warung, atau surau di sekitar Loji Kebon.',
  );
  assert.equal(
    listJourneyEntries(stateWith({ flags: ['loji_selesai', 'warni_teman'] }))[0].text,
    'Mendapat kepercayaan Rara Warni di Loji Kebon.',
  );
  assert.equal(
    listJourneyEntries(stateWith({ flags: ['tamansari_selesai', 'suryalaga_sekutu'] }))[0].text,
    'Menerima Suryalaga sebagai sekutu.',
  );

  for (const flag of ['peti_ibunda', 'tahu_ayu', 'dengar_gamelan', 'tahu_sekolah_ayu', 'sindunegara_kooperatif', 'kepatihan_selesai', 'baca_surat_ayah', 'suryalaga_lawan', 'tamansari_selesai', 'dengar_wirakusuma', 'kemat_bercerita', 'ingat_tujuh', 'ayu_bersaksi', 'ruang_dikunci']) {
    const saved = parseSavedGame(JSON.stringify(stateWith({ flags: [flag] })));
    assert.ok(saved, `Simpanan dengan bendera ${flag} harus bisa dibaca.`);
    assert.deepEqual(listJourneyEntries(saved), listJourneyEntries(stateWith({ flags: [flag] })));
  }
});

test('watak Wira dihitung dari gaya pilihan dan memengaruhi sidang, reaksi, serta epilog', () => {
  assert.deepEqual(TONE_ORDER, ['nalar', 'rasa', 'nyali', 'siasat']);
  assert.equal(getWatak(stateWith()), null, 'Tanpa pilihan, watak belum terbentuk.');
  assert.equal(getToneTotal(createToneCounts()), 0);

  const empty = createToneCounts();
  const counts = recordTone(recordTone(recordTone(empty, 'nalar'), 'siasat'), 'nalar');
  assert.deepEqual(empty, createToneCounts(), 'recordTone tidak boleh mengubah hitungan lama.');
  assert.deepEqual(counts, { nalar: 2, rasa: 0, nyali: 0, siasat: 1 });
  assert.equal(getToneTotal(counts), 3);
  assert.equal(getWatak({ tones: counts }), 'nalar');
  assert.equal(
    getWatak({ tones: { nalar: 1, rasa: 0, nyali: 0, siasat: 1 } }),
    'nalar',
    'Bila seri, urutan nada tetap dipakai.',
  );

  for (const tone of TONE_ORDER) {
    const only = { ...createToneCounts(), [tone]: 3 } as Record<string, number>;
    const state = stateWith({ tones: only as unknown as GameState['tones'] });
    assert.equal(getWatak(state), tone);
    assert.ok(matchCondition({ tone }, state), `Kondisi nada ${tone} harus cocok.`);
    assert.ok(!matchCondition({ tone }, stateWith()), 'Kondisi nada tidak cocok tanpa pilihan.');
  }
  assert.ok(
    !matchCondition(
      { tone: 'rasa' },
      stateWith({ tones: { nalar: 3, rasa: 2, nyali: 1, siasat: 0 } }),
    ),
  );

  const reactionScenes: SceneId[] = [
    'sidang',
    'sidang_bantah_1',
    'sidang_bantah_2',
    'srimanganti_jawab',
    'bab3_2',
  ];
  for (const sceneId of reactionScenes) {
    const branches = SCENES[sceneId].branches ?? [];
    for (const tone of TONE_ORDER) {
      assert.ok(
        branches.some((branch) => branch.when.tone === tone),
        `Adegan ${sceneId} harus punya reaksi untuk watak ${tone}.`,
      );
    }
  }
  for (const tone of TONE_ORDER) {
    const branch = SCENES.sidang.branches?.find((item) => item.when.tone === tone);
    const text = branch?.paragraphs.join(' ') ?? '';
    assert.match(text, /Ayu/, `Dialog sidang watak ${tone} harus menyebut reaksi Ayu.`);
    assert.match(text, /Sinuhun/, `Dialog sidang watak ${tone} harus menyebut reaksi Sinuhun.`);
  }

  assert.deepEqual(Object.keys(WATAK_EPILOGUES).sort(), [...TONE_ORDER].sort());
  assert.equal(new Set(TONE_ORDER.map((tone) => WATAK_EPILOGUES[tone])).size, 4);
  for (const tone of TONE_ORDER) {
    assert.ok(WATAK_EPILOGUES[tone].trim().length > 0, `Epilog watak ${tone} kosong.`);
    const state = stateWith({ tones: { ...createToneCounts(), [tone]: 2 } });
    assert.deepEqual(getWatakEpilogue(state), { tone, text: WATAK_EPILOGUES[tone] });
  }
  assert.equal(getWatakEpilogue(stateWith()), null);

  const withTones = stateWith({
    sceneId: 'sidang_bantah_1',
    tones: { nalar: 2, rasa: 1, nyali: 0, siasat: 0 },
  });
  const snapshot = cleanSnapshot(withTones);
  assert.deepEqual(snapshot.tones, withTones.tones);
  snapshot.tones.nalar = 99;
  assert.equal(withTones.tones.nalar, 2, 'Snapshot tidak boleh berbagi objek hitungan nada.');
  const remembered = rememberHearingStart(withTones);
  assert.deepEqual(remembered.hearingCheckpoint?.tones, withTones.tones);
  const restored = restoreHearingStart({
    ...withTones,
    sceneId: 'sidang_putusan',
    hearingCheckpoint: remembered.hearingCheckpoint,
  });
  assert.deepEqual(restored?.tones, withTones.tones);
  assert.deepEqual(restored?.hearingCheckpoint?.tones, withTones.tones);

  const parsed = parseSavedGame(
    JSON.stringify({
      sceneId: 'sidang',
      trust: 50,
      bond: 30,
      evidence: [],
      flags: [],
      tones: { nalar: 3, rasa: -2, nyali: 'x', siasat: 1.9 },
      checkpoint: {
        sceneId: 'sidang',
        trust: 50,
        bond: 30,
        evidence: [],
        flags: [],
        tones: { rasa: 2 },
      },
    }),
  );
  assert.ok(parsed);
  assert.deepEqual(parsed.tones, { nalar: 3, rasa: 0, nyali: 0, siasat: 1 });
  assert.deepEqual(parsed.checkpoint?.tones, { nalar: 0, rasa: 2, nyali: 0, siasat: 0 });
  const huge = parseSavedGame(
    JSON.stringify({
      sceneId: 'sidang',
      trust: 50,
      bond: 30,
      evidence: [],
      flags: [],
      tones: { nalar: 1e300, rasa: 0, nyali: 5, siasat: -5 },
    }),
  );
  assert.ok(huge);
  assert.deepEqual(
    huge.tones,
    { nalar: 999, rasa: 0, nyali: 5, siasat: 0 },
    'Hitungan nada dari save harus dijepit ke batas atas.',
  );
  const legacy = parseSavedGame(
    JSON.stringify({ sceneId: 'sidang', trust: 50, bond: 30, evidence: [], flags: [] }),
  );
  assert.ok(legacy, 'Save lama tanpa hitungan nada harus tetap bisa dimuat.');
  assert.deepEqual(legacy.tones, createToneCounts());
});

test('medali carik diberikan dari pilihan penting dan akhir yang terbuka', () => {
  assert.deepEqual(
    Object.keys(MEDALS).sort(),
    [...MEDAL_ORDER].sort(),
    'MEDALS dan MEDAL_ORDER tidak sinkron.',
  );
  assert.equal(new Set(MEDAL_ORDER).size, MEDAL_ORDER.length, 'Daftar medali tidak boleh berisi id ganda.');
  assert.equal(MEDAL_ORDER.length, 17, 'Arsip medali harus punya sepuluh medali pilihan dan tujuh medali akhir.');

  const kinds = new Set(['pilihan', 'akhir']);
  for (const id of MEDAL_ORDER) {
    const medal = MEDALS[id];
    assert.equal(medal.id, id);
    assert.ok(kinds.has(medal.kind), `Jenis medali ${id} tidak dikenal.`);
    assert.ok(medal.title.trim().length > 0, `Medali ${id} harus punya judul.`);
    assert.ok(medal.description.trim().length >= 20, `Medali ${id} harus punya keterangan.`);
    assert.ok(medal.hint.trim().length >= 20, `Medali ${id} harus punya petunjuk.`);
    assert.ok(
      Boolean(medal.flags?.length || medal.endings?.length || medal.minEndings !== undefined),
      `Medali ${id} harus punya syarat.`,
    );
    if (medal.kind === 'pilihan') {
      assert.ok(medal.flags?.length, `Medali pilihan ${id} harus memakai bendera.`);
      for (const flag of medal.flags ?? []) {
        assert.ok(KNOWN_FLAGS.has(flag), `Medali ${id} memakai bendera tak dikenal: ${flag}.`);
      }
      assert.ok(!getEarnedMedals({ flags: [], unlocked: [] }).includes(id));
      assert.ok(getEarnedMedals({ flags: medal.flags ?? [], unlocked: [] }).includes(id));
    } else {
      for (const ending of medal.endings ?? []) {
        assert.ok(ENDING_ORDER.includes(ending), `Medali ${id} memakai akhir tak dikenal: ${ending}.`);
      }
      if (medal.minEndings !== undefined) {
        assert.ok(medal.minEndings >= 1 && medal.minEndings <= ENDING_ORDER.length);
        assert.ok(
          !getEarnedMedals({
            flags: [],
            unlocked: ENDING_ORDER.slice(0, medal.minEndings - 1),
          }).includes(id),
        );
        assert.ok(
          getEarnedMedals({
            flags: [],
            unlocked: ENDING_ORDER.slice(0, medal.minEndings),
          }).includes(id),
        );
      }
      if (medal.endings?.length) {
        assert.ok(getEarnedMedals({ flags: [], unlocked: medal.endings }).includes(id));
        assert.ok(!getEarnedMedals({ flags: [], unlocked: [] }).includes(id));
      }
    }
  }

  assert.deepEqual(getEarnedMedals({ flags: [], unlocked: [] }), []);
  assert.deepEqual(
    getEarnedMedals({ flags: [...KNOWN_FLAGS], unlocked: ENDING_ORDER }),
    MEDAL_ORDER,
    'Semua medali harus terbuka bila semua pilihan dan akhir sudah tercapai.',
  );

  const limaTwist: EndingId[] = [
    'tangan_dalem',
    'nama_pertama',
    'buku_kedua',
    'sekutu_lama',
    'pangeran_setia',
  ];
  assert.ok(
    !getEarnedMedals({ flags: [], unlocked: limaTwist.slice(0, 4) }).includes('lima_kejutan'),
    'Medali Lima Kejutan belum boleh didapat bila satu akhir twist belum terbuka.',
  );
  assert.ok(
    getEarnedMedals({ flags: [], unlocked: limaTwist }).includes('lima_kejutan'),
    'Medali Lima Kejutan harus didapat setelah kelima akhir twist terbuka.',
  );

  assert.deepEqual(
    mergeMedals(['peti_ibunda'], ['segel_pertama', 'peti_ibunda']),
    ['peti_ibunda', 'segel_pertama'],
    'Penggabungan medali harus menjaga urutan dan tidak menggandakan.',
  );
  assert.deepEqual(mergeMedals([], []), []);

  assert.deepEqual(
    parseMedals(
      JSON.stringify([
        'segel_pertama',
        'tidak_ada',
        12,
        null,
        'segel_pertama',
        'tiga_kejutan',
        'lima_kejutan',
      ]),
    ),
    ['segel_pertama', 'tiga_kejutan', 'lima_kejutan'],
  );
  assert.deepEqual(parseMedals(null), []);
  assert.deepEqual(parseMedals('bukan json'), []);
  assert.deepEqual(parseMedals(JSON.stringify({ a: 1 })), []);
});

test('pengaturan tampilan baca membaca pilihan valid dan kembali ke bawaan', () => {
  assert.deepEqual(parseReadingSettings(null), DEFAULT_READING_SETTINGS);
  assert.deepEqual(parseReadingSettings('bukan json'), DEFAULT_READING_SETTINGS);
  assert.deepEqual(parseReadingSettings('[]'), DEFAULT_READING_SETTINGS);
  assert.deepEqual(
    parseReadingSettings(JSON.stringify({ fontSize: 130, columnWidth: 56, lineHeight: 2 })),
    { fontSize: 130, columnWidth: 56, lineHeight: 2 },
  );
  assert.deepEqual(
    parseReadingSettings(JSON.stringify({ fontSize: 115, columnWidth: 80, lineHeight: 1.5 })),
    { fontSize: 115, columnWidth: 80, lineHeight: 1.5 },
  );
  assert.deepEqual(
    parseReadingSettings(JSON.stringify({ fontSize: 999, columnWidth: 'lebar', lineHeight: 0 })),
    DEFAULT_READING_SETTINGS,
  );
  assert.deepEqual(
    parseReadingSettings(JSON.stringify({ fontSize: 130, columnWidth: 56 })),
    { ...DEFAULT_READING_SETTINGS, fontSize: 130, columnWidth: 56 },
  );
  assert.equal(READING_FONT_OPTIONS[0].value, 90);
  assert.equal(READING_WIDTH_OPTIONS[READING_WIDTH_OPTIONS.length - 1].value, 80);
  assert.equal(READING_LINE_OPTIONS[READING_LINE_OPTIONS.length - 1].value, 2);
});

test('cadangan simpan mengekspor dan memulihkan cerita, akhir, serta medali', () => {
  const initial = createInitialState();
  const state: GameState = {
    ...initial,
    sceneId: 'regol',
    trust: 63,
    bond: 41,
    evidence: ['surat_sandi'],
    flags: ['tahu_sekolah_ayu'],
    tones: { ...initial.tones, nalar: 2, rasa: 1 },
  };
  const json = exportProgressBackup(
    state,
    ['adil', 'kompromi'],
    ['segel_pertama'],
    new Date('2026-12-28T03:00:00Z'),
  );
  const exported = JSON.parse(json);
  assert.equal(exported.format, 'serat-sandi-backup');
  assert.equal(exported.version, 1);
  assert.equal(exported.exportedAt, '2026-12-28T03:00:00.000Z');

  const backup = parseProgressBackup(json);
  assert.ok(backup, 'Cadangan yang baru diekspor harus bisa dibaca kembali.');
  assert.deepEqual(backup.state, state);
  assert.deepEqual(backup.unlocked, ['adil', 'kompromi']);
  assert.deepEqual(backup.medals, ['segel_pertama']);

  const collectionOnly = parseProgressBackup(
    exportProgressBackup(null, ['adil', 'adil'], ['segel_pertama', 'segel_pertama']),
  );
  assert.ok(collectionOnly);
  assert.equal(collectionOnly.state, null, 'Cadangan tanpa cerita berjalan tetap sah.');
  assert.deepEqual(collectionOnly.unlocked, ['adil']);
  assert.deepEqual(collectionOnly.medals, ['segel_pertama']);

  const filtered = parseProgressBackup(
    JSON.stringify({
      format: 'serat-sandi-backup',
      version: 1,
      save: null,
      unlocked: ['adil', 'tidak_ada', 'adil', 7],
      medals: ['segel_pertama', 'bukan_medali', 'segel_pertama'],
    }),
  );
  assert.deepEqual(
    filtered,
    { state: null, unlocked: ['adil'], medals: ['segel_pertama'] },
    'Id asing dan duplikat harus dibuang tanpa menolak berkas.',
  );

  assert.equal(parseProgressBackup(''), null);
  assert.equal(parseProgressBackup('bukan json'), null);
  assert.equal(parseProgressBackup('[]'), null);
  assert.equal(parseProgressBackup('null'), null);
  assert.equal(parseProgressBackup(JSON.stringify({ format: 'lain', version: 1 })), null);
  assert.equal(
    parseProgressBackup(JSON.stringify({ format: 'serat-sandi-backup', version: 2 })),
    null,
    'Versi cadangan yang belum dikenal harus ditolak.',
  );
  assert.equal(
    parseProgressBackup(
      JSON.stringify({ format: 'serat-sandi-backup', version: 1, save: { sceneId: 'tidak_ada' } }),
    ),
    null,
    'Cerita rusak di dalam cadangan harus menolak seluruh berkas.',
  );
  assert.equal(
    parseProgressBackup(
      JSON.stringify({ format: 'serat-sandi-backup', version: 1, save: { sceneId: 'toString' } }),
    ),
    null,
  );
  assert.equal(
    parseProgressBackup(JSON.stringify({ format: 'serat-sandi-backup', version: 1, unlocked: 'adil' })),
    null,
  );
  assert.equal(
    parseProgressBackup(JSON.stringify({ format: 'serat-sandi-backup', version: 1, medals: { a: 1 } })),
    null,
  );

  assert.equal(backupFileName(new Date(2026, 11, 28)), 'serat-sandi-cadangan-2026-12-28.json');
  assert.equal(backupFileName(new Date(2027, 0, 5)), 'serat-sandi-cadangan-2027-01-05.json');
});

test('ringkasan akhir bisa dibagikan sebagai teks dan kartu', () => {
  const initial = createInitialState();
  const evidence: EvidenceId[] = [
    'surat_sandi',
    'brankas_paksa',
    'kunci_rangkap',
    'kesaksian_joyo',
    'reaksi_saksi',
    'halaman_buku',
    'tiket_gadai',
    'surat_penarikan',
    'slip_van_loenen',
  ];
  const state: GameState = {
    ...initial,
    sceneId: 'sidang_putusan',
    endingId: 'tangan_dalem',
    trust: 74,
    bond: 58,
    evidence,
    flags: ['baca_surat_ayah', 'tahu_akta_1879', 'uang_50_diselamatkan'],
    tones: { ...initial.tones, siasat: 3, nalar: 1 },
    finalResolve: 'bela_wirakusuma',
  };
  const ending = ENDINGS.tangan_dalem;
  const data = buildEndingShareData(
    state,
    ending,
    ['segel_pertama', 'tiga_kejutan'],
    ['adil', 'tangan_dalem', 'buku_kedua'],
  );

  assert.equal(data.endingId, 'tangan_dalem');
  assert.equal(data.roman, ending.roman);
  assert.equal(data.title, ending.title);
  assert.equal(data.watak, 'siasat');
  assert.equal(data.watakLabel, 'Siasat');
  assert.equal(data.trust, 74);
  assert.equal(data.bond, 58);
  assert.equal(data.evidenceCount, evidence.length);
  assert.equal(data.evidenceTotal, EVIDENCE_ORDER.length);
  assert.equal(data.medalCount, 2);
  assert.equal(data.medalTotal, MEDAL_ORDER.length);
  assert.equal(data.unlockedCount, 3);
  assert.equal(data.endingTotal, ENDING_ORDER.length);
  assert.ok(
    data.decisions.some((item) => item.includes('Membela Wirakusuma')),
    'Putusan akhir harus masuk ke keputusan penting.',
  );

  const text = buildEndingShareText(data);
  assert.ok(text.startsWith('Serat Sandi Kas Nagari · Arsip Akhir'));
  assert.ok(text.includes(`AKHIR ${ending.roman} — ${ending.title}`));
  assert.ok(text.includes(ending.summary));
  assert.ok(text.includes('Watak Wira: Siasat'));
  assert.ok(text.includes('Kepercayaan Sinuhun: 74 · Ikatan dengan Ayu: 58'));
  assert.ok(text.includes(`Bukti di berkas: ${evidence.length}/${EVIDENCE_ORDER.length} · Medali: 2/${MEDAL_ORDER.length}`));
  assert.ok(text.includes(`Akhir terbuka: 3/${ENDING_ORDER.length}`));
  assert.ok(text.includes('Keputusan penting:'));
  assert.match(text, /^\d+\. Putusan akhir: Membela Wirakusuma/m);
  assert.ok(!text.includes('undefined'));
  assert.ok(!text.includes('null'));

  const sparse = buildEndingShareData(initial, ENDINGS.adil, [], []);
  assert.equal(sparse.watak, null);
  assert.equal(sparse.watakLabel, 'Belum terbentuk');
  const sparseText = buildEndingShareText(sparse);
  assert.ok(sparseText.includes('Watak Wira: Belum terbentuk'));
  assert.ok(!sparseText.includes('Keputusan penting:'), 'Tanpa keputusan, bagian itu tidak ditampilkan.');

  assert.equal(
    shareCardFileName(data, new Date(2026, 11, 28)),
    `serat-sandi-akhir-${ending.roman.toLowerCase()}-2026-12-28.png`,
  );
  assert.equal(shareCardFileName(data, new Date(2027, 0, 5)).endsWith('-2027-01-05.png'), true);
});

test('cukilan kayu dipetakan ke tempat adegan dan berkas gambarnya tersedia', () => {
  const pairs = [
    ['brankas_1', 'gedhong_kuning'],
    ['srimanganti', 'srimanganti'],
    ['loji_1', 'loji_kebon'],
    ['sela_warung', 'loji_kebon'],
    ['tamansari_1', 'tamansari'],
    ['sela_pasar', 'pasar_gedhe'],
    ['sela_imogiri', 'imogiri'],
    ['sidang', 'srimanganti'],
    ['surat', 'kepatihan'],
    ['bab2_intro', 'kepatihan'],
    ['kepatihan_1', 'kepatihan'],
    ['sela_akta', 'kepatihan'],
    ['regol', 'regol'],
    ['sela_sekolah', 'regol'],
    ['sela_garebeg', 'sekaten'],
    ['sela_kauman', 'kauman'],
  ] as const;

  assert.equal(Object.keys(SCENE_ILLUSTRATIONS).length, 11);
  for (const [sceneId, illustrationId] of pairs) {
    assert.equal(
      getSceneIllustration(SCENES[sceneId]).id,
      illustrationId,
      `Adegan ${sceneId} harus memakai cukilan ${illustrationId}.`,
    );
  }
  assert.equal(
    getSceneIllustration({ id: 'surat', location: 'Alun-alun utara' }).id,
    'kraton',
    'Tempat tanpa cukilan memakai ilustrasi utama agar kartu cerita tetap bergambar.',
  );
  assert.equal(getSceneIllustration(SCENES.sela_imogiri).label, 'Makam Imogiri');

  const used = new Set(
    Object.values(SCENES).map((scene) => getSceneIllustration(scene).id),
  );
  assert.equal(used.size, 10, 'Kesepuluh cukilan kayu harus dipakai oleh setidaknya satu adegan.');
  assert.ok(!used.has('kraton'), 'Semua adegan sudah memakai cukilan kayu sesuai tempatnya.');
  for (const scene of Object.values(SCENES)) {
    const illustration = getSceneIllustration(scene);
    assert.ok(illustration.src, `Adegan ${scene.id} harus punya ilustrasi.`);
    assert.equal(
      illustration.kind,
      'Cukilan kayu',
      `Adegan ${scene.id} harus memakai cukilan kayu.`,
    );
  }

  for (const illustration of Object.values(SCENE_ILLUSTRATIONS)) {
    if (illustration.kind === 'Cukilan kayu') {
      assert.match(illustration.src, /^\/images\/woodcut-[a-z-]+\.webp$/);
    } else {
      assert.equal(illustration.src, '/images/hero.png');
    }
    assert.ok(illustration.alt.length > 20, 'Setiap ilustrasi harus punya teks alternatif.');
    assert.ok(illustration.width > 0 && illustration.height > 0, 'Ukuran gambar harus terisi.');
    const fileUrl = new URL(`../public${illustration.src}`, import.meta.url);
    assert.ok(
      existsSync(fileUrl),
      `Berkas gambar ${illustration.src} harus ada.`,
    );
    const size = readImageSize(fileUrl);
    assert.equal(
      size.width,
      illustration.width,
      `Lebar asli ${illustration.src} harus cocok dengan width.`,
    );
    assert.equal(
      size.height,
      illustration.height,
      `Tinggi asli ${illustration.src} harus cocok dengan height.`,
    );
  }
});

function readImageSize(fileUrl: URL): { width: number; height: number } {
  const bytes = readFileSync(fileUrl);
  if (bytes.subarray(1, 4).toString('ascii') === 'PNG') {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  assert.equal(bytes.subarray(0, 4).toString('ascii'), 'RIFF', 'Format gambar harus PNG atau WebP.');
  assert.equal(bytes.subarray(8, 12).toString('ascii'), 'WEBP', 'Format gambar harus PNG atau WebP.');
  const chunk = bytes.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8 ') {
    return {
      width: bytes.readUInt16LE(26) & 0x3fff,
      height: bytes.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === 'VP8L') {
    const bits = bytes.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >>> 14) & 0x3fff) + 1,
    };
  }
  if (chunk === 'VP8X') {
    return {
      width: bytes.readUIntLE(24, 3) + 1,
      height: bytes.readUIntLE(27, 3) + 1,
    };
  }
  assert.fail(`Jenis potongan WebP tidak dikenal: ${chunk}`);
}
