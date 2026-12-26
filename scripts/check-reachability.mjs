import {
  ENDINGS,
  ENDING_ORDER,
  EVIDENCE_ORDER,
  MEDALS,
  MEDAL_ORDER,
  SCENES,
  createInitialState,
  resolveEnding,
} from '../src/story.ts';
import { getChoiceLockReason, getVisibleChoices } from '../src/rules.ts';

const clamp = (n) => Math.max(0, Math.min(100, n));
const unique = (list) => Array.from(new Set(list));

// Bendera yang tidak memengaruhi pilihan, akhir, atau medali hanya dicatat
// saat didapat. Bendera seperti itu tidak perlu disimpan di keadaan.
function collectRelevantFlags() {
  const flags = new Set(['uang_50_diselamatkan']);
  for (const scene of Object.values(SCENES)) {
    for (const choice of scene.choices ?? []) {
      for (const flag of [
        ...(choice.requires?.flags ?? []),
        ...(choice.requires?.anyFlags ?? []),
        ...(choice.requires?.notFlags ?? []),
      ]) {
        flags.add(flag);
      }
      if (choice.hideWhenFlag) flags.add(choice.hideWhenFlag);
    }
  }
  for (const medal of Object.values(MEDALS)) {
    for (const flag of medal.flags ?? []) flags.add(flag);
  }
  return flags;
}

function collectExpectedFlags() {
  const flags = new Set(collectRelevantFlags());
  const add = (list) => {
    for (const flag of list ?? []) flags.add(flag);
  };
  const addCondition = (cond) => {
    if (!cond) return;
    add(cond.flags);
    add(cond.anyFlags);
    add(cond.notFlags);
  };

  for (const scene of Object.values(SCENES)) {
    for (const branch of scene.branches ?? []) addCondition(branch.when);
    for (const choice of scene.choices ?? []) {
      add(choice.effects?.flags);
      if (choice.resolve) {
        add(resolveEnding(createInitialState(), choice.resolve).extraFlags);
      }
    }
  }
  for (const ending of Object.values(ENDINGS)) {
    for (const variant of ending.variants ?? []) addCondition(variant.when);
  }
  return [...flags].sort();
}

const relevantFlags = collectRelevantFlags();
const keepFlags = (flags) => flags.filter((flag) => relevantFlags.has(flag));
const initial = createInitialState();

function copyState(state) {
  return {
    sceneId: state.sceneId,
    trust: state.trust,
    bond: state.bond,
    evidence: [...state.evidence],
    flags: [...state.flags],
    tones: { ...state.tones },
  };
}

function applyChoice(state, choice) {
  const fx = choice.effects ?? {};
  const freshEvidence = (fx.addEvidence ?? []).filter((id) => !state.evidence.includes(id));
  return {
    sceneId: choice.next,
    trust: clamp(state.trust + (fx.trust ?? 0)),
    bond: clamp(state.bond + (fx.bond ?? 0)),
    evidence: [...state.evidence, ...freshEvidence],
    flags: unique(keepFlags([...state.flags, ...(fx.flags ?? [])])),
    tones: state.tones,
  };
}

const expected = {
  scenes: Object.keys(SCENES),
  evidence: [...EVIDENCE_ORDER],
  flags: collectExpectedFlags(),
  endings: [...ENDING_ORDER],
  medals: [...MEDAL_ORDER],
};

const reachedScenes = new Set();
const reachedEvidence = new Set();
const reachedFlags = new Set();
const reachedEndings = new Set();
const flagMedalHits = new Set();
const flagMedals = Object.values(MEDALS).filter((medal) => medal.flags?.length);

function recordFlags(flags) {
  for (const flag of flags) reachedFlags.add(flag);
}

function recordState(state) {
  for (const id of state.evidence) reachedEvidence.add(id);
  recordFlags(state.flags);
  for (const medal of flagMedals) {
    if (!flagMedalHits.has(medal.id) && medal.flags.every((flag) => state.flags.includes(flag))) {
      flagMedalHits.add(medal.id);
    }
  }
}

// Keadaan dengan adegan, bendera relevan, dan bukti yang sama dibandingkan.
// Keadaan yang punya bukti lebih banyak serta kepercayaan dan ikatan lebih
// tinggi sudah mencakup semua pilihan keadaan yang lebih lemah. Pengecualian:
// akhir gagal dan setengah bergantung pada berkas yang justru lemah, jadi
// keduanya dicari terpisah di bawah.
const evidenceBits = new Map(EVIDENCE_ORDER.map((id, index) => [id, 1 << index]));
function evidenceMask(evidence) {
  return evidence.reduce((mask, id) => mask | (evidenceBits.get(id) ?? 0), 0);
}
function frontierKey(state) {
  return `${state.sceneId}|${[...state.flags].sort().join(',')}`;
}

const frontiers = new Map();
const queue = [];
let cursor = 0;
let inspected = 0;
let pruned = 0;
let choicesTried = 0;

function addState(state) {
  const key = frontierKey(state);
  let front = frontiers.get(key);
  if (!front) {
    front = [];
    frontiers.set(key, front);
  }
  const mask = evidenceMask(state.evidence);

  for (const other of front) {
    const otherMask = evidenceMask(other.evidence);
    if ((mask & ~otherMask) === 0 && state.trust <= other.trust && state.bond <= other.bond) {
      pruned++;
      return;
    }
  }
  for (let i = front.length - 1; i >= 0; i--) {
    const other = front[i];
    const otherMask = evidenceMask(other.evidence);
    if ((otherMask & ~mask) === 0 && other.trust <= state.trust && other.bond <= state.bond) {
      other.pruned = true;
      front.splice(i, 1);
    }
  }
  front.push(state);
  queue.push(state);
}

recordState(initial);
addState(initial);

while (cursor < queue.length) {
  const state = queue[cursor++];
  if (state.pruned) continue;
  inspected++;

  const scene = SCENES[state.sceneId];
  reachedScenes.add(scene.id);
  recordState(state);

  const choices = scene.choices ?? [];
  if (choices.length === 0) {
    if (scene.next) addState({ ...copyState(state), sceneId: scene.next });
    continue;
  }

  for (const choice of getVisibleChoices(scene, state)) {
    if (getChoiceLockReason(choice, state) !== null) continue;
    choicesTried++;

    if (choice.resolve) {
      const result = resolveEnding(state, choice.resolve);
      reachedEndings.add(result.endingId);
      recordFlags(result.extraFlags);
      const resolved = {
        ...copyState(state),
        flags: unique([...state.flags, ...result.extraFlags]),
      };
      recordState(resolved);
      continue;
    }

    if (!choice.next) continue;
    recordFlags(choice.effects?.flags ?? []);
    addState(applyChoice(state, choice));
  }
}

function exactKey(state) {
  return [
    state.sceneId,
    state.trust,
    state.bond,
    [...state.evidence].sort().join(','),
    [...state.flags].sort().join(','),
  ].join('|');
}

function findEnding(target) {
  const start = createInitialState();
  const seen = new Set([exactKey(start)]);
  const stack = [start];
  let visited = 0;

  while (stack.length > 0) {
    const state = stack.pop();
    visited++;
    const scene = SCENES[state.sceneId];
    const choices = scene.choices ?? [];
    if (choices.length === 0) {
      if (scene.next) {
        const next = { ...copyState(state), sceneId: scene.next };
        const key = exactKey(next);
        if (!seen.has(key)) {
          seen.add(key);
          stack.push(next);
        }
      }
      continue;
    }

    for (const choice of getVisibleChoices(scene, state)) {
      if (getChoiceLockReason(choice, state) !== null) continue;

      if (choice.resolve) {
        if (resolveEnding(state, choice.resolve).endingId === target) {
          return { found: true, visited };
        }
        continue;
      }
      if (!choice.next) continue;

      const next = applyChoice(state, choice);
      const key = exactKey(next);
      if (!seen.has(key)) {
        seen.add(key);
        stack.push(next);
      }
    }
  }
  return { found: false, visited };
}

let endSearchStates = 0;
for (const ending of ENDING_ORDER) {
  if (reachedEndings.has(ending)) continue;
  const result = findEnding(ending);
  endSearchStates += result.visited;
  if (result.found) reachedEndings.add(ending);
}

const reachedMedals = new Set();
for (const medal of Object.values(MEDALS)) {
  const hasCondition = Boolean(
    medal.flags?.length || medal.endings?.length || medal.minEndings !== undefined,
  );
  if (!hasCondition) continue;
  if (medal.flags?.length && !flagMedalHits.has(medal.id)) continue;
  if (medal.endings?.length && !medal.endings.every((id) => reachedEndings.has(id))) continue;
  if (medal.minEndings !== undefined && reachedEndings.size < medal.minEndings) continue;
  reachedMedals.add(medal.id);
}

const checks = [
  { label: 'Adegan', expected: expected.scenes, reached: reachedScenes },
  { label: 'Bukti', expected: expected.evidence, reached: reachedEvidence },
  { label: 'Bendera', expected: expected.flags, reached: reachedFlags },
  { label: 'Akhir', expected: expected.endings, reached: reachedEndings },
  { label: 'Medali', expected: expected.medals, reached: reachedMedals },
];

console.log('Pemeriksaan jangkauan Serat Sandi Kas Nagari');
console.log(`Keadaan diperiksa: ${(inspected + endSearchStates).toLocaleString('id-ID')}`);
console.log(`Keadaan setara dilewati: ${pruned.toLocaleString('id-ID')}`);
console.log(`Pilihan dicoba: ${choicesTried.toLocaleString('id-ID')}`);
console.log('');

let failed = false;
for (const check of checks) {
  const missing = check.expected.filter((id) => !check.reached.has(id));
  const complete = missing.length === 0;
  if (!complete) failed = true;
  console.log(
    `${check.label.padEnd(8)}: ${check.expected.length - missing.length} / ${check.expected.length} (${
      complete ? 'lengkap' : 'BELUM LENGKAP'
    })`,
  );
  if (!complete) console.log(`  Belum tercapai: ${missing.join(', ')}`);
}

if (failed) {
  console.log('\nMasih ada yang belum dapat dicapai.');
  process.exitCode = 1;
} else {
  console.log('\nSemua adegan, bukti, bendera, akhir, dan medali dapat dicapai.');
}
