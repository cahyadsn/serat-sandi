import { EVIDENCE, SCENES } from './story';
import type { EndingId, EvidenceId, GameState, ResolveKind, SceneId } from './story';

export interface SummaryDecision {
  topic: string;
  text: string;
}

export interface MissedEvidenceHint {
  evidence: EvidenceId[];
  scene: string;
  place: string;
  text: string;
}

export interface EndingSummary {
  presentedEvidence: EvidenceId[] | null;
  decisions: SummaryDecision[];
  unmetRequirements: string[];
  missedHints: MissedEvidenceHint[];
}

export interface JourneyEntry {
  chapter: string;
  text: string;
}

const JOURNEY_RULES: Array<{ chapter: string; text: string; when: (state: GameState) => boolean }> = [
  {
    chapter: 'Bab I',
    text: 'Membuka peti kayu ibunda dan membawa kertas tua.',
    when: (state) => state.flags.includes('peti_ibunda'),
  },
  {
    chapter: 'Bab I',
    text: 'Menanyakan Kanjeng Pangeran Suryalaga kepada Sinuhun.',
    when: (state) => state.flags.includes('tahu_suryalaga'),
  },
  {
    chapter: 'Bab I',
    text: 'Menanyakan Ayu dan buku kas Kepatihan kepada Sinuhun.',
    when: (state) => state.flags.includes('tahu_ayu'),
  },
  {
    chapter: 'Bab I',
    text: 'Menanyakan ayahnya dan utang budi kepada Sinuhun.',
    when: (state) => state.flags.includes('tahu_ayah'),
  },
  {
    chapter: 'Bab I',
    text: 'Mampir ke pagongan Sekaten yang masih sunyi.',
    when: (state) => state.flags.includes('dengar_gamelan'),
  },
  {
    chapter: 'Bab I',
    text: 'Mendengarkan kisah Ayu di bawah beringin.',
    when: (state) => state.flags.includes('tahu_sekolah_ayu'),
  },
  {
    chapter: 'Bab II',
    text: 'Menunjukkan cap perak Sinuhun kepada Sindunegara.',
    when: (state) => state.flags.includes('sindunegara_kooperatif'),
  },
  {
    chapter: 'Bab II',
    text: 'Mengikat Sindunegara dengan kesepakatan soal utang judinya.',
    when: (state) => state.flags.includes('sindunegara_terikat'),
  },
  {
    chapter: 'Bab II',
    text: 'Menekan Sindunegara dengan tuduhan.',
    when: (state) => state.flags.includes('sindunegara_musuh'),
  },
  {
    chapter: 'Bab II',
    text: 'Membocorkan nama Suryalaga kepada Van Loenen.',
    when: (state) =>
      state.flags.includes('van_loenen_tertipu') && state.flags.includes('suryalaga_dituduh'),
  },
  {
    chapter: 'Bab II',
    text: 'Berpura-pura tertarik pada tawaran Van Loenen.',
    when: (state) =>
      state.flags.includes('van_loenen_tertipu') && !state.flags.includes('suryalaga_dituduh'),
  },
  {
    chapter: 'Bab II',
    text: 'Menolak tawaran Van Loenen dengan sopan.',
    when: (state) => state.flags.includes('van_loenen_ditolak'),
  },
  {
    chapter: 'Bab II',
    text: 'Mendapat kepercayaan Rara Warni di Loji Kebon.',
    when: (state) => state.flags.includes('warni_teman'),
  },
  {
    chapter: 'Bab II',
    text: 'Mengamati pasar, warung, atau surau di sekitar Loji Kebon.',
    when: (state) => state.flags.includes('loji_selesai') && !state.flags.includes('warni_teman'),
  },
  {
    chapter: 'Bab II',
    text: 'Membuka surat Wirakusuma bersama Ayu.',
    when: (state) => state.flags.includes('baca_surat_ayah'),
  },
  {
    chapter: 'Bab II',
    text: 'Membiarkan Ayu menyimpan surat ayahnya.',
    when: (state) => state.flags.includes('surat_di_ayu'),
  },
  {
    chapter: 'Bab II',
    text: 'Membuka amplop surat ayahnya sendiri.',
    when: (state) => state.flags.includes('surat_ditolak'),
  },
  {
    chapter: 'Bab II',
    text: 'Menerima Suryalaga sebagai sekutu.',
    when: (state) => state.flags.includes('suryalaga_sekutu'),
  },
  {
    chapter: 'Bab II',
    text: 'Menantang Suryalaga di depan Ayu.',
    when: (state) => state.flags.includes('suryalaga_lawan'),
  },
  {
    chapter: 'Bab II',
    text: 'Membiarkan Suryalaga bicara tanpa menantangnya.',
    when: (state) => state.flags.includes('suryalaga_diamati'),
  },
  {
    chapter: 'Bab II',
    text: 'Menelusuri Imogiri atau lorong bawah Tamansari.',
    when: (state) =>
      state.flags.includes('tamansari_selesai') &&
      !state.flags.includes('suryalaga_sekutu') &&
      !state.flags.includes('suryalaga_lawan') &&
      !state.flags.includes('suryalaga_diamati'),
  },
  {
    chapter: 'Bab II',
    text: 'Membaca akta perampasan tanah Imogiri tahun 1879 di arsip Kepatihan.',
    when: (state) => state.flags.includes('tahu_akta_1879'),
  },
  {
    chapter: 'Bab II',
    text: 'Mendengar pengakuan Suryalaga tentang umpan dan utang ayah Ayu.',
    when: (state) => state.flags.includes('tahu_pangeran_setia'),
  },
  {
    chapter: 'Bab III',
    text: 'Menangkap Wirakusuma sebelum ia selesai bicara.',
    when: (state) => state.flags.includes('tangkap_awal'),
  },
  {
    chapter: 'Bab III',
    text: 'Mendengarkan pengakuan Wirakusuma sampai selesai.',
    when: (state) => state.flags.includes('dengar_wirakusuma'),
  },
  {
    chapter: 'Bab III',
    text: 'Menawarkan agar Wirakusuma menghadap Sinuhun sebelum fajar.',
    when: (state) => state.flags.includes('rencana_sowan'),
  },
  {
    chapter: 'Bab III',
    text: 'Mendengar pengakuan Kemat di lorong.',
    when: (state) => state.flags.includes('kemat_bercerita'),
  },
  {
    chapter: 'Bab III',
    text: 'Mengenali tulisan tangan angka tujuh pada surat bercap merah.',
    when: (state) => state.flags.includes('ingat_tujuh'),
  },
  {
    chapter: 'Bab III',
    text: 'Memerintahkan Kemat menggerebek gudang beras Beringharjo.',
    when: (state) => state.flags.includes('uang_50_diselamatkan'),
  },
  {
    chapter: 'Bab III',
    text: 'Meminta Ayu memegang daftar nama dan menjadi saksi.',
    when: (state) => state.flags.includes('ayu_bersaksi'),
  },
  {
    chapter: 'Bab III',
    text: 'Mengunci ruang brankas dan menghadapi mereka bertiga sampai fajar.',
    when: (state) => state.flags.includes('ruang_dikunci'),
  },
];

export function listJourneyEntries(state: GameState): JourneyEntry[] {
  return JOURNEY_RULES.filter((rule) => rule.when(state)).map(({ chapter, text }) => ({
    chapter,
    text,
  }));
}

const RESOLVE_BY_ENDING: Partial<Record<EndingId, ResolveKind>> = {
  adil: 'expose',
  setengah: 'expose',
  kompromi: 'bargain',
  dendam: 'flee',
  adat: 'serahkan_patih',
  pangeran: 'dukung_suryalaga',
  pasar: 'serahkan_rakyat',
  loji: 'bekerja_loji',
  imogiri: 'kembalikan_tanah',
  tangan_dalem: 'bela_wirakusuma',
  nama_pertama: 'akui_leluhur',
  buku_kedua: 'bongkar_van_loenen',
  sekutu_lama: 'bongkar_sekutu',
  pangeran_setia: 'buka_pangeran_setia',
};

const FINAL_DECISION_TEXT: Record<ResolveKind, string> = {
  expose: 'Membacakan semua bukti dan menuding Wirakusuma.',
  bargain: 'Menawarkan kesepakatan kepada Van Loenen.',
  flee: 'Membantu Wirakusuma lolos dan mengirim daftar nama ke surat kabar.',
  accuse_suryalaga: 'Menuding Suryalaga sebagai dalang.',
  sacrifice_sindunegara: 'Menyerahkan Sindunegara dan melindungi nama Wirakusuma.',
  serahkan_patih: 'Menyerahkan berkas kepada Kanjeng Patih.',
  dukung_suryalaga: 'Menyerahkan berkas kepada Suryalaga.',
  serahkan_rakyat: 'Menyerahkan daftar nama dan buku dana gelap kepada rakyat lewat pasar dan surau.',
  bekerja_loji: 'Menerima tawaran Van Loenen dan menyerahkan berkas kepada Loji Kebon.',
  kembalikan_tanah: 'Membawa f 50.000 dan daftar nama ke Imogiri untuk dibagikan langsung kepada pemiliknya.',
  bela_wirakusuma:
    'Membela Wirakusuma dan menunjukkan bahwa surat bercap merah itu ditulisnya sendiri atas perintah Sinuhun.',
  akui_leluhur:
    'Mengakui nama keluarga sendiri sebagai nama pertama di daftar Imogiri dan menghadap sebagai ahli waris pemilik tanah.',
  bongkar_van_loenen:
    'Membongkar buku rekening pribadi Van Loenen dan menunjukkan bahwa dana gelap masuk ke kantongnya sendiri.',
  bongkar_sekutu:
    'Membentangkan akta 1879 dan menunjukkan bahwa Wirakusuma serta Van Loenen adalah sekutu sejak awal.',
  buka_pangeran_setia:
    'Menyerahkan berkas kepada Suryalaga dan mengungkap bahwa ambisinya adalah umpan bagi sindikat gula.',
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
    topic: 'Akta 1879',
    text: 'Membaca akta perampasan tanah Imogiri tahun 1879 dan melihat tanda tangan Wirakusuma serta Van Loenen.',
    when: (state) => state.flags.includes('tahu_akta_1879'),
  },
  {
    topic: 'Suryalaga',
    text: 'Mendengar pengakuan Suryalaga bahwa ambisinya adalah umpan untuk sindikat gula.',
    when: (state) => state.flags.includes('tahu_pangeran_setia'),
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

const EVIDENCE_HINTS: Array<{ evidence: EvidenceId[]; sceneId: SceneId; text: string }> = [
  {
    evidence: ['surat_sandi'],
    sceneId: 'surat',
    text: 'Di adegan pertama, periksa segel dan angka pada surat sebelum berangkat.',
  },
  {
    evidence: ['brankas_paksa', 'kunci_rangkap'],
    sceneId: 'brankas_periksa',
    text: 'Di Gedhong Kuning, periksa brankas dan lantai di sekitarnya. Goresan halus di silinder kuncinya menunjukkan salinan kunci Patih.',
  },
  {
    evidence: ['kesaksian_joyo'],
    sceneId: 'brankas_joyo',
    text: 'Di Gedhong Kuning, tenangkan Mbah Joyo lalu tanyai dia tentang pria bercincin batu hijau.',
  },
  {
    evidence: ['reaksi_saksi'],
    sceneId: 'brankas_amati',
    text: 'Di Gedhong Kuning, amati reaksi Suryalaga dan Sindunegara sebelum menghadapi mereka.',
  },
  {
    evidence: ['halaman_buku'],
    sceneId: 'regol',
    text: 'Di regol utara, minta salinan halaman buku besar kepada Ayu atau tanyakan langsung apakah ayahnya yang mengambil uang itu. Kau juga bisa mendapatkannya di Bab III saat meminta Ayu menjadi saksi.',
  },
  {
    evidence: ['tiket_gadai', 'surat_penarikan'],
    sceneId: 'kepatihan_2',
    text: 'Telusuri arsip Kepatihan di Bab II. Selesaikan kunjungan itu sampai kau membawa tiket gadai dan surat penarikan.',
  },
  {
    evidence: ['slip_van_loenen'],
    sceneId: 'loji_1',
    text: 'Di Loji Kebon, pancing Van Loenen agar menyebut jumlah uang yang hilang.',
  },
  {
    evidence: ['konsep_kontrak'],
    sceneId: 'loji_2',
    text: 'Selesaikan kunjungan ke Loji Kebon di Bab II untuk membawa salinan karbon kontrak pengawas.',
  },
  {
    evidence: ['surat_ayah'],
    sceneId: 'tamansari_1',
    text: 'Buka surat Wirakusuma bersama Ayu di Tamansari. Membiarkan Ayu menyimpannya tidak menghasilkan bukti ini.',
  },
  {
    evidence: ['daftar_imogiri', 'buku_dana_gelap', 'peta_gudang'],
    sceneId: 'bab3_1',
    text: 'Dengarkan pengakuan Wirakusuma sampai selesai di ruang brankas. Ia menyerahkan daftar nama, buku dana gelap, dan peta gudang. Buku dana gelap hanya kau dapat dari pilihan ini.',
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
  const missedHints = EVIDENCE_HINTS.flatMap((group) => {
    const missing = group.evidence.filter((id) => !state.evidence.includes(id));
    if (missing.length === 0) return [];
    const scene = SCENES[group.sceneId];
    return [
      {
        evidence: missing,
        scene: `Bab ${scene.chapter} · ${scene.title}`,
        place: scene.location,
        text: group.text,
      },
    ];
  });

  return {
    presentedEvidence,
    decisions: listEndingDecisions(state),
    unmetRequirements: listUnmetRequirements(state),
    missedHints,
  };
}

