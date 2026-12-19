import { EVIDENCE } from './story';
import type { EndingId, EvidenceId, GameState, ResolveKind } from './story';

export interface SummaryDecision {
  topic: string;
  text: string;
}

export interface MissedEvidenceHint {
  evidence: EvidenceId[];
  text: string;
}

export interface EndingSummary {
  presentedEvidence: EvidenceId[] | null;
  decisions: SummaryDecision[];
  unmetRequirements: string[];
  missedHints: MissedEvidenceHint[];
}

const RESOLVE_BY_ENDING: Partial<Record<EndingId, ResolveKind>> = {
  adil: 'expose',
  setengah: 'expose',
  kompromi: 'bargain',
  dendam: 'flee',
  adat: 'serahkan_patih',
  pangeran: 'dukung_suryalaga',
};

const FINAL_DECISION_TEXT: Record<ResolveKind, string> = {
  expose: 'Membacakan semua bukti dan menuding Wirakusuma.',
  bargain: 'Menawarkan kesepakatan kepada Van Loenen.',
  flee: 'Membantu Wirakusuma lolos dan mengirim daftar nama ke surat kabar.',
  accuse_suryalaga: 'Menuding Suryalaga sebagai dalang.',
  sacrifice_sindunegara: 'Menyerahkan Sindunegara dan melindungi nama Wirakusuma.',
  serahkan_patih: 'Menyerahkan berkas kepada Kanjeng Patih.',
  dukung_suryalaga: 'Menyerahkan berkas kepada Suryalaga.',
};

const DECISION_RULES: Array<{ topic: string; text: string; when: (state: GameState) => boolean }> = [
  {
    topic: 'Sindunegara',
    text: 'Menunjukkan cap perak Sinuhun kepada Sindunegara.',
    when: (state) => state.flags.includes('sindunegara_kooperatif'),
  },
  {
    topic: 'Sindunegara',
    text: 'Mengikat Sindunegara dengan kesepakatan soal utang judinya.',
    when: (state) => state.flags.includes('sindunegara_terikat'),
  },
  {
    topic: 'Sindunegara',
    text: 'Menuduh dan menekan Sindunegara sampai ia bertahan.',
    when: (state) => state.flags.includes('sindunegara_musuh'),
  },
  {
    topic: 'Van Loenen',
    text: 'Membocorkan nama Suryalaga kepada Van Loenen.',
    when: (state) => state.flags.includes('van_loenen_tertipu') && state.flags.includes('suryalaga_dituduh'),
  },
  {
    topic: 'Van Loenen',
    text: 'Berpura-pura tertarik pada tawaran Van Loenen.',
    when: (state) => state.flags.includes('van_loenen_tertipu') && !state.flags.includes('suryalaga_dituduh'),
  },
  {
    topic: 'Van Loenen',
    text: 'Menolak tawaran Van Loenen dengan sopan.',
    when: (state) => state.flags.includes('van_loenen_ditolak'),
  },
  {
    topic: 'Surat Wirakusuma',
    text: 'Membuka surat Wirakusuma bersama Ayu.',
    when: (state) => state.flags.includes('baca_surat_ayah'),
  },
  {
    topic: 'Surat Wirakusuma',
    text: 'Membiarkan Ayu menyimpan surat ayahnya.',
    when: (state) => state.flags.includes('surat_di_ayu'),
  },
  {
    topic: 'Surat Wirakusuma',
    text: 'Membuka amplop surat Wirakusuma sendiri.',
    when: (state) => state.flags.includes('surat_ditolak'),
  },
  {
    topic: 'Suryalaga',
    text: 'Menerima Suryalaga sebagai sekutu.',
    when: (state) => state.flags.includes('suryalaga_sekutu'),
  },
  {
    topic: 'Suryalaga',
    text: 'Menantang Suryalaga di depan Ayu.',
    when: (state) => state.flags.includes('suryalaga_lawan'),
  },
  {
    topic: 'Suryalaga',
    text: 'Membiarkan Suryalaga bicara tanpa menantangnya.',
    when: (state) => state.flags.includes('suryalaga_diamati'),
  },
  {
    topic: 'Wirakusuma di ruang brankas',
    text: 'Menangkap Wirakusuma sebelum ia selesai bicara.',
    when: (state) => state.flags.includes('tangkap_awal'),
  },
  {
    topic: 'Wirakusuma di ruang brankas',
    text: 'Mendengarkan pengakuan Wirakusuma sampai selesai.',
    when: (state) => state.flags.includes('dengar_wirakusuma'),
  },
  {
    topic: 'Wirakusuma di ruang brankas',
    text: 'Menawarkan agar Wirakusuma menghadap Sinuhun sebelum fajar.',
    when: (state) => state.flags.includes('rencana_sowan'),
  },
  {
    topic: 'Sebelum fajar',
    text: 'Menggerebek gudang Beringharjo untuk menyelamatkan f 50.000.',
    when: (state) => state.flags.includes('uang_50_diselamatkan'),
  },
  {
    topic: 'Sebelum fajar',
    text: 'Meminta Ayu menjadi saksi dan memegang daftar nama.',
    when: (state) => state.flags.includes('ayu_bersaksi'),
  },
  {
    topic: 'Sebelum fajar',
    text: 'Mengunci ruang brankas dan menghadapi mereka bertiga sampai fajar.',
    when: (state) => state.flags.includes('ruang_dikunci'),
  },
];

const EVIDENCE_HINTS: Array<{ evidence: EvidenceId[]; text: string }> = [
  {
    evidence: ['daftar_imogiri', 'buku_dana_gelap', 'peta_gudang'],
    text: 'Dengarkan pengakuan Wirakusuma sampai selesai di ruang brankas. Ia menyerahkan daftar nama, buku dana gelap, dan peta gudang.',
  },
  {
    evidence: ['brankas_paksa', 'kunci_rangkap'],
    text: 'Di Gedhong Kuning, periksa brankas dengan saksama. Goresan halus di silinder kuncinya menunjukkan salinan kunci Patih.',
  },
  {
    evidence: ['tiket_gadai', 'surat_penarikan'],
    text: 'Telusuri arsip Kepatihan di Bab II sampai kau membawa tiket gadai dan surat penarikan.',
  },
  {
    evidence: ['halaman_buku'],
    text: 'Minta salinan halaman buku besar kepada Ayu di regol, atau minta ia menjadi saksi di ruang brankas.',
  },
  {
    evidence: ['slip_van_loenen'],
    text: 'Di Loji Kebon, pancing Van Loenen agar menyebut jumlah uang yang hilang.',
  },
  {
    evidence: ['konsep_kontrak'],
    text: 'Selesaikan kunjungan ke Loji Kebon di Bab II untuk membawa salinan karbon kontrak pengawas.',
  },
  {
    evidence: ['surat_ayah'],
    text: 'Buka surat Wirakusuma bersama Ayu di Tamansari.',
  },
  {
    evidence: ['surat_sandi'],
    text: 'Di adegan pertama, periksa segel dan angka pada surat sebelum berangkat.',
  },
  {
    evidence: ['kesaksian_joyo'],
    text: 'Di ruang brankas, tanyai Mbah Joyo tentang pria bercincin batu hijau.',
  },
  {
    evidence: ['reaksi_saksi'],
    text: 'Di ruang brankas, amati reaksi Suryalaga dan Sindunegara sebelum menghadapi mereka.',
  },
];

function hasEvidence(id: EvidenceId): boolean {
  return Object.prototype.hasOwnProperty.call(EVIDENCE, id);
}

export function inferFinalResolve(state: GameState): ResolveKind | undefined {
  if (state.finalResolve) return state.finalResolve;
  if (!state.endingId) return undefined;
  if (state.endingId === 'salah') {
    if (state.flags.includes('target_suryalaga')) return 'accuse_suryalaga';
    if (state.flags.includes('target_sindunegara')) return 'sacrifice_sindunegara';
    return undefined;
  }
  return RESOLVE_BY_ENDING[state.endingId];
}

export function listEndingDecisions(state: GameState): SummaryDecision[] {
  const decisions = DECISION_RULES.filter((rule) => rule.when(state)).map(({ topic, text }) => ({
    topic,
    text,
  }));
  const resolve = inferFinalResolve(state);
  if (resolve) {
    decisions.push({ topic: 'Putusan akhir', text: FINAL_DECISION_TEXT[resolve] });
  }
  return decisions;
}

export function listUnmetRequirements(state: GameState): string[] {
  const endingId = state.endingId;
  if (!endingId) return [];

  const has = (id: EvidenceId) => state.evidence.includes(id);
  const count = state.evidence.length;
  const trust = state.trust;
  const missing: string[] = [];
  const resolve = inferFinalResolve(state);

  if (endingId === 'setengah' || (endingId === 'gagal' && resolve === 'expose')) {
    const minimumCount = endingId === 'gagal' && (count < 6 || trust < 25) ? 6 : 8;
    if (!has('buku_dana_gelap')) missing.push('Buku Dana Gelap Loji belum ada di berkas.');
    if (!has('daftar_imogiri')) missing.push('Daftar 127 Nama belum ada di berkas.');
    if (count < minimumCount) {
      missing.push(`Bukti di berkas baru ${count} dari ${minimumCount} yang dibutuhkan.`);
    }
    if (!state.flags.includes('uang_50_diselamatkan')) {
      missing.push('f 50.000 di gudang Beringharjo belum diamankan.');
    }
    if (trust < 25) missing.push(`Kepercayaan Sinuhun baru ${trust}, minimal 25.`);
    return missing;
  }

  if (endingId === 'gagal' && resolve === 'bargain') {
    if (count < 5) missing.push(`Bukti di berkas baru ${count} dari 5 yang dibutuhkan.`);
    if (trust < 25) missing.push(`Kepercayaan Sinuhun baru ${trust}, minimal 25.`);
    return missing;
  }

  if (endingId === 'gagal' && !resolve) {
    return ['Pilihan akhir tidak tercatat pada save lama. Ulangi putusan untuk melihat syarat yang kurang.'];
  }

  return missing;
}

export function buildEndingSummary(state: GameState): EndingSummary {
  const presentedEvidence =
    state.presentedEvidence === undefined
      ? null
      : Array.from(new Set(state.presentedEvidence.filter((id) => hasEvidence(id))));
  const missedHints = EVIDENCE_HINTS.map((group) => ({
    evidence: group.evidence.filter((id) => !state.evidence.includes(id)),
    text: group.text,
  }))
    .filter((hint) => hint.evidence.length > 0)
    .slice(0, 2);

  return {
    presentedEvidence,
    decisions: listEndingDecisions(state),
    unmetRequirements: listUnmetRequirements(state),
    missedHints,
  };
}

