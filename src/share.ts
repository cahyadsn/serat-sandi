import {
  ENDINGS,
  ENDING_ORDER,
  EVIDENCE_ORDER,
  MEDALS,
  MEDAL_ORDER,
  getWatak,
} from './story';
import type { EndingDef, EndingId, GameState, MedalId, Tone } from './story';
import { listEndingDecisions } from './summary';

export const SHARE_TONE_LABEL: Record<Tone, string> = {
  nalar: 'Nalar',
  rasa: 'Rasa',
  nyali: 'Nyali',
  siasat: 'Siasat',
};

export interface EndingShareData {
  endingId: EndingId;
  roman: string;
  title: string;
  kicker: string;
  summary: string;
  verdict: string;
  watak: Tone | null;
  watakLabel: string;
  trust: number;
  bond: number;
  evidenceCount: number;
  evidenceTotal: number;
  medalCount: number;
  medalTotal: number;
  unlockedCount: number;
  endingTotal: number;
  decisions: string[];
}

function hasOwnKey(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

export function buildEndingShareData(
  state: GameState,
  ending: EndingDef,
  medals: ReadonlyArray<MedalId>,
  unlocked: ReadonlyArray<EndingId>,
): EndingShareData {
  const watak = getWatak(state);
  const openEndings = Array.from(new Set(unlocked)).filter((id) => hasOwnKey(ENDINGS, id));
  const earnedMedals = Array.from(new Set(medals)).filter((id) => hasOwnKey(MEDALS, id));
  return {
    endingId: ending.id,
    roman: ending.roman,
    title: ending.title,
    kicker: ending.kicker,
    summary: ending.summary,
    verdict: ending.verdict,
    watak,
    watakLabel: watak ? SHARE_TONE_LABEL[watak] : 'Belum terbentuk',
    trust: state.trust,
    bond: state.bond,
    evidenceCount: state.evidence.length,
    evidenceTotal: EVIDENCE_ORDER.length,
    medalCount: earnedMedals.length,
    medalTotal: MEDAL_ORDER.length,
    unlockedCount: openEndings.length,
    endingTotal: ENDING_ORDER.length,
    decisions: listEndingDecisions(state).map((decision) => `${decision.topic}: ${decision.text}`),
  };
}

export function buildEndingShareText(data: EndingShareData): string {
  const lines = [
    'Serat Sandi Kas Nagari · Arsip Akhir',
    '',
    `AKHIR ${data.roman} — ${data.title}`,
    data.kicker,
    '',
    data.summary,
    '',
    `Watak Wira: ${data.watakLabel}`,
    `Kepercayaan Sinuhun: ${data.trust} · Ikatan dengan Ayu: ${data.bond}`,
    `Bukti di berkas: ${data.evidenceCount}/${data.evidenceTotal} · Medali: ${data.medalCount}/${data.medalTotal}`,
    `Akhir terbuka: ${data.unlockedCount}/${data.endingTotal}`,
  ];
  if (data.decisions.length > 0) {
    lines.push('', 'Keputusan penting:');
    data.decisions.forEach((decision, index) => {
      lines.push(`${index + 1}. ${decision}`);
    });
  }
  lines.push('', 'Serat Sandi Kas Nagari — fiksi sejarah interaktif, Ngayogyakarta 1912');
  return lines.join('\n');
}

export function shareCardFileName(data: EndingShareData, now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const roman = data.roman.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return `serat-sandi-akhir-${roman}-${year}-${month}-${day}.png`;
}
