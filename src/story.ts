export type Tone = 'nalar' | 'rasa' | 'nyali' | 'siasat';

export type ResolveKind =
  | 'expose'
  | 'bargain'
  | 'flee'
  | 'accuse_suryalaga'
  | 'sacrifice_sindunegara'
  | 'serahkan_patih'
  | 'dukung_suryalaga'
  | 'serahkan_rakyat'
  | 'bekerja_loji'
  | 'kembalikan_tanah'
  | 'bela_wirakusuma'
  | 'akui_leluhur'
  | 'bongkar_van_loenen'
  | 'bongkar_sekutu'
  | 'buka_pangeran_setia';

export const RESOLVE_KINDS: ResolveKind[] = [
  'expose',
  'bargain',
  'flee',
  'accuse_suryalaga',
  'sacrifice_sindunegara',
  'serahkan_patih',
  'dukung_suryalaga',
  'serahkan_rakyat',
  'bekerja_loji',
  'kembalikan_tanah',
  'bela_wirakusuma',
  'akui_leluhur',
  'bongkar_van_loenen',
  'bongkar_sekutu',
  'buka_pangeran_setia',
];

export type EndingId =
  | 'adil'
  | 'setengah'
  | 'kompromi'
  | 'dendam'
  | 'salah'
  | 'gagal'
  | 'adat'
  | 'pangeran'
  | 'pasar'
  | 'loji'
  | 'imogiri'
  | 'tangan_dalem'
  | 'nama_pertama'
  | 'buku_kedua'
  | 'sekutu_lama'
  | 'pangeran_setia';

export type EvidenceId =
  | 'surat_sandi'
  | 'brankas_paksa'
  | 'kunci_rangkap'
  | 'kesaksian_joyo'
  | 'reaksi_saksi'
  | 'halaman_buku'
  | 'tiket_gadai'
  | 'surat_penarikan'
  | 'slip_van_loenen'
  | 'konsep_kontrak'
  | 'surat_ayah'
  | 'daftar_imogiri'
  | 'buku_dana_gelap'
  | 'peta_gudang';

export type SceneId =
  | 'surat'
  | 'surat_baca'
  | 'brankas_1'
  | 'brankas_periksa'
  | 'brankas_joyo'
  | 'brankas_amati'
  | 'brankas_dua'
  | 'srimanganti'
  | 'srimanganti_jawab'
  | 'regol'
  | 'bab2_intro'
  | 'hub_selidik'
  | 'kepatihan_1'
  | 'kepatihan_2'
  | 'sela_akta'
  | 'loji_1'
  | 'loji_2'
  | 'tamansari_1'
  | 'tamansari_2'
  | 'sela_sekolah'
  | 'sela_warung'
  | 'sela_imogiri'
  | 'sela_pangeran'
  | 'bab3_1'
  | 'bab3_2'
  | 'bab3_3'
  | 'sidang'
  | 'sidang_bantah_1'
  | 'sidang_bantah_2'
  | 'sidang_putusan'
  | 'sela_garebeg'
  | 'sela_pasar'
  | 'sela_tamansari'
  | 'sela_kemat'
  | 'sela_ibunda'
  | 'sela_tulisan'
  | 'sela_loji'
  | 'sela_kauman';

export type EvidenceDocumentKind =
  | 'surat_cap'
  | 'tiket'
  | 'karbon'
  | 'buku_besar'
  | 'daftar'
  | 'laporan'
  | 'peta';

export interface EvidenceDef {
  id: EvidenceId;
  title: string;
  detail: string;
  category: 'Dokumen' | 'Kesaksian' | 'Jejak';
  document: EvidenceDocumentKind;
  excerpt: string[];
  mark?: string;
  seal?: string;
}

export const EVIDENCE_ORDER: EvidenceId[] = [
  'surat_sandi',
  'brankas_paksa',
  'kunci_rangkap',
  'kesaksian_joyo',
  'reaksi_saksi',
  'halaman_buku',
  'tiket_gadai',
  'surat_penarikan',
  'slip_van_loenen',
  'konsep_kontrak',
  'surat_ayah',
  'daftar_imogiri',
  'buku_dana_gelap',
  'peta_gudang',
];

export const EVIDENCE: Record<EvidenceId, EvidenceDef> = {
  surat_sandi: {
    id: 'surat_sandi',
    title: 'Surat Sandi Sinuhun',
    detail:
      'Perintah tertulis dengan cap pribadi. Menyebut angka f 125.000 dan pesan: Residen tidak boleh tahu.',
    category: 'Dokumen',
    document: 'surat_cap',
    excerpt: [
      'Kepada Raden Mas Wira, carik Kepatihan.',
      'Kas Cagar Pangan hilang f 125.000.',
      'Temukan sebelum Garebeg. Residen tidak boleh tahu.',
    ],
    mark: 'Rahasia',
    seal: 'VII',
  },
  brankas_paksa: {
    id: 'brankas_paksa',
    title: 'Brankas Tanpa Bekas Paksa',
    detail:
      'Tidak ada goresan congkel. Brankas terbuka dengan kunci dan kombinasi yang sah pada pukul 02.10.',
    category: 'Jejak',
    document: 'laporan',
    excerpt: [
      'Berita acara pemeriksaan brankas.',
      'Gedhong Kuning, pukul 02.10.',
      'Tidak ada goresan congkel. Kunci dan kombinasi sah dipakai.',
    ],
    mark: 'Diperiksa',
  },
  kunci_rangkap: {
    id: 'kunci_rangkap',
    title: 'Jejak Kunci Rangkap',
    detail:
      'Goresan halus di silinder kunci menunjukkan salinan kunci Patih pernah dipakai.',
    category: 'Jejak',
    document: 'laporan',
    excerpt: [
      'Catatan pemeriksaan silinder kunci.',
      'Goresan halus pada pin kunci Patih.',
      'Salinan kunci pernah dipakai.',
    ],
    mark: 'Jejak',
  },
  kesaksian_joyo: {
    id: 'kesaksian_joyo',
    title: 'Kesaksian Mbah Joyo',
    detail:
      'Juru kunci diberi wedang jahe oleh pria bercincin batu hijau. Pria itu membawa surat bercap merah.',
    category: 'Kesaksian',
    document: 'laporan',
    excerpt: [
      'Saksi: Mbah Joyo, juru kunci.',
      'Diberi wedang jahe oleh pria bercincin batu hijau.',
      'Pria itu membawa surat bercap merah.',
    ],
    mark: 'Kesaksian',
  },
  reaksi_saksi: {
    id: 'reaksi_saksi',
    title: 'Reaksi Dua Saksi',
    detail:
      'Suryalaga menyebut jam brankas sebelum diberi tahu. Sindunegara menyembunyikan sobekan tiket gadai di kantong.',
    category: 'Kesaksian',
    document: 'laporan',
    excerpt: [
      'Catatan pengamatan dua saksi.',
      'Suryalaga menyebut jam brankas sebelum diberi tahu.',
      'Sindunegara menyembunyikan sobekan tiket gadai.',
    ],
    mark: 'Sidang',
  },
  halaman_buku: {
    id: 'halaman_buku',
    title: 'Halaman Buku Besar',
    detail:
      'Catatan f 125.000 sebagai pinjaman tanah kepada NV Handel Maatschappij, ditandatangani “W”.',
    category: 'Dokumen',
    document: 'buku_besar',
    excerpt: [
      'Halaman Buku Besar — 28 Januari 1912',
      'Pinjaman tanah kepada NV Handel Maatschappij — f 125.000',
      'Tanda tangan: “W”',
    ],
    mark: 'Buku Besar',
  },
  tiket_gadai: {
    id: 'tiket_gadai',
    title: 'Tiket Gadai Kunci Patih',
    detail:
      'Sindunegara menggadaikan salinan kunci Patih pada 28 Januari untuk f 4.000. Van Loenen menjadi penjamin.',
    category: 'Dokumen',
    document: 'tiket',
    excerpt: [
      'TIKET GADAI · No. 041',
      '28 Januari 1912',
      'Barang: salinan kunci Patih',
      'Nilai: f 4.000',
      'Penjamin: Van Loenen',
    ],
    mark: 'Gadai',
  },
  surat_penarikan: {
    id: 'surat_penarikan',
    title: 'Surat Penarikan 2 Februari',
    detail:
      'Perintah penarikan f 125.000 bercap Wirakusuma dan bertanda tangan Sindunegara sebagai saksi.',
    category: 'Dokumen',
    document: 'surat_cap',
    excerpt: [
      '2 Februari 1912.',
      'Tarik f 125.000 dari Kas Cagar Pangan.',
      'Cap: Wirakusuma. Saksi: Sindunegara.',
    ],
    mark: 'Perintah',
    seal: 'W',
  },
  slip_van_loenen: {
    id: 'slip_van_loenen',
    title: 'Kebocoran di Loji Kebon',
    detail:
      'Van Loenen menyebut jumlah uang yang hilang sebelum pengumuman resmi. Ia sudah tahu sebelum kau masuk.',
    category: 'Kesaksian',
    document: 'laporan',
    excerpt: [
      'Catatan pengamatan Loji Kebon.',
      'Van Loenen menyebut jumlah uang yang hilang.',
      'Ia sudah tahu sebelum pengumuman resmi.',
    ],
    mark: 'Catatan',
  },
  konsep_kontrak: {
    id: 'konsep_kontrak',
    title: 'Konsep Kontrak Pengawas',
    detail:
      'Salinan karbon rencana Belanda: pengawas keuangan untuk Kas Kesultanan bila kas defisit.',
    category: 'Dokumen',
    document: 'karbon',
    excerpt: [
      'KONSEP KONTRAK — PEMERINTAH HINDIA BELANDA',
      'Pasal 1: Pengawas keuangan untuk Kas Kesultanan.',
      'Berlaku bila kas defisit.',
    ],
    mark: 'Salinan',
  },
  surat_ayah: {
    id: 'surat_ayah',
    title: 'Surat Wirakusuma',
    detail:
      '“Ampuni aku. Uang itu bukan untuk diriku.” Surat itu meminta Ayu menyerahkannya kepada Van Loenen, bukan kepadamu.',
    category: 'Dokumen',
    document: 'surat_cap',
    excerpt: [
      'Ayu,',
      'Ampuni aku. Uang itu bukan untuk diriku.',
      'Serahkan surat ini kepada Van Loenen.',
    ],
    mark: 'Pribadi',
    seal: 'W',
  },
  daftar_imogiri: {
    id: 'daftar_imogiri',
    title: 'Daftar 127 Nama',
    detail:
      'Daftar keluarga Imogiri dan jumlah uang: seluruhnya f 75.000, dengan catatan “tanah dirampas 1879”.',
    category: 'Dokumen',
    document: 'daftar',
    excerpt: [
      'DAFTAR KELUARGA IMOGIRI · 127 NAMA',
      '1. Nyai Martorejo — f 600',
      '2. Ki Sastrodimedjo — f 590',
      '… 125 nama lain',
      'Jumlah: f 75.000 · “tanah dirampas 1879”',
    ],
    mark: '127 Nama',
  },
  buku_dana_gelap: {
    id: 'buku_dana_gelap',
    title: 'Buku Dana Gelap Loji',
    detail:
      'Catatan setoran tahunan dari sindikat gula ke kantor Residen. Disimpan Wirakusuma selama dua puluh tahun.',
    category: 'Dokumen',
    document: 'buku_besar',
    excerpt: [
      'Buku Dana Gelap — Loji Kebon',
      'Setoran tahunan sindikat gula, 1901–1920',
      'Disimpan Wirakusuma selama dua puluh tahun.',
    ],
    mark: 'Rahasia',
  },
  peta_gudang: {
    id: 'peta_gudang',
    title: 'Peta Gudang Beras',
    detail:
      'Alamat gudang di belakang Toko Sumber Rejeki, Beringharjo. Di sana f 50.000 masih tersimpan.',
    category: 'Dokumen',
    document: 'peta',
    excerpt: [
      'Gudang Beras — belakang Toko Sumber Rejeki',
      'Beringharjo, Ngayogyakarta',
      'f 50.000 masih tersimpan di sini.',
    ],
    mark: 'Peta',
  },
};

export interface Effects {
  trust?: number;
  bond?: number;
  addEvidence?: EvidenceId[];
  flags?: string[];
}

export interface Requirement {
  evidence?: EvidenceId[];
  flags?: string[];
  anyFlags?: string[];
  notFlags?: string[];
  minEvidence?: number;
  minTrust?: number;
  minBond?: number;
}

export interface Condition {
  minBond?: number;
  maxBond?: number;
  flags?: string[];
  anyFlags?: string[];
  evidence?: EvidenceId[];
  notFlags?: string[];
  tone?: Tone;
}

export interface Choice {
  text: string;
  hint?: string;
  tone: Tone;
  next?: SceneId;
  effects?: Effects;
  requires?: Requirement;
  lockText?: string;
  hideWhenFlag?: string;
  hideWhenLocked?: boolean;
  resolve?: ResolveKind;
}

export interface Branch {
  when: Condition;
  paragraphs: string[];
}

export interface Scene {
  id: SceneId;
  chapter: 1 | 2 | 3 | 4;
  title: string;
  location: string;
  date: string;
  paragraphs: string[];
  branches?: Branch[];
  choices?: Choice[];
  next?: SceneId;
  nextLabel?: string;
  isFinal?: boolean;
}

export interface ChapterDef {
  n: 1 | 2 | 3 | 4;
  roman: string;
  title: string;
}

export const CHAPTERS: ChapterDef[] = [
  { n: 1, roman: 'I', title: 'Surat Sebelum Fajar' },
  { n: 2, roman: 'II', title: 'Tiga Bayangan' },
  { n: 3, roman: 'III', title: 'Malam Pengakuan' },
  { n: 4, roman: 'IV', title: 'Sidang di Srimanganti' },
];

export type SceneIllustrationId =
  | 'gedhong_kuning'
  | 'loji_kebon'
  | 'tamansari'
  | 'srimanganti'
  | 'pasar_gedhe'
  | 'imogiri'
  | 'kepatihan'
  | 'regol'
  | 'sekaten'
  | 'kauman'
  | 'kraton';

export interface SceneIllustrationDef {
  id: SceneIllustrationId;
  src: string;
  label: string;
  alt: string;
  kind: 'Cukilan kayu' | 'Ilustrasi';
  width: number;
  height: number;
}

export const SCENE_ILLUSTRATIONS: Record<SceneIllustrationId, SceneIllustrationDef> = {
  gedhong_kuning: {
    id: 'gedhong_kuning',
    src: '/images/woodcut-gedhong-kuning.webp',
    label: 'Gedhong Kuning',
    alt: 'Cukilan kayu ruang arsip Gedhong Kuning di malam hari, dengan brankas besi terbuka dan lentera.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  loji_kebon: {
    id: 'loji_kebon',
    src: '/images/woodcut-loji-kebon.webp',
    label: 'Loji Kebon',
    alt: 'Cukilan kayu kantor Loji Kebon berteras kolonial, dengan kereta kuda di depan pagar.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  tamansari: {
    id: 'tamansari',
    src: '/images/woodcut-tamansari.webp',
    label: 'Tamansari',
    alt: 'Cukilan kayu undakan batu dan kolam Tamansari di antara lengkung gerbang tua.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  srimanganti: {
    id: 'srimanganti',
    src: '/images/woodcut-srimanganti.webp',
    label: 'Bangsal Srimanganti',
    alt: 'Cukilan kayu para priyayi yang berkumpul di bangsal Srimanganti di bawah tiang kayu ukir.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  pasar_gedhe: {
    id: 'pasar_gedhe',
    src: '/images/woodcut-pasar-gedhe.webp',
    label: 'Pasar Gedhe',
    alt: 'Cukilan kayu los pasar dengan kain batik, karung beras, pedagang, dan kereta kuda.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  imogiri: {
    id: 'imogiri',
    src: '/images/woodcut-imogiri.webp',
    label: 'Makam Imogiri',
    alt: 'Cukilan kayu tangga batu menuju gerbang Makam Imogiri dengan Gunung Merak di kejauhan.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  kepatihan: {
    id: 'kepatihan',
    src: '/images/woodcut-kepatihan.webp',
    label: 'Kepatihan',
    alt: 'Cukilan kayu ruang arsip Kepatihan dengan rak buku besar, meja carik, lampu minyak, dan seorang carik yang membaca laporan.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  regol: {
    id: 'regol',
    src: '/images/woodcut-regol.webp',
    label: 'Regol Utara',
    alt: 'Cukilan kayu regol utara Kraton di bawah pohon beringin, dengan penjaga bertombak dan perempuan yang memeluk buku besar.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  sekaten: {
    id: 'sekaten',
    src: '/images/woodcut-sekaten.webp',
    label: 'Pagongan Sekaten',
    alt: 'Cukilan kayu dua pagongan gamelan Sekaten di alun-alun utara di antara pohon beringin, dengan abdi dalem dan lapak dagangan.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  kauman: {
    id: 'kauman',
    src: '/images/woodcut-kauman.webp',
    label: 'Kauman',
    alt: 'Cukilan kayu langgar kayu di gang Kauman, dengan kiai dan anak-anak yang menulis di papan, serta menara Masjid Gedhe di kejauhan.',
    kind: 'Cukilan kayu',
    width: 1100,
    height: 733,
  },
  kraton: {
    id: 'kraton',
    src: '/images/hero.png',
    label: 'Ngayogyakarta, 1912',
    alt: 'Ilustrasi suasana Ngayogyakarta pada malam hari dengan bangunan bergaya Jawa dan seorang pria membawa lentera.',
    kind: 'Ilustrasi',
    width: 1392,
    height: 752,
  },
};

export function getSceneIllustration(scene: Pick<Scene, 'id' | 'location'>): SceneIllustrationDef {
  if (scene.id === 'sela_imogiri') return SCENE_ILLUSTRATIONS.imogiri;
  const { location } = scene;
  if (location.includes('Gedhong Kuning')) return SCENE_ILLUSTRATIONS.gedhong_kuning;
  if (location.includes('Srimanganti')) return SCENE_ILLUSTRATIONS.srimanganti;
  if (location.includes('Loji Kebon')) return SCENE_ILLUSTRATIONS.loji_kebon;
  if (location.includes('Tamansari')) return SCENE_ILLUSTRATIONS.tamansari;
  if (location.includes('Pasar Gedhe')) return SCENE_ILLUSTRATIONS.pasar_gedhe;
  if (location.includes('Imogiri')) return SCENE_ILLUSTRATIONS.imogiri;
  if (location.includes('Kepatihan')) return SCENE_ILLUSTRATIONS.kepatihan;
  if (location.includes('regol utara')) return SCENE_ILLUSTRATIONS.regol;
  if (location.includes('pagongan Sekaten')) return SCENE_ILLUSTRATIONS.sekaten;
  if (location.includes('Kauman')) return SCENE_ILLUSTRATIONS.kauman;
  return SCENE_ILLUSTRATIONS.kraton;
}

export interface EndingVariant {
  when: Condition;
  paragraphs: string[];
}

export interface EndingDef {
  id: EndingId;
  roman: string;
  title: string;
  kicker: string;
  summary: string;
  paragraphs: string[];
  variants?: EndingVariant[];
  verdict: string;
}

export interface Snapshot {
  sceneId: SceneId;
  trust: number;
  bond: number;
  evidence: EvidenceId[];
  flags: string[];
  tones: ToneCounts;
}

export const TONES: Tone[] = ['nalar', 'rasa', 'nyali', 'siasat'];

export type ToneCounts = Record<Tone, number>;

export function createToneCounts(): ToneCounts {
  return { nalar: 0, rasa: 0, nyali: 0, siasat: 0 };
}

export function recordTone(counts: ToneCounts | undefined, tone: Tone): ToneCounts {
  const base = counts ?? createToneCounts();
  return { ...base, [tone]: (base[tone] ?? 0) + 1 };
}

export function getToneTotal(counts: ToneCounts | undefined): number {
  if (!counts) return 0;
  return TONES.reduce((sum, tone) => sum + (counts[tone] ?? 0), 0);
}

/** Gaya yang paling sering dipilih. Bila seri, urutan TONES dipakai. */
export function getWatak(state: { tones?: ToneCounts }): Tone | null {
  const counts = state.tones;
  if (!counts) return null;
  let best: Tone | null = null;
  let bestCount = 0;
  for (const tone of TONES) {
    const count = counts[tone] ?? 0;
    if (count > bestCount) {
      best = tone;
      bestCount = count;
    }
  }
  return best;
}

export type BranchPointId = 'regol' | 'hub_selidik' | 'bab3_1' | 'bab3_2';

export interface BranchPointDef {
  id: BranchPointId;
  label: string;
  title: string;
  hint: string;
}

export const BRANCH_POINTS: BranchPointDef[] = [
  {
    id: 'regol',
    label: 'Regol Utara',
    title: 'Perempuan di Bawah Beringin',
    hint: 'Ulangi sikap pertama kepada Ayu dan pilihan salinan halaman buku.',
  },
  {
    id: 'hub_selidik',
    label: 'Peta Penyelidikan',
    title: 'Tiga Lingkaran di Atas Kertas',
    hint: 'Ulangi urutan Kepatihan, Loji Kebon, dan Tamansari.',
  },
  {
    id: 'bab3_1',
    label: 'Ruang Brankas',
    title: 'Orang Tua di Ruang Brankas',
    hint: 'Pilih cara menghadapi Wirakusuma dan bukti yang kau bawa.',
  },
  {
    id: 'bab3_2',
    label: 'Dua Jam Sebelum Fajar',
    title: 'Dua Jam Sebelum Fajar',
    hint: 'Pilih nasib f 50.000, kesaksian Ayu, dan cerita sela.',
  },
];

export const BRANCH_POINT_IDS: BranchPointId[] = BRANCH_POINTS.map((point) => point.id);

export interface GameState extends Snapshot {
  endingId?: EndingId;
  checkpoint?: Snapshot;
  hearingCheckpoint?: Snapshot;
  branchCheckpoints?: Partial<Record<BranchPointId, Snapshot>>;
  finalResolve?: ResolveKind;
  presentedEvidence?: EvidenceId[];
}

export interface SaveData {
  state: GameState;
  unlocked: EndingId[];
}

export function createInitialState(): GameState {
  return {
    sceneId: 'surat',
    trust: 50,
    bond: 30,
    evidence: [],
    flags: [],
    tones: createToneCounts(),
  };
}

export function matchCondition(cond: Condition, state: GameState): boolean {
  if (cond.minBond !== undefined && state.bond < cond.minBond) return false;
  if (cond.maxBond !== undefined && state.bond > cond.maxBond) return false;
  if (cond.flags && !cond.flags.every((f) => state.flags.includes(f))) return false;
  if (cond.anyFlags && !cond.anyFlags.some((f) => state.flags.includes(f))) return false;
  if (cond.notFlags && cond.notFlags.some((f) => state.flags.includes(f))) return false;
  if (cond.evidence && !cond.evidence.every((e) => state.evidence.includes(e))) return false;
  if (cond.tone !== undefined && getWatak(state) !== cond.tone) return false;
  return true;
}

export function cleanSnapshot(state: GameState): Snapshot {
  return {
    sceneId: state.sceneId,
    trust: state.trust,
    bond: state.bond,
    evidence: [...state.evidence],
    flags: [...state.flags],
    tones: { ...state.tones },
  };
}

export const RESOLVE_OUTCOME: Record<ResolveKind, string> = {
  expose: 'Menyatakan seluruh kebenaran di depan Sinuhun.',
  bargain: 'Menutup kasus lewat kesepakatan dengan Van Loenen.',
  flee: 'Membantu Wirakusuma lolos dan mengirim bukti ke surat kabar.',
  accuse_suryalaga: 'Menuding Kanjeng Pangeran Suryalaga sebagai dalang.',
  sacrifice_sindunegara: 'Menyerahkan Sindunegara dan melindungi nama Wirakusuma.',
  serahkan_patih:
    'Menyerahkan berkas kepada Kanjeng Patih untuk diadili secara tertutup menurut adat Kraton.',
  dukung_suryalaga:
    'Menyerahkan berkas kepada Kanjeng Pangeran Suryalaga untuk menekan Loji Kebon dari dalam Kraton.',
  serahkan_rakyat:
    'Menyerahkan salinan daftar nama dan buku dana gelap kepada rakyat lewat Pasar Gedhe dan surau-surau Kauman.',
  bekerja_loji:
    'Menerima tawaran Van Loenen dan menyerahkan seluruh berkas kepada Loji Kebon.',
  kembalikan_tanah:
    'Membawa f 50.000 dan daftar nama ke Imogiri untuk dikembalikan langsung kepada pemiliknya.',
  bela_wirakusuma:
    'Membela Wirakusuma dengan menunjukkan bahwa surat bercap merah itu ditulisnya sendiri atas perintah Sinuhun.',
  akui_leluhur:
    'Mengakui nama keluarga sendiri sebagai nama pertama di daftar Imogiri dan menghadap sebagai ahli waris pemilik tanah.',
  bongkar_van_loenen:
    'Membongkar buku rekening pribadi Van Loenen dan menunjukkan bahwa dana gelap masuk ke kantongnya sendiri.',
  bongkar_sekutu:
    'Membentangkan akta perampasan tanah 1879 dan menunjukkan bahwa Wirakusuma serta Van Loenen adalah sekutu sejak awal.',
  buka_pangeran_setia:
    'Menyerahkan berkas kepada Suryalaga dan mengungkap bahwa ambisinya adalah umpan rahasia bagi sindikat gula.',
};

export function resolveEnding(
  state: GameState,
  kind: ResolveKind,
): { endingId: EndingId; extraFlags: string[] } {
  const has = (id: EvidenceId) => state.evidence.includes(id);
  const count = state.evidence.length;

  switch (kind) {
    case 'expose': {
      const strong =
        has('buku_dana_gelap') &&
        has('daftar_imogiri') &&
        count >= 8 &&
        state.flags.includes('uang_50_diselamatkan') &&
        state.trust >= 25;
      if (strong) return { endingId: 'adil', extraFlags: [] };
      if (count >= 6 && state.trust >= 25) return { endingId: 'setengah', extraFlags: [] };
      return { endingId: 'gagal', extraFlags: [] };
    }
    case 'bargain': {
      if (count >= 5 && state.trust >= 25) return { endingId: 'kompromi', extraFlags: [] };
      return { endingId: 'gagal', extraFlags: [] };
    }
    case 'flee':
      return { endingId: 'dendam', extraFlags: [] };
    case 'accuse_suryalaga':
      return { endingId: 'salah', extraFlags: ['target_suryalaga'] };
    case 'sacrifice_sindunegara':
      return { endingId: 'salah', extraFlags: ['target_sindunegara'] };
    case 'serahkan_patih':
      return { endingId: 'adat', extraFlags: [] };
    case 'dukung_suryalaga':
      return { endingId: 'pangeran', extraFlags: [] };
    case 'serahkan_rakyat':
      return { endingId: 'pasar', extraFlags: [] };
    case 'bekerja_loji':
      return { endingId: 'loji', extraFlags: [] };
    case 'kembalikan_tanah':
      return { endingId: 'imogiri', extraFlags: [] };
    case 'bela_wirakusuma':
      return { endingId: 'tangan_dalem', extraFlags: [] };
    case 'akui_leluhur':
      return { endingId: 'nama_pertama', extraFlags: [] };
    case 'bongkar_van_loenen':
      return { endingId: 'buku_kedua', extraFlags: [] };
    case 'bongkar_sekutu':
      return { endingId: 'sekutu_lama', extraFlags: [] };
    case 'buka_pangeran_setia':
      return { endingId: 'pangeran_setia', extraFlags: [] };
  }
}

export const ENDING_ORDER: EndingId[] = [
  'adil',
  'setengah',
  'kompromi',
  'dendam',
  'salah',
  'gagal',
  'adat',
  'pangeran',
  'pasar',
  'loji',
  'imogiri',
  'tangan_dalem',
  'nama_pertama',
  'buku_kedua',
  'sekutu_lama',
  'pangeran_setia',
];

export const ENDING_HINT_THRESHOLD = 3;

export const ENDING_HINTS: Record<EndingId, string> = {
  adil:
    'Kebenaran penuh butuh berkas tebal, buku dana gelap, daftar nama, dan f 50.000 yang sudah diamankan.',
  setengah:
    'Tunjukkan kebenaran yang cukup kuat, tetapi biarkan satu syarat kebenaran penuh tetap kosong.',
  kompromi:
    'Tawarkan kesepakatan kepada Van Loenen dengan berkas yang cukup dan kepercayaan Sinuhun yang terjaga.',
  dendam:
    'Dengarkan pengakuan Wirakusuma sampai selesai, lalu bantu ia lolos dan kirim daftar nama ke surat kabar.',
  salah:
    'Tunjuk satu nama sebagai dalang, meski kau tahu itu bukan pelaku sebenarnya.',
  gagal:
    'Datang ke sidang dengan berkas tipis atau kepercayaan Sinuhun yang rapuh.',
  adat:
    'Serahkan berkas kepada Kanjeng Patih dengan daftar nama dan sedikitnya enam bukti.',
  pangeran:
    'Jadikan Suryalaga sekutu di Tamansari, lalu serahkan berkas dan daftar nama kepadanya.',
  pasar:
    'Bawa daftar nama dan buku dana gelap ke pasar dan surau, atau percayakan pada jaringan di seberang Loji.',
  loji:
    'Biarkan Van Loenen mengira kau tertarik, lalu terima tawarannya di sidang.',
  imogiri:
    'Amankan f 50.000 di gudang Beringharjo, lalu bawa daftar nama ke Imogiri.',
  tangan_dalem:
    'Dua surat dan satu tulisan tangan: periksa angka tujuh pada surat bercap merah, lalu bela Wirakusuma.',
  nama_pertama:
    'Ada satu nama keluarga di baris pertama daftar 127 nama. Akui itu di sidang.',
  buku_kedua:
    'Bongkar buku rekening pribadi Van Loenen dengan buku dana gelap, slip setoran, dan salinan kontrak, atau mintalah Rara Warni bersaksi.',
  sekutu_lama:
    'Baca akta tanah Imogiri tahun 1879 di arsip Kepatihan, pegang daftar 127 nama, lalu tunjukkan dua tanda tangan di akta itu di depan sidang.',
  pangeran_setia:
    'Diam dan dengarkan pengakuan Suryalaga di Tamansari, lalu pegang daftar 127 nama dan ungkap perannya di sidang.',
};

export function getEndingHint(endingId: EndingId, unlockedCount: number): string | null {
  if (unlockedCount < ENDING_HINT_THRESHOLD) return null;
  return ENDING_HINTS[endingId];
}

export type MedalId =
  | 'peti_ibunda'
  | 'baca_surat_ayah'
  | 'kemat_bercerita'
  | 'ingat_tujuh'
  | 'uang_50_diselamatkan'
  | 'ayu_bersaksi'
  | 'ruang_dikunci'
  | 'warni_teman'
  | 'suryalaga_sekutu'
  | 'van_loenen_ditolak'
  | 'segel_pertama'
  | 'tiga_segel'
  | 'setengah_arsip'
  | 'arsip_lengkap'
  | 'tiga_kejutan'
  | 'lima_kejutan'
  | 'kebenaran_penuh';

export type MedalKind = 'pilihan' | 'akhir';

export interface MedalDef {
  id: MedalId;
  kind: MedalKind;
  title: string;
  description: string;
  hint: string;
  flags?: string[];
  endings?: EndingId[];
  minEndings?: number;
}

export interface MedalContext {
  flags: ReadonlyArray<string>;
  unlocked: ReadonlyArray<EndingId>;
}

export const MEDAL_ORDER: MedalId[] = [
  'peti_ibunda',
  'baca_surat_ayah',
  'kemat_bercerita',
  'ingat_tujuh',
  'uang_50_diselamatkan',
  'ayu_bersaksi',
  'ruang_dikunci',
  'warni_teman',
  'suryalaga_sekutu',
  'van_loenen_ditolak',
  'segel_pertama',
  'tiga_segel',
  'setengah_arsip',
  'arsip_lengkap',
  'tiga_kejutan',
  'lima_kejutan',
  'kebenaran_penuh',
];

export const MEDALS: Record<MedalId, MedalDef> = {
  peti_ibunda: {
    id: 'peti_ibunda',
    kind: 'pilihan',
    title: 'Penjaga Peti',
    description: 'Membuka peti kayu ibunda dan membawa kertas tua ke Gedhong Kuning.',
    hint: 'Ada peti tua di bawah tempat tidur ibunda.',
    flags: ['peti_ibunda'],
  },
  baca_surat_ayah: {
    id: 'baca_surat_ayah',
    kind: 'pilihan',
    title: 'Surat di Tamansari',
    description: 'Membuka surat Wirakusuma bersama Ayu di Tamansari.',
    hint: 'Ayah Ayu menulis surat yang belum pernah dibuka.',
    flags: ['baca_surat_ayah'],
  },
  kemat_bercerita: {
    id: 'kemat_bercerita',
    kind: 'pilihan',
    title: 'Telinga di Lorong',
    description: 'Mendengar pengakuan Kemat di lorong sampai selesai.',
    hint: 'Orang yang paling sepi di Kepatihan sering melihat banyak hal.',
    flags: ['kemat_bercerita'],
  },
  ingat_tujuh: {
    id: 'ingat_tujuh',
    kind: 'pilihan',
    title: 'Mata Angka Tujuh',
    description: 'Mengenali tulisan tangan angka tujuh pada surat bercap merah.',
    hint: 'Periksa bentuk angka pada surat, bukan hanya isinya.',
    flags: ['ingat_tujuh'],
  },
  uang_50_diselamatkan: {
    id: 'uang_50_diselamatkan',
    kind: 'pilihan',
    title: 'Berkas Beringharjo',
    description: 'Memerintahkan Kemat menggerebek gudang beras sebelum fajar.',
    hint: 'f 50.000 masih tersimpan di sebuah gudang beras.',
    flags: ['uang_50_diselamatkan'],
  },
  ayu_bersaksi: {
    id: 'ayu_bersaksi',
    kind: 'pilihan',
    title: 'Saksi di Bawah Beringin',
    description: 'Meminta Ayu memegang daftar nama dan bersaksi di sidang.',
    hint: 'Ayu bisa dipercaya memegang daftar nama.',
    flags: ['ayu_bersaksi'],
  },
  ruang_dikunci: {
    id: 'ruang_dikunci',
    kind: 'pilihan',
    title: 'Kunci Ruang Brankas',
    description: 'Mengunci ruang brankas dan menghadapi mereka bertiga sampai fajar.',
    hint: 'Kadang pintu yang terkunci lebih berguna daripada pedang.',
    flags: ['ruang_dikunci'],
  },
  warni_teman: {
    id: 'warni_teman',
    kind: 'pilihan',
    title: 'Kepercayaan Rara Warni',
    description: 'Mendapat kepercayaan Rara Warni di Loji Kebon.',
    hint: 'Tidak semua orang di Loji Kebon setia kepada tuannya.',
    flags: ['warni_teman'],
  },
  suryalaga_sekutu: {
    id: 'suryalaga_sekutu',
    kind: 'pilihan',
    title: 'Sekutu di Tamansari',
    description: 'Menerima Kanjeng Pangeran Suryalaga sebagai sekutu.',
    hint: 'Pangeran yang ambisius bisa menjadi kawan atau lawan.',
    flags: ['suryalaga_sekutu'],
  },
  van_loenen_ditolak: {
    id: 'van_loenen_ditolak',
    kind: 'pilihan',
    title: 'Tolak Tawaran Loji',
    description: 'Menolak tawaran Van Loenen dengan sopan.',
    hint: 'Loji Kebon tidak senang mendengar kata tidak.',
    flags: ['van_loenen_ditolak'],
  },
  segel_pertama: {
    id: 'segel_pertama',
    kind: 'akhir',
    title: 'Segel Pertama',
    description: 'Membuka akhir pertamamu di Arsip Akhir.',
    hint: 'Selesaikan satu putaran cerita sampai layar akhir.',
    minEndings: 1,
  },
  tiga_segel: {
    id: 'tiga_segel',
    kind: 'akhir',
    title: 'Tiga Segel',
    description: 'Membuka tiga akhir yang berbeda di Arsip Akhir.',
    hint: 'Tiga jalan berbeda menuju tiga akhir.',
    minEndings: 3,
  },
  setengah_arsip: {
    id: 'setengah_arsip',
    kind: 'akhir',
    title: 'Setengah Arsip',
    description: 'Membuka tujuh dari keenam belas akhir di Arsip Akhir.',
    hint: 'Separuh rahasia arsip sudah tersingkap.',
    minEndings: 7,
  },
  arsip_lengkap: {
    id: 'arsip_lengkap',
    kind: 'akhir',
    title: 'Arsip Lengkap',
    description: 'Membuka keenam belas akhir di Arsip Akhir.',
    hint: 'Setiap kartu tersegel masih menunggu dibuka.',
    minEndings: 16,
  },
  tiga_kejutan: {
    id: 'tiga_kejutan',
    kind: 'akhir',
    title: 'Tiga Kejutan',
    description:
      'Membuka tiga akhir twist: Tangan Kanan Dalem, Nama Pertama di Daftar, dan Buku Kedua Tuan Van Loenen.',
    hint: 'Tiga akhir menyimpan kejutan yang paling dalam.',
    endings: ['tangan_dalem', 'nama_pertama', 'buku_kedua'],
  },
  lima_kejutan: {
    id: 'lima_kejutan',
    kind: 'akhir',
    title: 'Lima Kejutan',
    description:
      'Membuka kelima akhir twist: Tangan Kanan Dalem, Nama Pertama di Daftar, Buku Kedua Tuan Van Loenen, Sekutu Sejak 1879, dan Pangeran yang Menjaga.',
    hint: 'Kelima akhir twist sudah menyingkap rahasia yang paling dalam.',
    endings: ['tangan_dalem', 'nama_pertama', 'buku_kedua', 'sekutu_lama', 'pangeran_setia'],
  },
  kebenaran_penuh: {
    id: 'kebenaran_penuh',
    kind: 'akhir',
    title: 'Kebenaran Penuh',
    description:
      'Mencapai akhir Nama yang Ditebus dengan seluruh berkas dan f 50.000 diamankan.',
    hint: 'Berkas tebal, buku dana gelap, daftar nama, dan f 50.000.',
    endings: ['adil'],
  },
};

export function isMedalEarned(medal: MedalDef, ctx: MedalContext): boolean {
  if (medal.flags && !medal.flags.every((flag) => ctx.flags.includes(flag))) return false;
  if (medal.endings && !medal.endings.every((ending) => ctx.unlocked.includes(ending))) return false;
  if (medal.minEndings !== undefined && new Set(ctx.unlocked).size < medal.minEndings) return false;
  return Boolean(medal.flags?.length || medal.endings?.length || medal.minEndings !== undefined);
}

export function getEarnedMedals(ctx: MedalContext): MedalId[] {
  return MEDAL_ORDER.filter((id) => isMedalEarned(MEDALS[id], ctx));
}

export function mergeMedals(
  existing: ReadonlyArray<MedalId>,
  earned: ReadonlyArray<MedalId>,
): MedalId[] {
  const set = new Set<MedalId>([...existing, ...earned]);
  return MEDAL_ORDER.filter((id) => set.has(id));
}

export const WATAK_EPILOGUES: Record<Tone, string> = {
  nalar:
    'Orang-orang di Kepatihan akan mengenangmu sebagai carik yang percaya pada catatan, angka, dan urutan sebab-akibat. Dalam perkara ini, kau menyusun setiap lembar sampai tidak ada celah bagi orang lain untuk membantah. Hanya kau sendiri yang tahu bahwa di balik ketelitian itu, ada hal-hal yang tidak bisa dihitung dengan angka.',
  rasa:
    'Orang-orang akan mengenangmu sebagai carik yang lebih dulu mendengarkan sebelum menghakimi. Kau mengukur kebenaran bukan hanya dari bunyi cap dan tanda tangan, tetapi juga dari kisah Joyo, Kemat, dan orang-orang yang tidak sempat menulis laporannya sendiri. Kadang cara itu membuatmu ragu; kadang justru itulah yang menyelamatkanmu.',
  nyali:
    'Orang-orang akan mengenangmu sebagai carik yang berani melangkah ke depan ketika yang lain memilih diam. Kau tidak menunggu keamanan datang lebih dulu, dan karena itu kau beberapa kali harus membayar mahal. Namun di Kepatihan, cerita tentang orang yang berani berkata di depan Sinuhun akan diceritakan lebih lama daripada cerita tentang orang yang selamat dengan diam.',
  siasat:
    'Orang-orang akan mengenangmu sebagai carik yang bisa membaca arah angin sebelum orang lain membuka jendela. Kau tahu kapan harus bicara, kapan harus menunggu, dan kartu mana yang disimpan sampai saat terakhir. Tidak semua orang menyukai cara itu; sebagian menyebutnya cerdik, sebagian lain menyebutnya berbahaya. Kau membiarkan mereka berdebat.',
};

export function getWatakEpilogue(
  state: { tones?: ToneCounts },
): { tone: Tone; text: string } | null {
  const tone = getWatak(state);
  if (!tone) return null;
  return { tone, text: WATAK_EPILOGUES[tone] };
}

export const ENDINGS: Record<EndingId, EndingDef> = {
  adil: {
    id: 'adil',
    roman: 'I',
    title: 'Nama yang Ditebus',
    kicker: 'Akhir I · Kebenaran penuh',
    summary:
      'Kau membacakan semuanya: brankas, kunci, daftar nama, dan buku dana gelap. Kraton bergetar, tetapi tidak runtuh.',
    paragraphs: [
      'Kau meletakkan buku dana gelap di atas meja, lalu membacakan daftar 127 nama. Suaramu tenang, tetapi setiap nama terdengar seperti batu yang jatuh ke air. Sindunegara menutup wajahnya. Van Loenen berhenti tersenyum ketika kau menyebut angka setoran tahunan dari sindikat gula ke kantor Residen.',
      '“Uang itu tidak hilang,” katamu. “Tujuh puluh lima ribu gulden sudah kembali kepada orang-orang yang tanahnya diambil untuk pabrik gula. Lima puluh ribu masih di gudang Beringharjo, dan sudah diamankan atas perintah Sinuhun. Yang hilang sejak dua puluh tahun lalu bukan uang, melainkan keadilan.”',
      'Wirakusuma mengaku. Ia tidak membela diri. Ia hanya meminta agar pengadilan Kraton, bukan Belanda, yang memutuskan nasibnya. Sinuhun mengabulkannya. Van Loenen pulang dengan map yang tidak sempat dibuka. Sebulan kemudian ia dipindahkan ke Batavia, dan rancangan kontrak pengawas keuangan itu hilang dari meja Residen.',
      'Karena uang yang kau amankan, kas tidak defisit. Sinuhun membatalkan utang tanah Imogiri, mengesahkan pemberian kepada 127 keluarga, dan membentuk panitia kecil untuk memeriksa dana gelap Loji Kebon. Suryalaga ditunjuk memimpinnya. Ia menerima dengan wajah batu, lalu bekerja seolah-olah inilah takhta yang selama ini ia cari.',
      'Wirakusuma dijatuhi hukuman delapan tahun pengasingan di Sumatera. Ayu menolak meminta pengampunan. “Ia berhak membayar,” katanya. “Tetapi ia tetap ayahku.”',
    ],
    variants: [
      {
        when: { minBond: 55 },
        paragraphs: [
          'Setiap bulan, kau menemani Ayu mengirim surat ke Sumatera. Dua tahun kemudian, Sinuhun mengangkatmu menjadi wedana di Kepatihan, dan Ayu membuka sekolah tulis di bekas rumah ayahnya. Pada malam-malam panjang, kalian duduk di serambi, membaca kembali buku kas yang sudah bersih, dan tidak lagi berbicara tentang apa yang hilang.',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu pergi ke Batavia untuk belajar pembukuan, jauh dari Kepatihan dan dari wajahmu. Ia menulis kepadamu sebulan sekali, surat-surat pendek tanpa tanda tanya. Kau membalas setiap surat. Suatu hari nanti, mungkin kalian bertemu lagi sebagai orang-orang yang sudah selesai menebus masa lalu. Malam ini, kau hanya bisa bersyukur karena kebenaran tidak lagi memilih siapa yang harus dikorbankan.',
        ],
      },
    ],
    verdict:
      'Kraton selamat. Loji Kebon mundur. Hukuman dijatuhkan dengan nama yang benar, dan kas kembali kepada yang berhak.',
  },
  setengah: {
    id: 'setengah',
    roman: 'II',
    title: 'Mahkota di Atas Kebenaran',
    kicker: 'Akhir II · Kebenaran yang setengah',
    summary:
      'Wirakusuma jatuh. Tetapi sebagian kebenaran tetap tinggal di balik tembok Loji Kebon.',
    paragraphs: [
      'Kau membacakan apa yang kau punya. Wirakusuma tidak menyangkal. Ia menceritakan brankas, kunci salinan, dan keluarga-keluarga di Imogiri. Ruang sidang gemetar oleh bisik-bisik. Sinuhun mendengarkan tanpa mengubah raut wajah.',
      'Namun ketika kau mencoba menyeret Loji Kebon, Van Loenen bangkit dan menuntut bukti yang lebih kuat. Apa yang kau bawa cukup untuk menjatuhkan seorang bendahara, bukan untuk membongkar kantor Residen. Dan uang yang belum kembali membuat ceritamu terdengar seperti pembenaran atas pencurian.',
      'Wirakusuma dijatuhi hukuman delapan tahun. Kas Kesultanan tetap defisit. Dengan berat hati, Sinuhun menerima pinjaman darurat dari pemerintah kolonial, dan untuk pertama kalinya seorang pengawas Belanda duduk di Kepatihan dengan meja sendiri.',
      'Kau mendapat pangkat karena dianggap menyelamatkan Kraton dari skandal yang lebih besar. Surat pengangkatanmu ditandatangani Sinuhun, tetapi kau tahu beliau menandatanganinya sambil melihat ke jendela.',
    ],
    variants: [
      {
        when: { evidence: ['buku_dana_gelap'] },
        paragraphs: [
          'Buku dana gelap sempat kau bacakan. Van Loenen menyebutnya “catatan pribadi yang tidak terverifikasi”. Karena uang di gudang tidak sempat kau amankan, catatan itu tidak pernah menjadi barang bukti resmi. Buku itu dikembalikan kepadamu dalam amplop tertutup.',
        ],
      },
      {
        when: { evidence: ['daftar_imogiri'] },
        paragraphs: [
          'Daftar 127 nama sempat dibacakan. Namun tanpa buku setoran Loji, daftar itu hanya dianggap sebagai catatan pemberian uang yang tidak sah. Keluarga-keluarga di Imogiri tetap menerima uangnya, lalu harus menghadapi pemeriksaan sebagai penerima barang curian.',
        ],
      },
      {
        when: { flags: ['ayu_bersaksi'] },
        paragraphs: [
          'Ayu bersaksi dengan suara jelas. Ia memegang daftar nama, lalu membacanya satu per satu. Setelah selesai, ia menatapmu sejenak, dan kau melihat sesuatu di matanya yang bukan lagi kepercayaan, melainkan penilaian.',
        ],
      },
      {
        when: { minBond: 55 },
        paragraphs: [
          'Ayu tidak pergi. Ia tinggal di Yogyakarta dan mengajar di sekolah putri, tetapi ia tidak lagi menunggumu di bawah beringin. “Kau melakukan apa yang bisa kau lakukan,” katanya suatu hari. “Aku hanya berharap kau sempat melakukan lebih banyak.”',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu berangkat ke Batavia sebelum musim hujan. Ia meninggalkan sepucuk surat di meja Kepatihan: “Terima kasih sudah menjaga ayahku dari sesuatu yang lebih buruk. Aku tidak bisa tinggal di kota yang membuatku terus mengingat malam itu.”',
        ],
      },
      {
        when: { flags: ['loji_selesai'], notFlags: ['warni_teman'] },
        paragraphs: [
          'Kabar yang kau dengar dari seberang Loji ternyata benar. Juru tulis pribumi sudah membicarakan pengawas kas yang akan duduk di Kepatihan, jauh sebelum surat dari Batavia tiba. Malam itu, ketika pengawas itu benar-benar datang dengan meja sendiri, kau teringat orang-orang yang menertawakan Kraton di bangku panjang. Mereka ternyata tidak sedang bergurau.',
        ],
      },
    ],
    verdict:
      'Wirakusuma membayar. Loji Kebon tetap duduk di Kepatihan. Kau naik pangkat, tetapi tidak semua kemenangan terasa seperti kemenangan.',
  },
  kompromi: {
    id: 'kompromi',
    roman: 'III',
    title: 'Diam yang Berharga',
    kicker: 'Akhir III · Perjanjian berdarah dingin',
    summary:
      'Kau menukar kebenaran dengan masa depan. Kraton selamat, tetapi ada harga yang harus kau bayar sendirian.',
    paragraphs: [
      'Kau meminta waktu sebentar. Van Loenen menerimamu di serambi, jauh dari telinga Sinuhun. Kau menyebut gudang beras di Beringharjo. Kau menyebut buku dana gelap. Lalu kau menawarkan sesuatu yang tidak pernah diajarkan di sekolah Srimanganti: sebuah kesepakatan.',
      'Lima puluh ribu gulden kembali ke kas atas nama “penemuan kembali oleh kantor Residen”. Van Loenen mendapat pujian di Batavia. Rancangan pengawas keuangan ditarik. Wirakusuma “mengundurkan diri karena alasan kesehatan” dan pergi ke rumah keluarganya di Imogiri tanpa pernah diadili. Tujuh puluh lima ribu gulden yang sudah dibagikan tidak pernah disebut lagi.',
      'Sinuhun mengangkatmu menjadi carik kepala, menggantikan Wirakusuma. Mejamu sekarang dekat jendela, dengan kursi yang lebih baik dan gaji yang cukup untuk membeli rumah. Setiap pagi kau melewati Gedhong Kuning, dan setiap pagi kau mempercepat langkah.',
      'Ayu tidak pernah bertanya mengapa ayahnya bebas. Ia hanya menatapmu lebih lama dari biasanya ketika kau datang berkunjung. Suatu sore, ia meletakkan surat pengunduran diri ayahnya di depanmu. “Aku tidak tahu apa yang kau janjikan kepada Van Loenen,” katanya. “Tetapi aku tahu ayah tidak akan pernah menulis surat ini.”',
      'Ia pergi sebelum kau sempat menjelaskan. Mungkin memang tidak ada penjelasan yang cukup.',
    ],
    variants: [
      {
        when: { minBond: 55 },
        paragraphs: [
          'Beberapa bulan kemudian, kau menerima surat tanpa pengirim. Di dalamnya hanya selembar kertas dengan tulisan tangan Ayu: “Aku harap kau tidur nyenyak.” Kau melipatnya dan menyimpannya di laci meja, tempat yang sama sekali tidak aman.',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Kau tidak pernah tahu apakah Ayu pergi ke Batavia atau ke rumah saudaranya di Magelang. Yang kau tahu, setiap kali hujan turun deras, kau teringat malam ketika kau memilih diam dan merasa seolah-olah kau satu-satunya orang yang masih berdiri di ruang itu.',
        ],
      },
      {
        when: { flags: ['peti_ibunda'] },
        paragraphs: [
          'Kertas tua ibumu tetap terlipat di saku dalam, bahkan ketika kau duduk di kursi carik kepala yang baru. Suatu malam kau membukanya lagi dan membaca nama Nyai Martorejo. Kau melipatnya kembali, lalu menyimpannya di laci meja bersama surat Ayu yang tidak pernah kau balas.',
        ],
      },
    ],
    verdict:
      'Kas selamat. Kraton aman. Ayu pergi. Kau duduk di kursi yang lebih baik, di ruang yang terasa semakin sempit.',
  },
  dendam: {
    id: 'dendam',
    roman: 'IV',
    title: 'Dendam yang Diwariskan',
    kicker: 'Akhir IV · Api yang tak terkendali',
    summary:
      'Kau membantu seorang ayah yang terluka membakar masa lalunya. Api itu menyala terang, lalu membakar siapa saja yang berdiri terlalu dekat.',
    paragraphs: [
      'Kau tidak langsung maju. Kau meminta izin berbicara dengan saksi, lalu kembali ke belakang bangsal. Kemat sudah menunggu. Dalam hitungan menit, Wirakusuma keluar lewat pintu belakang Kepatihan dengan buku dana gelap di balik bajunya. Daftar 127 nama kau titipkan kepada Rara Warni untuk dikirim ke redaksi Pewarta di Semarang.',
      'Dua minggu kemudian, surat kabar itu memuat daftar setoran dana gelap dan nama-nama keluarga Imogiri. Pembaca di Batavia marah. Pembaca di Yogyakarta terkejut. Pemerintah kolonial membantah, lalu membentuk komisi yang tidak pernah selesai bekerja. Rancangan pengawas keuangan ditarik, tetapi bukan karena kau—lebih karena Belanda takut skandal itu sampai ke Eropa.',
      'Di dalam Kraton, badai tidak berhenti. Sinuhun memecatmu karena meloloskan tersangka. Suryalaga memanfaatkan kekacauan itu untuk menuntut hak istimewa bagi tanah-tanah rakyat, lalu menjadikan dirinya pusat perhatian. Van Loenen dipindahkan. Wirakusuma menulis surat dari Semarang, tetapi tidak pernah kembali. Ayu tidak lagi berbicara kepada siapa pun tentang malam itu.',
    ],
    variants: [
      {
        when: { flags: ['dengar_gamelan'] },
        paragraphs: [
          'Kau tidak sempat melihat Garebeg tahun itu. Di stasiun Tugu, dentang gamelan Sekaten yang kau dengar di pagongan sunyi masih terngiang di telinga, bercampur bunyi kereta malam. Kau menulis satu paragraf tentang pagongan itu, lalu menyimpannya untuk dirimu sendiri.',
        ],
      },
      {
        when: { minBond: 55 },
        paragraphs: [
          'Ayu menunggumu di stasiun Tugu dengan dua koper dan wajah yang sulit kau baca. “Aku tidak memaafkan ayahku,” katanya. “Tetapi aku tidak bisa membiarkanmu pergi sendirian.” Kalian menumpang kereta malam ke Solo. Di luar jendela, sawah-sawah basah oleh hujan, dan untuk pertama kalinya sejak prolog, kau merasa tidak sedang melarikan diri.',
          'Kau menjadi juru tulis di sebuah surat kabar di Solo. Kau menulis tentang tanah, gula, dan orang-orang kecil yang selalu kalah dalam buku kas. Kadang-kadang, ketika malam sudah larut, kau masih memikirkan brankas di Gedhong Kuning. Apakah keadilan harus selalu lewat pintu belakang?',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu tinggal di Yogyakarta bersama kerabat ibunya. Ia menolak menemuimu sebelum kau berangkat. Di stasiun Tugu, hanya Kemat yang mengantar. “Orang tua itu menang,” katanya pelan. “Tetapi kau juga tidak kalah. Kau hanya kehilangan rumah.”',
          'Kau menjadi juru tulis di sebuah surat kabar di Solo. Kau menulis tentang tanah, gula, dan orang-orang kecil yang selalu kalah dalam buku kas. Kadang-kadang, ketika malam sudah larut, kau masih memikirkan brankas di Gedhong Kuning. Apakah keadilan harus selalu lewat pintu belakang?',
        ],
      },
    ],
    verdict:
      'Skandal terbongkar. Kraton goyah. Kau kehilangan tempatmu, dan tidak semua orang yang kau selamatkan berterima kasih.',
  },
  salah: {
    id: 'salah',
    roman: 'V',
    title: 'Bara di Kepatihan',
    kicker: 'Akhir V · Nama yang salah',
    summary:
      'Kau menunjuk orang yang salah. Van Loenen menerima hadiah itu dengan senang hati.',
    paragraphs: [
      'Kau menyebut satu nama. Di ruang sidang, semua kepala menoleh ke arah yang kau tunjuk. Van Loenen tidak membantah. Ia hanya tersenyum kecil, lalu membuka map kulitnya dan menambahkan satu lembar yang belum pernah kau lihat.',
      'Dalam waktu satu jam, kasus itu berubah menjadi perkara lain. Nama yang kau sebut dianggap dalang pencurian. Sidang ditunda. Marsose mengawal tersangka keluar dari Srimanganti, dan Sinuhun tidak bisa berbuat apa-apa karena bukti yang kau bawa justru memperkuat cerita Van Loenen.',
      'Sebulan kemudian, pengawas keuangan Belanda resmi duduk di Kepatihan. Wirakusuma tidak pernah ditemukan. Tujuh puluh lima ribu gulden di Imogiri menjadi utang yang harus dibayar rakyat kembali kepada tuan tanah. Ayu menatapmu dari seberang jalan suatu pagi, lalu berjalan tanpa menyapa. Kau ingin menjelaskan, tetapi kau sendiri tidak yakin apa yang bisa kau jelaskan.',
      'Kariermu di Kepatihan berakhir tidak lama kemudian. Bukan karena kau dipecat, tetapi karena tidak ada lagi pekerjaan yang bisa kau lakukan dengan jujur. Kau pindah ke kota lain, mengajar menulis kepada anak-anak pasar. Setiap kali ada murid yang bertanya bagaimana cara menemukan kebenaran, kau terdiam cukup lama.',
    ],
    variants: [
      {
        when: { flags: ['target_suryalaga'] },
        paragraphs: [
          'Suryalaga diasingkan ke Ambon tanpa pernah diadili di Kraton. Konon, sebelum berangkat, ia berkata kepada pengawalnya: “Aku memang ingin menjadi raja. Tetapi aku tidak pernah berencana mencuri dari perempuan yang aku cintai.” Ayu tidak pernah tahu apakah itu benar. Kau juga tidak.',
        ],
      },
      {
        when: { flags: ['target_sindunegara'] },
        paragraphs: [
          'Sindunegara menandatangani pengakuan yang menyebut Suryalaga sebagai dalang. Ia dijatuhi hukuman lima belas tahun. Di ruang sidang, ia hanya menatapmu sekali, dengan tatapan orang yang sudah pasrah sejak lama. Kau tahu ia bukan pelaku utama. Kau tahu kau menukar keadilan dengan keamanan Ayu. Tetapi Ayu tetap tidak mau melihatmu.',
        ],
      },
      {
        when: { flags: ['tahu_sekolah_ayu'] },
        paragraphs: [
          'Di kelas menulis untuk anak-anak pasar, kau sering teringat janji yang kau ucapkan kepada Ayu di bawah beringin: mencari tahu dulu sebelum menuduh. Malam itu kau terlalu cepat menyebut nama. Sekarang setiap kali seorang murid bertanya bagaimana menemukan kebenaran, kau menyuruhnya menulis pertanyaan itu di kertas, bukan nama seseorang.',
        ],
      },
    ],
    verdict:
      'Kebenaran kalah oleh nama yang salah. Loji Kebon menguat. Kau hidup dengan akibatnya.',
  },
  gagal: {
    id: 'gagal',
    roman: 'VI',
    title: 'Kas yang Runtuh',
    kicker: 'Akhir VI · Kebenaran tanpa bukti',
    summary:
      'Kau berdiri di depan Sultan dengan tangan kosong. Van Loenen sudah menyiapkan ceritanya.',
    paragraphs: [
      'Kau mulai berbicara, tetapi kata-katamu jatuh satu per satu ke lantai tanpa bergema. Kau menyebut brankas, kunci, dan nama-nama. Van Loenen mendengarkan dengan sabar, lalu bertanya apakah kau membawa dokumen. Kau membuka berkasmu. Lembar-lembar itu terlalu sedikit, atau terlalu lemah, untuk menahan beban tuduhanmu.',
      'Sinuhun menutup mata. Beliau tidak marah. Itu justru lebih buruk. “Cukup,” kata beliau pelan. “Terima kasih, Carik.”',
      'Van Loenen mengambil alih. Dalam waktu seminggu, kas Kesultanan dinyatakan defisit dan berada di bawah pengawasan Belanda. Wirakusuma menghilang tanpa jejak. Sindunegara dipecat. Suryalaga menjadi juru bicara yang paling lantang mengecam campur tangan asing, dan orang-orang mendengarkannya.',
      'Kau dikembalikan ke meja carik biasa, lalu perlahan-lahan tidak lagi dipanggil untuk pekerjaan apa pun. Ayu berhenti menunggumu di bawah beringin. Kau tidak menyalahkannya. Malam itu, kau gagal bukan karena tidak tahu siapa yang bersalah, tetapi karena kau tidak cukup sabar untuk membuktikannya.',
    ],
    variants: [
      {
        when: { flags: ['loji_selesai'], notFlags: ['warni_teman'] },
        paragraphs: [
          'Di los beras dan bangku panjang seberang Loji, harga gula dan beras masih menjadi percakapan sehari-hari. Ketika pengawas Belanda mulai mencatat setiap setoran kas Kraton, kau berdiri di dekat dacing dan menghitung sendiri kepingan uang kecil yang berpindah tangan. Angka itu kecil, tetapi kau bisa membacanya tanpa bantuan siapa pun.',
        ],
      },
    ],
    verdict:
      'Kas jatuh ke tangan Belanda. Pelaku sebenarnya lolos. Kau belajar bahwa kebenaran tanpa bukti hanya menjadi suara.',
  },
  adat: {
    id: 'adat',
    roman: 'VII',
    title: 'Musyawarah di Balik Regol',
    kicker: 'Akhir VII · Keadilan menurut adat',
    summary:
      'Kau menyerahkan berkas kepada Kanjeng Patih, bukan kepada Residen. Kraton mengadili sendiri di balik pintu tertutup.',
    paragraphs: [
      'Kau tidak meletakkan berkas di depan Van Loenen. Kau menyerahkannya kepada Kanjeng Patih, lalu berkata dengan suara yang cukup jelas untuk didengar seluruh bangsal: “Kas ini milik Kraton. Maka yang berhak memeriksa adalah Kraton.”',
      'Van Loenen bangkit untuk membantah, tetapi Sinuhun mengangkat tangan. “Cukup, Meneer. Terima kasih atas perhatianmu.” Sidang Srimanganti ditutup. Pintu bangsal ditutup rapat, dan perkara itu berpindah ke meja Kanjeng Patih di balik regol, tempat tidak ada marsose dan tidak ada map kulit dari Batavia.',
      'Musyawarah berlangsung sampai matahari tinggi. Surat penarikan, tiket gadai, salinan karbon, dan daftar nama dibaca bergantian. Wirakusuma mengaku tanpa dibentak. Ia dijatuhi hukuman berhenti dari jabatannya dan dibuang dari Yogyakarta; keluarganya tidak diusir dari Imogiri, dan 127 keluarga yang sudah menerima bagian mereka tidak dituntut mengembalikannya.',
      'Van Loenen pulang dengan tangan kosong. Karena kas tidak pernah dinyatakan defisit, rancangan pengawas keuangan ditarik kembali ke Batavia. Kraton berdiri utuh. Tetapi kabar tentang dana gelap Loji Kebon dan tanah yang dirampas pada 1879 tidak pernah dibacakan di depan umum. Yang selesai hanya urusan uang; yang lain tetap disimpan rapat di lemari arsip.',
      'Sinuhun memanggilmu sebelum tengah hari. “Kau menjaga kehormatan Kraton,” kata beliau. Kau menghaturkan sembah, lalu keluar. Di halaman, Van Loenen sedang menyalakan cerutu dan tidak menoleh kepadamu.',
    ],
    variants: [
      {
        when: { flags: ['uang_50_diselamatkan'] },
        paragraphs: [
          'Lima puluh ribu gulden dari Beringharjo dibawa kembali ke Gedhong Kuning di bawah pengawalan abdi dalem. Uang itu dicatat sebagai “pengembalian kas”, lalu sebagian diantar diam-diam kepada keluarga-keluarga paling miskin di Imogiri. Tidak ada surat kabar yang menulisnya. Bagi mereka, cukup uang itu datang.',
        ],
      },
      {
        when: { evidence: ['buku_dana_gelap'] },
        paragraphs: [
          'Buku dana gelap Loji sempat dibacakan di ruang tertutup. Kanjeng Patih meminta satu salinan untuk arsip Kraton. Van Loenen tidak pernah tahu bahwa catatan dua puluh tahun itu sekarang berpindah tangan, dan ia tidak pernah bisa memintanya kembali.',
        ],
      },
      {
        when: { minBond: 55 },
        paragraphs: [
          'Ayu menunggumu di serambi. “Ayah berhak dihukum,” katanya. “Tetapi aku tidak tahu apakah aku berhak berterima kasih kepadamu.” Ia pulang ke Imogiri untuk sementara, lalu menulis surat kepadamu setiap bulan. Surat-surat itu tidak pernah menyebut kata keadilan.',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu meninggalkan Kraton tanpa berpamitan. Seorang abdi dalem menyerahkan sepucuk surat kepadamu: “Ayah disidang di ruangan yang pintunya ditutup. Aku hanya berharap kau tidak ikut menutup jendelanya.” Kau melipat surat itu dan menyimpannya di laci meja carik.',
        ],
      },
      {
        when: {
          flags: ['tamansari_selesai'],
          notFlags: ['suryalaga_sekutu', 'suryalaga_lawan', 'suryalaga_diamati'],
        },
        paragraphs: [
          'Usai musyawarah, kau kembali ke Tamansari sekali lagi. Di undakan batu dan lorong tua, suara air masih menetes di dinding yang tidak bisa dibeli dengan gulden. Kau mengerti mengapa sebagian kebenaran lebih baik disimpan di bawah tanah: kota ini sudah terlalu tua untuk kejutan, dan kau baru saja menambah satu lapis dinding di atasnya.',
        ],
      },
    ],
    verdict:
      'Kraton mengadili sendiri dan Loji Kebon tidak mendapat pintu masuk. Tetapi kebenaran yang disimpan di balik regol tidak pernah menjadi milik rakyat.',
  },
  pangeran: {
    id: 'pangeran',
    roman: 'VIII',
    title: 'Pangeran yang Menunggu',
    kicker: 'Akhir VIII · Kekuasaan di tangan pangeran',
    summary:
      'Kau menyerahkan berkas kepada Suryalaga. Ia memakai kebenaran itu untuk menutup pintu Loji Kebon, lalu duduk di dekat takhta.',
    paragraphs: [
      'Kau tidak menyerahkan berkas kepada Sinuhun. Kau berjalan dua langkah ke kiri, ke tempat Kanjeng Pangeran Suryalaga berdiri, lalu meletakkan map itu di tangannya. Selama beberapa detik, tidak ada orang di bangsal yang bernapas.',
      'Suryalaga membuka map perlahan. Ia membaca daftar nama, tiket gadai, dan catatan dana gelap Loji Kebon. Lalu ia tersenyum, bukan senyum pangeran yang santai, melainkan senyum orang yang sudah lama menunggu giliran.',
      '“Tuanku,” katanya kepada Sinuhun, “kas Kraton tidak perlu dijaga orang Belanda. Yang perlu dijaga adalah kehormatan Kraton sendiri.” Ia menyebut tanah-tanah Imogiri yang dirampas pada 1879, lalu menuduh Loji Kebon memakai kas Kraton untuk membiayai pabrik gula. Setiap kalimat diucapkannya dengan nama Van Loenen di depan. Van Loenen tidak bisa menyangkal karena berkas itu ada di tangan lawannya.',
      'Hasilnya cepat. Rancangan pengawas keuangan ditarik. Van Loenen dipindahkan ke Batavia. Wirakusuma dihukum ringan dan dibolehkan pulang ke Imogiri; daftar 127 nama diubah menjadi “surat keputusan pemberian tanah adat”, ditandatangani Suryalaga sebagai ketua panitia. Tujuh puluh lima ribu gulden tidak disebut sebagai uang curian, melainkan sebagai “pemberian yang terlambat”. Suryalaga menjadi orang yang paling sering dipanggil Sinuhun setelah Kanjeng Patih.',
      'Kau diberi kursi di dekat jendela Kepatihan. Setiap orang yang lewat membungkuk lebih dalam kepadamu. Hanya Ayu yang tidak. Ia berdiri di ambang pintu pada suatu sore dan bertanya, “Apakah ayah diselamatkan, atau hanya pangeran itu yang menang?” Kau tidak punya jawaban yang tidak terdengar seperti alasan.',
    ],
    variants: [
      {
        when: { flags: ['uang_50_diselamatkan'] },
        paragraphs: [
          'Lima puluh ribu gulden dari gudang Beringharjo masuk ke kas baru yang dikelola panitia Suryalaga. Setahun kemudian, uang itu sudah berubah menjadi jalan, sumur, dan beberapa rumah batu di Imogiri. Nama Suryalaga dipahat di gerbang sumur-sumur itu. Namamu tidak.',
        ],
      },
      {
        when: { evidence: ['buku_dana_gelap'] },
        paragraphs: [
          'Buku dana gelap tidak dibacakan di depan umum. Suryalaga menyimpannya di laci meja kerjanya, lalu memakainya untuk menekan para penyumbang sindikat gula agar tunduk kepadanya. Kau melihat buku itu sekali lagi ketika mengantar surat. Sampulnya sudah diganti, isinya tidak berubah.',
        ],
      },
      {
        when: { minBond: 55 },
        paragraphs: [
          'Ayu tetap di Yogyakarta, mengajar di sekolah putri dan menolak tinggal di rumah yang disiapkan Suryalaga untuknya. “Ayah sudah pulang,” katanya suatu malam. “Tetapi aku tidak bisa berterima kasih kepada orang yang membuatmu menjadi bayang-bayang.” Ia masih menunggumu di bawah beringin, meski tidak lagi tersenyum lebih dulu.',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu pulang ke Imogiri bersama ayahnya. Sebelum kereta kuda berangkat, ia menoleh kepadamu sekali. Kau mengangkat tangan, tetapi ia tidak membalas. Beberapa bulan kemudian, kau mendengar ia mengajar membaca di surau kampung, memakai nama ibunya, bukan namamu.',
        ],
      },
      {
        when: { flags: ['dengar_gamelan'] },
        paragraphs: [
          'Ketika gamelan Sekaten akhirnya ditabuh di alun-alun, Suryalaga duduk di sisi Sinuhun dan menerima sembah para bupati. Kau mendengar dentang yang sama seperti di pagongan sunyi pagi itu. Bedanya, kali ini dentang itu jatuh di telinga orang yang sudah punya meja sendiri di dekat takhta.',
        ],
      },
    ],
    verdict:
      'Loji Kebon mundur dan Kraton belajar memakai pangerannya sendiri. Kebenaran menjadi alat kekuasaan, dan kau duduk di dekat alat itu.',
  },
  pasar: {
    id: 'pasar',
    roman: 'IX',
    title: 'Suara dari Pasar',
    kicker: 'Akhir IX · Api dari bawah',
    summary:
      'Kau tidak menunggu putusan Sinuhun. Kau membawa daftar 127 nama ke pasar dan surau, dan kota yang selama ini diam mulai bicara.',
    paragraphs: [
      'Kau tidak menaruh map itu di meja Sinuhun. Kau memanggil Kemat, menyerahkan salinan daftar nama dan ringkasan buku setoran Loji Kebon, lalu berkata pelan, “Bawalah ke Pasar Gedhe dan ke surau-surau Kauman. Jangan bilang dari siapa.” Kemat menatapmu sejenak, membungkuk, lalu keluar dari bangsal sebelum Van Loenen sempat berdiri.',
      'Van Loenen menuntut agar penjaga regol menahan utusan itu. Sinuhun hanya berkata, “Biarkan.” Beliau melihatmu lama sekali, seperti orang yang baru pertama kali melihat wajahmu. “Kau tahu apa yang kau lakukan, Carik?” tanya beliau. “Aku tahu, Dalem,” jawabmu. “Ini bukan lagi perkara brankas.”',
      'Menjelang tengah hari, salinan daftar itu sudah berpindah dari tangan ke tangan di los batik dan di serambi surau. Tidak ada surat kabar yang mencetaknya, tetapi di kota sekecil Ngayogyakarta kabar berjalan lebih cepat daripada delman. Orang-orang menyebut angka f 75.000, tanah di Imogiri, dan nama pejabat yang menandatangani surat penarikan. Para pedagang batik, yang di Surakarta sudah sejak 1905 berkelompok dalam Sarekat Dagang Islam, menyimpan selembar salinan di balik meja mereka.',
      'Kantor Residen membantah. Daftar itu disebut “surat palsu yang dibuat seorang carik”. Tetapi ketika para juru tulis pribumi di Loji Kebon sendiri mulai berbisik, dan ketika utusan-utusan dari kampung datang ke Kepatihan menanyakan tanah mereka, bantahan itu terdengar seperti orang yang berbicara di ruang kosong. Rancangan kontrak pengawas keuangan ditarik kembali ke Batavia; Residen tidak mau menandatangani surat yang bisa dibacakan di depan parlemen.',
      'Di Surakarta, perkumpulan pedagang batik itu sudah berganti nama menjadi Sarekat Islam pada 1911, dan pemerintah mengesahkan badannya pada 14 September 1912. Di Yogyakarta, daftar 127 nama menjadi bahan rapat di banyak surau. Pada November tahun yang sama, sebuah perkumpulan bernama Muhammadiyah berdiri di Kauman, dan surau-suraunya ikut membicarakan nasib keluarga Imogiri.',
      'Sinuhun membatalkan utang tanah Imogiri dan mengesahkan pemberian kepada 127 keluarga, tetapi beliau tidak memanggilmu lagi ke Srimanganti. Bulan berikutnya kau diberhentikan dengan hormat dari jabatan carik. “Kau menang, Wira,” kata Kanjeng Patih kepadamu. “Tetapi kau membuat Kraton menang bersama pasar. Itu tidak akan dimaafkan.”',
      'Van Loenen dipindahkan. Wirakusuma diadili di pengadilan Kraton dan dijatuhi hukuman ringan; buku dana gelapnya tidak pernah menjadi barang bukti resmi, karena tidak ada satu pun meja yang mau mencatatnya. Kau membuka kelas menulis di serambi surau Kauman, dan murid-muridmu lebih banyak daripada yang bisa kau tampung.',
    ],
    variants: [
      {
        when: { flags: ['ayu_bersaksi'] },
        paragraphs: [
          'Ayu adalah orang pertama yang membacakan daftar itu dengan suara lantang di halaman surau. Ia tidak meminta izin, dan tidak ada yang berani menghentikannya. Setelah selesai, ia duduk di sampingmu tanpa berkata apa-apa. “Ayah akan membenciku,” katanya kemudian. “Tetapi tidak ada lagi yang bisa kusembunyikan.”',
        ],
      },
      {
        when: { minBond: 55 },
        paragraphs: [
          'Ayu mengajar bersamamu di kelas tulis itu, duduk di bangku paling depan membersihkan papan dan merapikan meja. Pada malam-malam ketika hujan turun, kalian membaca kembali daftar nama yang sudah tidak lagi rahasia, dan ia menyebut setiap nama tanpa terhenti.',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu pergi ke rumah kerabat ibunya di Bantul sebelum musim kemarau. Ia meninggalkan catatan pendek di serambi surau: “Terima kasih sudah membuat nama ayahku tidak dibeli Belanda. Aku belum bisa berterima kasih untuk hal yang lain.”',
        ],
      },
      {
        when: { flags: ['loji_selesai'], notFlags: ['warni_teman'] },
        paragraphs: [
          'Di los-los pasar, para bakul sekarang ikut menyimpan salinan daftar nama di bawah karung gabah. Pedagang kain yang pernah berbicara tentang harga gula di bangku panjang membacanya dengan suara pelan, lalu meneruskannya kepada pembeli berikutnya. Rakyat kecil yang kau dengar sejak pagi itu sudah tahu ke mana kabar harus berjalan.',
        ],
      },
    ],
    verdict:
      'Kebenaran keluar lewat pasar dan surau, bukan lewat meja sidang. Loji Kebon mundur, tetapi Kraton harus berbagi ruang dengan suara rakyat, dan kau membayar harga itu dengan kursimu.',
  },
  loji: {
    id: 'loji',
    roman: 'X',
    title: 'Tiga Ratus Gulden',
    kicker: 'Akhir X · Menyeberang ke Loji',
    summary:
      'Kau meletakkan berkas di meja Van Loenen dan menerima tawarannya. Kasus selesai, kas selamat, dan kau menjadi orang yang paling tahu harga dirinya.',
    paragraphs: [
      'Kau berjalan dua langkah ke kanan, ke meja Van Loenen, lalu meletakkan map itu di depannya. “Tiga ratus gulden sebulan,” katamu pelan. “Itu tawaranku, Meneer.”',
      'Ruang bangsal hening. Suryalaga mengangkat alis. Sindunegara membuka mulut seperti ikan yang terlempar ke darat. Wirakusuma menatapmu lama, lalu menunduk. Sinuhun tidak berkata apa-apa. Beliau hanya memandangmu sampai kau harus mengalihkan pandangan.',
      'Van Loenen menerima map itu dengan dua tangan, seperti menerima hadiah ulang tahun. Surat penarikan, tiket gadai, salinan karbon, daftar nama, buku setoran dana gelap—semuanya dibaca dan dicatat oleh juru tulisnya sendiri. Di depan sidang, kasus berubah menjadi “perkara penggelapan yang berhasil diungkap berkat kerja sama Carik Kepatihan dengan kantor Residen”.',
      'Dalam waktu sebulan, kas Kesultanan dinyatakan defisit. Seorang pengawas Belanda duduk di Kepatihan dengan meja sendiri, dan kontrak yang kau bawa dari Loji Kebon ditandatangani dengan cap Residen. Suryalaga mengecamnya di depan orang banyak, lalu diam-diam meminta bertemu Van Loenen di luar kota. Sindunegara diberhentikan tanpa hormat. Wirakusuma diangkut ke Batavia dan bukunya masuk lemari arsip Loji Kebon.',
      'Kau mendapat meja di ruang juru tulis Residen, dekat jendela yang menghadap Malioboro. Gajimu tepat tiga ratus gulden setiap bulan. Rumahmu beratap genteng, dengan kamar belakang dan pembantu yang memasak nasi setiap pagi. Setiap kali kau melewati regol utara, kau mempercepat langkah.',
      'Ayu menunggumu sekali di dekat Pasar Gedhe. Ia tidak marah, dan itu lebih buruk. “Ayah diseret Belanda,” katanya. “Kau yang memegang kuncinya.” Kau ingin mengatakan bahwa ayahnya mencuri, bahwa kau menyelamatkan Kraton dari utang, bahwa semuanya lebih rumit. Tetapi di depan mata Ayu, semuanya terdengar seperti harga yang sudah kau terima.',
      'Delapan tahun kemudian, apa yang dimulai di meja Van Loenen menjadi kenyataan. Pemerintah Hindia Belanda mendesak reorganisasi agraria, dan pengelolaan tanah-tanah Kraton harus lewat kas daerah di bawah pengawasan Residen. Pada Januari 1921 Sinuhun turun takhta dan menetap di Ambarrukmo; putra beliau, GPH Puruboyo, dinobatkan sebagai Hamengku Buwono VIII pada 8 Februari 1921. Kau masih duduk di meja Loji Kebon ketika itu, dan kau tahu bahwa salah satu jalan menuju hari itu dimulai dari map yang kau letakkan di depan Van Loenen.',
    ],
    variants: [
      {
        when: { flags: ['uang_50_diselamatkan'] },
        paragraphs: [
          'Lima puluh ribu gulden dari gudang Beringharjo dicatat sebagai “barang temuan” dan diantar ke Loji Kebon. Meneer Van Loenen menyebutnya bukti kerja sama yang baik. Di Imogiri, 127 keluarga tetap memegang uang yang sudah dibagikan, lalu diperiksa satu per satu sebagai penerima barang curian.',
        ],
      },
      {
        when: { evidence: ['buku_dana_gelap'] },
        paragraphs: [
          'Buku setoran dana gelap tidak pernah dibacakan di depan Sinuhun. Ia disimpan dalam lemari besi di Loji Kebon, dan suatu sore Van Loenen menunjukkannya kepadamu sambil tersenyum. “Ini catatan paling berharga di kantor ini,” katanya. “Dan sekarang kau ikut menjaganya.”',
        ],
      },
      {
        when: { minBond: 55 },
        paragraphs: [
          'Beberapa bulan kemudian, Ayu menulis surat dari Imogiri. Isinya hanya tiga baris: ia menanyakan apakah kau masih ingat sekolah Srimanganti, lalu meminta agar kau tidak mengirim apa pun. Kau melipat surat itu dan menyimpannya di laci meja Loji, tempat yang tidak pernah dibuka siapa pun.',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu pergi dari Yogyakarta tanpa pesan. Suatu hari kau melihat namanya tertulis di daftar murid sebuah sekolah putri di Bantul, di kertas pengumuman yang ditempel di dinding kantor Residen. Kau membaca baris itu dua kali, lalu kembali bekerja.',
        ],
      },
      {
        when: { flags: ['loji_selesai'], notFlags: ['warni_teman'] },
        paragraphs: [
          'Suatu pagi kau mampir lagi ke seberang Loji Kebon. Orang-orang yang dulu menertawakan pengawas kas sudah tidak ada di bangku panjang. Teman-temannya menunduk ketika kau lewat, lalu kembali berbicara pelan setelah punggungmu membelakangi mereka. Kau duduk di meja Residen, tempat yang dulu hanya bisa mereka lihat dari balik pagar.',
        ],
      },
    ],
    verdict:
      'Kas selamat dan Kraton berdiri di bawah pengawasan. Kau mendapat rumah, meja, dan gaji yang cukup, tetapi setiap gulden di meja itu mengingatkan siapa yang membayarnya.',
  },
  imogiri: {
    id: 'imogiri',
    roman: 'XI',
    title: 'Jalan Kembali ke Imogiri',
    kicker: 'Akhir XI · Keadilan dengan tangan sendiri',
    summary:
      'Kau mengangkat f 50.000 dari gudang Beringharjo dan membawanya ke Imogiri. Tidak ada pengadilan, tidak ada surat kabar—hanya uang yang kembali ke tangan pemiliknya.',
    paragraphs: [
      'Kau tidak menunggu Sinuhun memutuskan. Kau menghaturkan sembah, lalu berkata dengan suara yang terdengar sampai ke sudut bangsal: “Dalem, berkas ini bukan milik Kraton dan bukan milik Loji Kebon. Pemiliknya tinggal di kaki lereng Imogiri. Izinkan hamba mengembalikannya.”',
      'Sinuhun tidak menjawab. Van Loenen bangkit memprotes, tetapi Kemat sudah memegang peta gudang dan dua abdi dalem sudah menunggu di halaman. Kau keluar dari Srimanganti bersama mereka, membuka gudang beras di belakang Toko Sumber Rejeki, dan mengangkat peti f 50.000 di bawah pandangan penjaga pasar yang tidak berani bertanya.',
      'Perjalanan ke Imogiri memakan waktu hampir setengah hari. Di halaman surau di kaki lereng makam raja-raja, kau meletakkan daftar 127 nama di atas meja kayu didampingi para juru kunci. Uang itu dibagi di depan semua orang, satu nama demi satu nama, disaksikan para lurah dan guru mengaji. Tidak ada yang berteriak, dan tidak ada yang bersujud kepadamu. Seorang perempuan tua hanya berkata, “Dua puluh tahun, Mas.”',
      'Van Loenen menuntut agar uang itu dikembalikan ke Loji Kebon sebagai barang bukti. Sinuhun menolak dengan jawaban pendek: uang Kas Cagar Pangan sudah kembali kepada yang berhak, dan kekurangan kas Kraton akan ditambal dari kas pribadi Dalem supaya Residen tidak punya alasan mengirim pengawas. Para priyayi di Kepatihan mengeluh, tetapi tidak ada yang berani menentangnya di muka umum.',
      'Konsekuensinya jatuh kepadamu. Kau diberhentikan dengan hormat dari jabatan carik, dan Van Loenen mencatat namamu sebagai “orang yang menyalahgunakan kepercayaan”. Rancangan kontrak pengawas keuangan ditarik, Wirakusuma tetap diadili tertutup oleh Kraton, dan buku dana gelap Loji beserta daftar setorannya tidak pernah dibacakan. Kau memilih uang yang kembali, bukan rahasia yang terbongkar.',
      'Kau tinggal di Imogiri. Kau menjadi juru tulis bagi para juru kunci makam, mencatat kelahiran, kematian, dan pembagian sawah di buku yang kau jahit sendiri. Setiap Garebeg, orang-orang dari Kraton datang membawa sambatan; setiap kali mereka lewat, kau menunduk seperti dulu, tetapi tanganmu tidak lagi memegang pena untuk Kepatihan.',
    ],
    variants: [
      {
        when: { evidence: ['buku_dana_gelap'] },
        paragraphs: [
          'Sebelum meninggalkan Gedhong Kuning, kau menyalin beberapa halaman buku setoran Loji dan menitipkannya kepada seorang guru mengaji di Imogiri. “Kalau kelak ada yang bertanya siapa yang membayar,” katamu, “buku ini akan menjawab.” Guru itu menyimpannya di bawah balok surau, dan tidak pernah menyebutnya kepada siapa pun.',
        ],
      },
      {
        when: { minBond: 55 },
        paragraphs: [
          'Ayu menyusulmu ke Imogiri dua minggu kemudian dengan dua koper dan buku besar yang sudah bersih dari lembaran sobek. Ia mengajar membaca dan menulis di serambi surau, dan pada sore hari kalian duduk di bawah pohon sawo yang baru berbuah. “Ayah tetap harus membayar,” katanya suatu hari. “Tetapi setidaknya tidak ada lagi yang membayar untukku.”',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu tidak menyusulmu. Ia menulis sekali, dari Bantul, meminta agar kau tidak mencarinya. “Ayah berhak diadili,” tulisnya, “tetapi aku tidak bisa tinggal di rumah yang uangnya berasal dari tanganku sendiri.” Kau menyimpan surat itu di dalam buku catatan kelahiran Imogiri.',
        ],
      },
      {
        when: {
          flags: ['tamansari_selesai'],
          notFlags: ['suryalaga_sekutu', 'suryalaga_lawan', 'suryalaga_diamati'],
        },
        paragraphs: [
          'Di halaman surau, seorang perempuan tua menerima bagiannya sambil menyebut nama Suryalaga. “Katanya dulu tanah ini diambil untuk tebu,” katanya. Kau mengangguk. Nama-nama yang selama ini hanya ada di kertas kini berdiri di depanmu dengan tangan terbuka, dan tidak satu pun menyebut harga tanah.',
        ],
      },
    ],
    verdict:
      'Uang kembali kepada pemiliknya dan Kraton lolos dari pengawas Belanda. Tetapi kebenaran tentang Loji Kebon tetap tersimpan, dan kau menukar kursi di Kepatihan dengan sebidang tanah di kaki lereng Imogiri.',
  },
  tangan_dalem: {
    id: 'tangan_dalem',
    roman: 'XII',
    title: 'Tangan Kanan Dalem',
    kicker: 'Akhir XII · Pengkhianat yang sebenarnya',
    summary:
      'Surat bercap merah itu tidak ditulis Sinuhun. Kau mengenali tangannya: Wirakusuma menulisnya sendiri, dan brankas yang menganga adalah jebakan untuk memancing Loji Kebon.',
    paragraphs: [
      'Kau tidak menunjuk Wirakusuma. Kau mengangkat surat bercap merah yang memanggilmu sejak dini hari, lalu meletakkannya di samping surat-surat dinas Kepatihan yang selama ini kau salin. “Dalem, surat ini bukan tulisan Dalem,” katamu. “Lihat angka tujuhnya. Tanpa ekor. Ini tangan Kanjeng Raden Tumenggung Wirakusuma.”',
      'Wirakusuma tidak membantah. Ia hanya tersenyum lelah, seperti orang yang akhirnya boleh meletakkan beban yang terlalu lama dipikulnya. Sinuhun memandang surat itu lama sekali, lalu berkata pelan, “Aku yang menyuruhnya.”',
      'Beliau menjelaskan: selama dua puluh tahun setoran gelap Loji Kebon bocor ke kantor Residen. Setiap kali Kraton hendak menutupnya, Residen punya alasan untuk mengirim pengawas. “Aku butuh alasan yang lebih besar untuk menolaknya di depan sidang,” kata beliau. “Surat itu, brankas yang kosong, dan uang yang berpindah sebelum Loji sempat menghitungnya. Aku tidak bisa memakai tangan sendiri, Wira. Tangan seorang raja selalu diawasi.”',
      'Van Loenen bangkit dan menuntut agar rancangan kontrak pengawas keuangan segera ditandatangani. Sinuhun menjawab dengan suara tenang bahwa Kas Cagar Pangan dibuka atas perintahnya sendiri, bahwa uang itu sedang dibagikan kepada orang-orang yang tanahnya diambil untuk pabrik gula, dan bahwa tidak ada satu pun pasal dalam kontrak politik yang melarang seorang Sultan membayar utang tanahnya sendiri. Map kulit itu tetap tertutup. Rancangan kontrak ditarik kembali ke Batavia.',
      'Wirakusuma diberhentikan selama tiga bulan, lalu diangkat kembali dengan nama yang sudah dibersihkan. Tanah di Imogiri diganti dengan surat kekancingan atas nama para pemilik lama, dan sisa uang yang belum dibagikan dititipkan kepada lumbung desa di kaki Gunung Merak. Di Kepatihan, Sindunegara mendapat hukuman pangkat karena menguncir kunci Patih.',
      'Kau tidak lagi menyimpan rahasia di balik bajumu. Surat-surat Kepatihan kau catat rangkap dua, dan setiap malam kau memeriksa sendiri angka-angka itu. Bulan November 1912, ketika perkumpulan Muhammadiyah berdiri di Kauman, sekolah-sekolahnya memakai cara mencatat yang rapi; kau sering mampir melihat murid-muridnya menulis angka.',
      'Wirakusuma terus mengajarimu, bukan cara menulis, melainkan cara membaca tangan orang. “Surat yang paling berbahaya,” katanya suatu sore, “adalah surat yang ditulis oleh orang yang paling dipercaya.” Kau tidak pernah lagi lupa melihat angka tujuh tanpa ekor.',
    ],
    variants: [
      {
        when: { flags: ['ayu_bersaksi'] },
        paragraphs: [
          'Ayu berdiri di samping ayahnya ketika Sinuhun memulihkan nama baik Wirakusuma. Ia tidak berkata apa-apa, tetapi tangannya menggenggam lengan baju ayahnya seperti anak kecil. Sesudah sidang, ia menoleh kepadamu. “Kau menebak tangan ayahku dari angka tujuh,” katanya. “Aku tidak tahu apakah aku harus marah atau bangga.”',
        ],
      },
      {
        when: { minBond: 55 },
        paragraphs: [
          'Ayu tetap mengajar di serambi rumahnya pada pagi hari, dan sorenya ia menyalin surat-surat Kepatihan bersamamu. Ia menertawakan dirimu karena tidak bisa membedakan angka satu dan tujuh, lalu mengajarkan cara membacanya sampai kau hafal.',
        ],
      },
      {
        when: { maxBond: 49 },
        paragraphs: [
          'Ayu menghadap ayahnya sekali di ruang tamu Kepatihan, lalu kembali ke Bantul. Ia mengirim catatan pendek: “Terima kasih sudah menjaga nama ayahku.” Tidak ada alamat pengirim. Kau melipat catatan itu dan menyimpannya di antara salinan surat-surat dinas.',
        ],
      },
      {
        when: { flags: ['ingat_tujuh'] },
        paragraphs: [
          'Sejak malam di ruang brankas, kau tidak pernah lagi melewatkan angka tujuh di surat mana pun. Di meja Kepatihan, kau memeriksa setiap salinan surat Sinuhun dua kali: bukan karena curiga kepada Dalem, tetapi karena kau tahu tangan yang paling dipercaya bisa menulis apa saja. Wirakusuma tidak pernah bertanya mengapa kau begitu teliti. Ia hanya tersenyum, seperti orang yang sudah menanam benih dan melihatnya tumbuh.',
        ],
      },
    ],
    verdict:
      'Pencuri yang kau kejar ternyata tangan kanan raja. Kraton menang tanpa membacakan rahasia Loji di depan umum, dan kau belajar bahwa pengkhianat dan orang paling setia kadang menulis dengan tangan yang sama.',
  },
  nama_pertama: {
    id: 'nama_pertama',
    roman: 'XIII',
    title: 'Nama Pertama di Daftar',
    kicker: 'Akhir XIII · Penyelidik yang ternyata korban',
    summary:
      'Kau membuka daftar 127 nama, dan baris pertama membuatmu berhenti bernapas: Nyai Martorejo, ibumu. Sawah di Imogiri yang dirampas pada 1879 adalah warisan keluargamu sendiri.',
    paragraphs: [
      'Kau membentangkan daftar nama itu di depan sidang, lalu berhenti di baris pertama. “Nyai Martorejo. Imogiri. Dua bahu sawah di lereng Gunung Merak.” Nama itu kau kenal dari batu nisan di makam keluarga, dari peti kayu di bawah tempat tidurmu, dan dari kertas tua yang kau simpan di saku sejak sebelum fajar.',
      'Ibumu lahir di Imogiri. Ketika Undang-undang Agraria 1870 membuka jalan bagi konsesi tebu bermodal besar, sawah nenekmu disewa paksa dengan surat pengakuan utang bertahun 1879. Ayahmu, carik muda di Kepatihan, adalah orang yang menyalin surat itu, dan namanya tertulis di kolom saksi. Sejak itu ibumu tidak pernah mau kembali ke kampungnya.',
      'Selama ini kau mengira kau hanya mencatat urusan orang lain. Di depan mata para priyayi yang menunduk, kau menyadari bahwa surat-surat yang kau salin setiap hari adalah surat yang sama yang mengusir keluargamu sendiri dari tanahnya.',
      '“Aku bukan saksi yang berdiri di luar daftar ini, Dalem,” katamu. “Aku orang pertama di daftar ini.” Wirakusuma menatapmu dengan pandangan yang aneh, seperti orang yang baru melihat wajahmu untuk pertama kali. “Kalau aku tahu nama ibumu ada di situ,” katanya pelan, “aku tidak akan membiarkanmu ikut perkara ini.”',
      'Sinuhun memerintahkan agar nama itu dicatat sebagai nama pertama yang dikembalikan. Tanah di Imogiri diserahkan kembali kepada para pemilik lama dengan surat kekancingan, dan f 50.000 yang tersisa di gudang beras Beringharjo dibagi di depan surau di kaki lereng. Bagianmu tidak kau ambil. Kau titipkan untuk lumbung desa. “Tanah ini milik semua orang di lereng ini,” katamu. “Termasuk anak-anak yang belum lahir.”',
      'Wirakusuma diadili oleh Kraton secara tertutup dan dijatuhi hukuman yang ringan karena ia telah mengembalikan uang pada bagian yang lebih besar. Kau meletakkan jabatan carik, lalu pindah ke Imogiri. Di sana kau mendirikan kelas menulis di serambi surau, tepat di bawah pohon sawo, dan mencatat kelahiran serta kematian warga di buku yang kau jahit sendiri.',
      'Bertahun-tahun kemudian, ketika juru kunci menunjukkan baris nama di batu nisan keluarga, kau hanya mengangguk. Nama pertama di daftar itu sudah lama tidak lagi menjadi rahasia.',
    ],
    variants: [
      {
        when: { flags: ['ayu_bersaksi'] },
        paragraphs: [
          'Ayu membacakan daftar itu dari baris kedua sampai terakhir, karena kau tidak sanggup melanjutkan setelah baris pertama. Suaranya tidak bergetar. Setelah selesai, ia berkata, “Sekarang aku tahu mengapa kau begitu keras kepala soal tanah di Imogiri.”',
        ],
      },
      {
        when: { maxBond: 49 },
        paragraphs: [
          'Ayu tidak mengikutimu ke Imogiri. Ia menulis sekali dari Bantul: “Ayahku mencuri uang untuk orang-orang yang tanahnya diambil, dan kau salah seorang dari mereka. Aku tidak tahu lagi harus malu kepada siapa.” Kau menyimpan surat itu di dalam buku catatan kelahiran Imogiri.',
        ],
      },
      {
        when: { flags: ['peti_ibunda'] },
        paragraphs: [
          'Kertas tua dari peti ibumu kini kau simpan di dalam buku catatan kelahiran Imogiri, di samping surat pengakuan utang 1879. Setiap kali kau membuka buku itu untuk mencatat kelahiran seorang anak, matamu berhenti sebentar di nama Nyai Martorejo. Kau tidak lagi membaca nama itu sebagai awal tuduhan, melainkan sebagai awal jalan pulang.',
        ],
      },
    ],
    verdict:
      'Penyelidik yang paling keras mengejar pencuri ternyata korban pertama dalam daftar. Kau menukar kursi Kepatihan dengan sebidang tanah di kaki Gunung Merak, dan kali ini kau tahu persis untuk siapa tanah itu.',
  },
  buku_kedua: {
    id: 'buku_kedua',
    roman: 'XIV',
    title: 'Buku Kedua Tuan Van Loenen',
    kicker: 'Akhir XIV · Pencuri di mejanya sendiri',
    summary:
      'Buku setoran gelap dan buku rekening pribadi Van Loenen saling melengkapi: uang yang dicuri dari Kraton tidak pernah sampai ke Batavia. Selama ini kau berhadapan dengan pencuri, bukan wakil pemerintah.',
    paragraphs: [
      'Kau membuka dua buku berdampingan di atas meja Srimanganti. Di kiri, buku setoran dana gelap Loji Kebon. Di kanan, buku kecil bersampul hijau yang kau lihat di ruang juru tulis: rekening pribadi H. van Loenen di De Javasche Bank. Angka demi angka cocok, sampai ke sen terakhir.',
      '“Dana gelap itu tidak pernah masuk kas Loji Kebon, Meneer,” katamu. “Tidak pernah sampai ke Batavia. Setoran sindikat gula masuk ke rekening Tuan sendiri. Rancangan pengawas keuangan itu bukan untuk menjaga kas Kraton, melainkan untuk menutup kekurangan Tuan dan membuka jalan ke uang Dalem.”',
      'Ruang bangsal hening. Suryalaga tertawa pendek, lalu berhenti, karena ia sadar tawaran pernikahan dan utang yang ia banggakan itu hanyalah umpan orang yang lebih lapar darinya. Van Loenen membuka mulut, menutupnya, lalu duduk kembali perlahan. Slip setoran yang kau pegang menunjukkan bahwa uang muka dari sindikat gula dibayarkan kepada seorang pejabat, bukan kepada pemerintah.',
      'Sinuhun memandang Van Loenen lama sekali. “Aku mengira aku berhadapan dengan pemerintah Hindia Belanda,” kata beliau. “Ternyata aku berhadapan dengan seorang pencuri.” Beliau memerintahkan surat disiapkan untuk Gubernur Jenderal di Batavia. Pemeriksa keuangan pemerintah kolonial datang tiga minggu kemudian, dan lemari besi di Loji Kebon dibuka di depan notaris.',
      'Van Loenen diberhentikan dari jabatannya dan dikirim pulang dengan kapal Pos. Buku setoran dan rekening pribadinya menjadi barang bukti di pengadilan kolonial. Sindikat gula yang selama ini membayar setoran diam-diam harus mengembalikan uang yang pernah diambil dari kas Kraton. Rancangan kontrak pengawas keuangan dibatalkan karena yang menandatanganinya sendiri sudah ternyata curang.',
      'Wirakusuma tetap diadili oleh Kraton, tetapi Sinuhun mengakui bahwa sebagian uang telah dipakai untuk hal yang beliau sendiri restui. Hukuman itu ringan, dan tanah di Imogiri tidak lagi menjadi sengketa. Di Kepatihan, Kau diminta menyusun tata tertib pencatatan kas: setiap setoran dicatat rangkap dua dan ditandatangani tiga orang.',
      'Suatu pagi kau berdiri di depan jendela ruang juru tulis Loji Kebon yang sudah berganti nama. Di jalan bawah sana, orang-orang lewat seperti biasa. Kau mengingat ketakutanmu pagi itu, dan tertawa pelan: orang yang paling kau takuti sejak fajar ternyata adalah orang yang paling takut.',
    ],
    variants: [
      {
        when: { flags: ['ayu_bersaksi'] },
        paragraphs: [
          'Ayu membacakan nama-nama di buku rekening itu dengan suara jernih, satu per satu, di depan para priyayi yang tidak berani berpaling. Ketika sampai pada angka terakhir, ia menoleh kepada Van Loenen dan berkata, “Sekarang kau tahu bagaimana rasanya diawasi.”',
        ],
      },
      {
        when: { flags: ['uang_50_diselamatkan'] },
        paragraphs: [
          'Lima puluh ribu gulden dari gudang beras Beringharjo dikembalikan ke kas Kraton setelah diperiksa sebagai barang bukti. Kemat mengawal angkutan itu dengan dua abdi dalem, dan tidak seorang pun di sepanjang jalan bertanya apa isi peti yang mereka bawa.',
        ],
      },
      {
        when: { maxBond: 49 },
        paragraphs: [
          'Ayu menikah dengan seorang guru sekolah di Bantul tiga tahun kemudian. Ia mengirim kabar lewat Rara Warni. Kau tidak datang, tetapi kau mengirim buku tulis dan pensil untuk sekolah di kampungnya.',
        ],
      },
      {
        when: { flags: ['warni_teman'] },
        paragraphs: [
          'Rara Warni dipanggil menghadap notaris sebagai saksi. Dengan suara rata ia menceritakan buku kecil bersampul hijau di meja Van Loenen dan angka-angka yang tidak pernah masuk buku besar Loji. Setelah selesai, ia menoleh kepadamu sekali. “Aku hanya mengetik,” katanya pelan. “Tetapi aku ingat semua yang aku ketik.” Kau mengangguk. Tidak ada orang yang mengingatnya lebih baik daripada Warni.',
        ],
      },
    ],
    verdict:
      'Musuh yang paling kau takuti ternyata mencuri dari kantornya sendiri. Kraton selamat, Batavia membuka lemari besinya, dan kau tetap di Kepatihan dengan cara mencatat yang baru.',
  },
  sekutu_lama: {
    id: 'sekutu_lama',
    roman: 'XV',
    title: 'Sekutu Sejak 1879',
    kicker: 'Akhir XV · Dua tangan di akta lama',
    summary:
      'Wirakusuma dan Van Loenen pernah menandatangani akta perampasan yang sama. Pencuri yang membagi uang kepada rakyat ternyata ikut membuka jalan bagi sindikat gula sejak 1879.',
    paragraphs: [
      'Kau meletakkan salinan akta 1879 di samping tiket gadai, surat penarikan, dan salinan kontrak pengawas. “Akta ini ditandatangani Kanjeng Raden Tumenggung Wirakusuma,” katamu. “Tanda tangannya sama dengan tanda tangan di surat penarikan. Dan di kolom penerima kuasa ada nama H. van Loenen. Ayahku hanya saksi yang menyalinnya.”',
      'Ruang bangsal hening. Wirakusuma memandang kertas itu lama sekali, lalu mengangguk. “Aku masih dua puluh tahun,” katanya pelan. “Aku mengira dengan ikut mengesahkan akta itu aku bisa membantu keluarga-keluarga di Imogiri. Belanda memberi bagian, dan aku menerima. Setelah itu aku tidak pernah bisa berhenti membayar.” Van Loenen bangkit dan menyebut akta itu palsu, tetapi Sinuhun sudah membandingkan angka tujuh tanpa ekor pada tanda tangan itu dengan buku besar Kepatihan.',
      '“Kau mencuri untuk menutup pencurianmu sendiri,” kata Sinuhun kepada Wirakusuma. “Dan kau, Meneer, kau mencuri dari takhta yang kau katakan ingin kau jaga.” Beliau memerintahkan agar akta 1879 dan seluruh buku setoran diserahkan kepada pemeriksa yang dikirim dari Batavia, bukan kepada kantor Residen.',
      'Van Loenen dikirim pulang dengan kapal Pos. Wirakusuma diadili di Kraton untuk dua perkara sekaligus: perampasan tanah tahun 1879 dan pengambilan kas tahun 1912. Namanya tidak dibersihkan. Tanah di Imogiri dikembalikan kepada 127 keluarga dengan surat kekancingan, dan rancangan pengawas keuangan ditarik kembali karena orang yang menandatanganinya sudah terbukti mencuri.',
      'Kau kembali ke meja carik. Di rak arsip, bundel akta 1879 tidak lagi tersembunyi di belakang peta batas desa. Setiap kali membuka lemari itu, kau ingat bahwa keadilan tidak pernah cukup dibayar dengan uang curian, dan bahwa dua orang yang paling bersalah malam itu pernah duduk di meja yang sama tiga puluh tiga tahun lalu.',
    ],
    variants: [
      {
        when: { minBond: 55 },
        paragraphs: [
          'Ayu menunggumu di bawah beringin keesokan paginya. “Ayahku bukan orang suci,” katanya. “Tetapi aku tidak menyangka kau akan menemukan tanda tangan ayahku di akta yang sama.” Ia menggandeng lenganmu, lalu mengajakmu berjalan ke arah Pasar Gedhe. “Aku butuh waktu,” lanjutnya. “Tetapi aku tidak ingin menghadapinya sendirian.”',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu meninggalkan Yogyakarta tanpa berpamitan. Seorang abdi dalem menyerahkan catatan pendek di mejamu: “Ayahku membayar dua kali untuk kesalahan yang sama. Aku tidak bisa membencimu karena menemukan keduanya.” Kau melipat catatan itu dan menyimpannya di dalam bundel akta 1879.',
        ],
      },
    ],
    verdict:
      'Pencuri yang membagi uang kepada rakyat ikut menandatangani perampasan tanah pada 1879. Kraton menjatuhkan dua nama sekaligus, dan Imogiri tidak lagi berutang kepada siapa pun.',
  },
  pangeran_setia: {
    id: 'pangeran_setia',
    roman: 'XVI',
    title: 'Pangeran yang Menjaga',
    kicker: 'Akhir XVI · Umpan di balik takhta',
    summary:
      'Suryalaga tidak pernah ingin merebut takhta. Ia memakai kabar ambisinya sebagai umpan untuk menarik sindikat gula ke dalam perangkap, dan berkasmu menutup perangkap itu.',
    paragraphs: [
      'Kau meletakkan map itu di tangan Suryalaga, lalu berkata dengan suara yang terdengar sampai ke sudut bangsal: “Kanjeng Pangeran sudah bekerja untuk Dalem sejak sebelum perkara ini dimulai. Ia hanya berpura-pura lapar takhta supaya Loji Kebon mendekatinya.”',
      'Suryalaga menerima map itu, lalu menyerahkannya kepada Sinuhun. “Ampun, Dalem. Umpan ini sudah selesai.” Dari balik kainnya ia mengeluarkan bundel surat: tawaran utang dari sindikat gula, janji komisi dari pabrik, dan permintaan Van Loenen agar ia meminjamkan nama untuk menekan Kraton. “Mereka mengira aku bisa dibeli,” katanya. “Mereka tidak tahu bahwa setiap huruf yang mereka kirim aku salin untuk kakakku.”',
      'Van Loenen memucat. Rancangan kontrak pengawas keuangan yang ia bawa menjadi bukti terakhir: nama Suryalaga tercantum sebagai orang yang akan membantu pengawas Belanda masuk ke Kepatihan, dengan imbalan tanah-tanah Imogiri yang belum dibagikan. Sinuhun memerintahkan agar seluruh surat dan salinan kontrak dikirim kepada Gubernur Jenderal. Rancangan kontrak itu ditarik kembali ke Batavia.',
      'Wirakusuma tetap diadili oleh Kraton, tetapi Sinuhun mengakui bahwa sebagian uang telah kembali kepada keluarga Imogiri. Hukumannya ringan. Suryalaga menolak hadiah dan meminta satu hal saja: sebuah panitia kecil untuk mendata kembali tanah-tanah Imogiri, dengan nama para janda dan petani di depan. “Aku memang ingin memerintah suatu hari,” katanya sesudah sidang. “Tetapi aku tidak mau memerintah dengan tanah yang dirampas dari orang yang sudah kehilangan segalanya.”',
      'Kau diminta menyusun tata tertib baru untuk arsip Kepatihan. Setiap surat dicatat rangkap dua, dan setiap tanah dicatat dengan nama pemiliknya, bukan nama pejabat yang menandatanganinya. Di laci mejamu, kau menyimpan salinan surat Sinuhun kepada Suryalaga. Di kolom bawahnya ada satu baris pendek: “Jangan sampai ada yang tahu, termasuk Wira.”',
    ],
    variants: [
      {
        when: { minBond: 55 },
        paragraphs: [
          'Ayu mendengar semuanya dari belakang ayahnya. “Aku hampir percaya ia benar-benar ingin menikahiku,” katanya pelan, lalu tersenyum. “Hampir.” Ia menoleh kepadamu dengan wajah yang sudah lama tidak kau lihat di bawah beringin. “Kau berani menyerahkan berkas kepada orang yang kau curigai. Aku ingin belajar melakukan hal yang sama.”',
        ],
      },
      {
        when: { maxBond: 54 },
        paragraphs: [
          'Ayu pulang ke Bantul sebelum matahari terbenam. Beberapa minggu kemudian ia mengirim catatan pendek tanpa alamat pengirim: “Aku benci cara Suryalaga berbicara tentang aku. Tetapi aku lega ia tidak benar-benar ingin menikahiku, dan aku lega ayahku tidak dibeli Belanda.” Kau menyimpan catatan itu di samping salinan surat Sinuhun.',
        ],
      },
    ],
    verdict:
      'Pangeran yang dikira lapar takhta ternyata memancing sindikat gula. Loji Kebon tumbang bukan karena ambisinya, melainkan karena kesetiaan yang berhasil kau baca.',
  },
};

export const SCENES: Record<SceneId, Scene> = {
  surat: {
    id: 'surat',
    chapter: 1,
    title: 'Surat dari Orang yang Tak Boleh Disebut',
    location: 'Kepatihan — kamar carik',
    date: 'Maret 1912 · pukul 04.10',
    paragraphs: [
      'Kau terbangun bukan karena suara, melainkan karena bau minyak kelapa yang masih menempel di udara. Seorang abdi dalem berdiri di ambang kamar, wajahnya tertutup kain batik dan hanya matanya yang bergerak. Di tangannya ada lilin dan sepucuk surat bersegel lilin merah.',
      '“Dari Dalem,” katanya singkat. Ia meletakkan surat itu di meja, membungkuk, lalu pergi tanpa menunggu jawaban. Di luar, kota Ngayogyakarta masih gelap. Hanya ayam-ayam di Kandang Menjangan yang sudah ribut menyambut fajar yang belum tiba.',
      'Kau Raden Mas Wira, carik di Kepatihan. Dua puluh enam tahun. Lulusan sekolah Srimanganti, tempat anak-anak priyayi belajar menulis, menghitung, dan diam. Kau mengenal segel di surat itu: cap pribadi Sri Sultan Hamengku Buwono VII. Tiga malam lagi Garebeg Mulud akan memenuhi alun-alun dengan gamelan dan orang-orang yang datang untuk melihat wajah raja. Malam ini, surat itu memanggilmu.',
    ],
    choices: [
      {
        text: 'Periksa segel dan angka pada surat sebelum berangkat.',
        hint: 'Teliti dulu sebelum percaya.',
        tone: 'nalar',
        effects: { addEvidence: ['surat_sandi'] },
        next: 'surat_baca',
      },
      {
        text: 'Tanyai utusan itu siapa lagi yang tahu isi surat.',
        hint: 'Dengarkan desas-desus di balik pintu.',
        tone: 'rasa',
        next: 'surat_baca',
      },
      {
        text: 'Kenakan pakaianmu dan berangkat segera.',
        hint: 'Waktu lebih berharga daripada kecurigaan.',
        tone: 'nyali',
        next: 'brankas_1',
      },
      {
        text: 'Buka peti kayu ibumu sebelum berangkat. Ada kertas tua di dalamnya.',
        hint: 'Ibumu berasal dari Imogiri. Ada nama dan selembar surat yang belum pernah kau baca.',
        tone: 'rasa',
        next: 'sela_ibunda',
      },
    ],
  },

  surat_baca: {
    id: 'surat_baca',
    chapter: 1,
    title: 'Angka di Bawah Cap Merah',
    location: 'Kepatihan — kamar carik',
    date: 'Maret 1912 · pukul 04.20',
    paragraphs: [
      'Angka itu ditulis dengan tangan rapi: f 125.000. Seratus dua puluh lima ribu gulden. Cukup untuk memberi makan seluruh kawedanan selama musim paceklik, atau membangun tiga sekolah. Di bawahnya hanya satu baris: “Kas Cagar Pangan, Gedhong Kuning. Jangan sampai Residen tahu.”',
      'Kau membaca ulang kalimat terakhir. Tidak ada kata perintah. Tidak ada cap jabatan. Hanya cap pribadi, angka, dan satu kalimat yang cukup untuk membuat seorang carik kehilangan pekerjaan—atau nyawanya.',
    ],
    next: 'brankas_1',
    nextLabel: 'Lipat surat, ambil lampu, berangkat',
  },

  sela_ibunda: {
    id: 'sela_ibunda',
    chapter: 1,
    title: 'Cerita Sela: Peti Kayu di Bawah Tempat Tidur',
    location: 'Kepatihan — kamar carik',
    date: 'Maret 1912 · pukul 04.25',
    paragraphs: [
      'Sebelum keluar, kau menarik peti kayu dari bawah tempat tidur. Peti itu peninggalan ibumu, dan sejak ia meninggal sepuluh tahun lalu belum pernah kau buka. Bau kapur barus dan kain tua langsung memenuhi kamar. Di dalamnya ada sehelai kain batik lereng, surat pengakuan utang bertahun 1879, dan sepotong kertas berisi nama.',
      'Ibumu lahir di Imogiri, di kaki Gunung Merak, tempat para juru kunci menjaga makam raja-raja. Pada 1879, ketika Undang-undang Agraria 1870 sudah membuka jalan bagi konsesi tebu bermodal besar, dua bahu sawah nenekmu disewa paksa untuk perkebunan. Surat pengakuan utang itu ditandatangani di hadapan priyayi kecamatan, dan saksi pertamanya adalah ayahmu, carik muda yang menyalin surat itu dengan tangan rapi.',
      'Ibumu tidak pernah mau membicarakan tanah itu. Ia hanya menyimpan kain batiknya, lalu pindah ke Kepatihan mengikuti ayahmu. Pada 1902 ayahmu melaporkan kecurangan sebuah pabrik gula kepada Sinuhun, seperti yang ditulisnya dalam catatan kecil di sela buku besar; ia dipecat tidak lama kemudian. Ibumu jatuh sakit dan meninggal di rumah sakit tanpa biaya. Sejak itu kau mengira keluargamu hanya korban orang Belanda.',
      'Kau membaca kertas tua itu di bawah lampu. Tulisannya sudah pudar, tetapi satu baris masih jelas: “Nyai Martorejo, Imogiri, dua bahu sawah di lereng.” Ibumu. Kau melipat kertas itu dan menyimpannya di saku dalam, lalu mengambil lampu dan keluar.',
    ],
    choices: [
      {
        text: 'Bawa kertas itu. Baca surat Sinuhun di meja.',
        hint: 'Kau mengingat asal ibumu. Untuk apa ingatan itu nanti, belum kau tahu.',
        tone: 'rasa',
        effects: { flags: ['peti_ibunda'] },
        next: 'surat_baca',
      },
    ],
  },

  brankas_1: {
    id: 'brankas_1',
    chapter: 1,
    title: 'Brankas yang Menganga',
    location: 'Kraton — Gedhong Kuning',
    date: 'Maret 1912 · pukul 04.50',
    paragraphs: [
      'Gedhong Kuning masih dingin ketika kau tiba. Di tengah ruang, sebuah brankas baja berwarna zaitun menganga seperti mulut yang lupa cara menutup. Rak-rak di sekitarnya menyimpan buku kas, kotak segel, dan beberapa peti kayu yang tutupnya terlepas. Tidak ada uang di dalam.',
      'Mbah Joyo, juru kunci yang sudah tiga puluh tahun menjaga pintu ini, duduk di lantai dengan tatapan kosong. Di dekat tangannya ada cangkir tanah liat yang masih berbau jahe. “Aku hanya minum,” bisiknya berulang-ulang. “Aku hanya minum, Mas.”',
      'Di ambang pintu berdiri Kanjeng Raden Tumenggung Sindunegara, wakil Kanjeng Patih. Kemeja besorohnya basah oleh keringat meski pagi belum panas. Di belakangnya, santai seperti orang yang baru pulang dari pasar, Kanjeng Pangeran Harya Suryalaga tersenyum.',
      '“Carik Kepatihan,” kata Suryalaga. “Sinuhun memilih orang yang tepat. Atau mungkin orang yang paling mudah disalahkan. Kita akan lihat nanti.”',
    ],
    choices: [
      {
        text: 'Periksa brankas dan lantai di sekitarnya.',
        hint: 'Cari jejak yang tidak dilihat orang lain.',
        tone: 'nalar',
        next: 'brankas_periksa',
      },
      {
        text: 'Tenangkan Mbah Joyo, lalu tanyai dia perlahan.',
        hint: 'Kesaksian orang tua bisa lebih berharga dari sidik jari.',
        tone: 'rasa',
        next: 'brankas_joyo',
      },
      {
        text: 'Amati reaksi Sindunegara dan Suryalaga.',
        hint: 'Biarkan mereka merasa aman, lalu perhatikan gerak-geriknya.',
        tone: 'nyali',
        next: 'brankas_amati',
      },
    ],
  },

  brankas_periksa: {
    id: 'brankas_periksa',
    chapter: 1,
    title: 'Tidak Ada yang Dijebol',
    location: 'Kraton — Gedhong Kuning',
    date: 'Maret 1912 · pukul 05.05',
    paragraphs: [
      'Kau berlutut di depan brankas. Tidak ada bekas congkel pada pintu baja. Engsel utuh, tuas dalam tidak bengkok. Jam kecil di balik penutup kuningan berhenti di angka dua lewat sepuluh. Brankas ini dibuka oleh orang yang tahu kuncinya, bukan oleh pencuri yang nekat.',
      'Lalu kau melihatnya: goresan halus di sekitar lubang kunci, seperti bekas kunci yang terlalu sering diputar. Di lantai, butiran lilin merah muda menempel pada ubin. Hanya dua orang yang memegang kunci brankas ini—Kanjeng Patih dan bendahara, Raden Tumenggung Wirakusuma. Dan kau baru saja menemukan jejak kunci ketiga.',
    ],
    choices: [
      {
        text: 'Berdiri dan hadapi kedua pria di ambang pintu.',
        tone: 'nalar',
        effects: { addEvidence: ['brankas_paksa', 'kunci_rangkap'], trust: 2 },
        next: 'brankas_dua',
      },
    ],
  },

  brankas_joyo: {
    id: 'brankas_joyo',
    chapter: 1,
    title: 'Cincin Batu Hijau',
    location: 'Kraton — Gedhong Kuning',
    date: 'Maret 1912 · pukul 05.05',
    paragraphs: [
      'Kau menyingkirkan cangkir itu dan duduk di samping Mbah Joyo. Suaramu direndahkan. Kau menyebut namanya, bukan pangkatmu. Perlahan, mata tua itu menemukan kembali sesuatu yang hilang.',
      '“Aku tidak membukanya,” katanya. “Ada orang datang membawa surat bercap merah. Katanya perintah Kanjeng Patih. Ia menyuruhku minum dulu, supaya badanku hangat. Aku menurut. Setelah itu... lampu-lampu berpindah tempat.”',
      'Joyo menggigil. “Pria itu masih muda. Tangannya halus. Ada cincin batu hijau di jarinya. Aku ingat, karena batu itu berkilat seperti mata katak.”',
    ],
    choices: [
      {
        text: 'Berdiri dan hadapi kedua pria di ambang pintu.',
        tone: 'rasa',
        effects: { addEvidence: ['kesaksian_joyo'], trust: 3 },
        next: 'brankas_dua',
      },
    ],
  },

  brankas_amati: {
    id: 'brankas_amati',
    chapter: 1,
    title: 'Dua Orang yang Tahu Terlalu Banyak',
    location: 'Kraton — Gedhong Kuning',
    date: 'Maret 1912 · pukul 05.05',
    paragraphs: [
      'Kau tidak bergerak. Kau membiarkan kedua pria itu merasa nyaman, lalu memperhatikan hal-hal kecil yang biasanya mereka lupakan.',
      'Suryalaga melirik jam di balik pintu brankas, lalu bertanya, “Jam berapa brankas dibuka?” Padahal belum ada yang menyebut jam. Sindunegara menekan kantong kiri jasnya berulang kali. Saat ia menarik tangan, sepotong kertas kecil terselip di ujung kantong—sobekan tiket dengan tulisan “gadai”.',
      'Kau tidak tahu mana yang lebih berbahaya: pangeran yang tahu terlalu banyak, atau pejabat yang menyembunyikan sesuatu di kantongnya.',
    ],
    choices: [
      {
        text: 'Berdiri dan hadapi kedua pria di ambang pintu.',
        tone: 'nyali',
        effects: { addEvidence: ['reaksi_saksi'], trust: 1 },
        next: 'brankas_dua',
      },
    ],
  },

  brankas_dua: {
    id: 'brankas_dua',
    chapter: 1,
    title: 'Tuduhan Pertama',
    location: 'Kraton — Gedhong Kuning',
    date: 'Maret 1912 · pukul 05.20',
    paragraphs: [
      '“Ini pekerjaan orang dalam,” kata Sindunegara, suaranya terlalu keras untuk ruangan sesunyi ini. “Hanya Kanjeng Patih dan bendahara Wirakusuma yang punya kunci. Aku hanya diberi surat kuasa. Jangan-jangan si tua Joyo ikut serta.”',
      'Mbah Joyo terkejut dan hendak berdiri. Kau mengangkat tangan, menenangkannya.',
      '“Jangan buru-buru menunjuk orang tua, Kang,” kata Suryalaga. “Di kota ini, orang paling jujur biasanya yang pertama digantung. Bukankah begitu, Sindunegara?”',
      'Wakil patih itu memucat. Di luar, lonceng Kepatihan berdentang lima kali. Kau sadar, apa pun yang terjadi, kabar ini tidak akan bisa disembunyikan lama. Kau harus melihat Sinuhun sebelum orang lain menemukannya.',
    ],
    next: 'srimanganti',
    nextLabel: 'Menghadap Sinuhun di Bangsal Srimanganti',
  },

  srimanganti: {
    id: 'srimanganti',
    chapter: 1,
    title: 'Tiga Malam Sebelum Garebeg',
    location: 'Kraton — Bangsal Srimanganti',
    date: 'Maret 1912 · pukul 07.15',
    paragraphs: [
      'Sri Sultan Hamengku Buwono VII duduk di kursi rendah di beranda Bangsal Srimanganti, dengan kandang perkutut di sampingnya. Usianya tujuh puluh tiga, punggungnya mulai membungkuk, tetapi matanya tetap tajam seperti mata orang yang biasa menilai harga tanah.',
      'Kau menghaturkan sembah, lalu meletakkan surat bersegel itu di meja. Beliau tidak membukanya. Beliau hanya mendengarkan laporanmu sampai selesai, tanpa menyela.',
      '“Uang itu untuk cadangan pangan,” kata beliau akhirnya. “Dan untuk membayar utang tanah kepada keluarga-keluarga di Imogiri. Jika Residen mendengar kas kami kosong, ia akan mengirim pengawas. Setelah itu, bukan lagi aku yang memutuskan harga tebu di tanah ini.” Beliau menoleh. “Tiga malam, Wira. Sebelum Garebeg. Jangan bawa perkara ini ke Loji Kebon.”',
      'Dari balik lengan bajunya, beliau menyerahkan sebuah cap perak kecil. “Ini membuka pintu yang dikunci orang lain. Jangan sampai jatuh ke tangan yang salah. Sekarang, tanyalah satu hal sebelum kau pergi.”',
    ],
    choices: [
      {
        text: 'Tanyakan tentang Kanjeng Pangeran Suryalaga.',
        hint: 'Pahami adik raja yang tersenyum terlalu tenang.',
        tone: 'nalar',
        effects: { flags: ['tahu_suryalaga'], trust: 2 },
        next: 'srimanganti_jawab',
      },
      {
        text: 'Tanyakan tentang Raden Ayu Wulandari dan buku kas Kepatihan.',
        hint: 'Ia menunggu di luar, dan mungkin tahu lebih banyak darimu.',
        tone: 'rasa',
        effects: { flags: ['tahu_ayu'], trust: 2, bond: 3 },
        next: 'srimanganti_jawab',
      },
      {
        text: 'Tanyakan tentang ayahmu dan utang budi Sinuhun kepadanya.',
        hint: 'Ada masa lalu yang belum selesai antara keluargamu dan takhta.',
        tone: 'siasat',
        effects: { flags: ['tahu_ayah'], trust: 2 },
        next: 'srimanganti_jawab',
      },
    ],
  },

  srimanganti_jawab: {
    id: 'srimanganti_jawab',
    chapter: 1,
    title: 'Jawaban Seorang Raja',
    location: 'Kraton — Bangsal Srimanganti',
    date: 'Maret 1912 · pukul 07.30',
    paragraphs: [
      'Beliau tersenyum tipis, lalu menjawab dengan suara pelan. Jawaban itu kau simpan seperti orang menyimpan kunci di balik sabuk. Cap perak itu hangat di telapak tanganmu.',
    ],
    branches: [
      {
        when: { flags: ['tahu_suryalaga'] },
        paragraphs: [
          '“Adikku pintar. Terlalu pintar untuk sekadar menjadi pangeran. Ia pernah berkata, tanah Jawa tidak akan merdeka dengan menunggu Belanda pergi. Aku bertanya, dengan apa? Ia menjawab, dengan uang. Aku belum tahu uang siapa yang ia maksud.”',
        ],
      },
      {
        when: { flags: ['tahu_ayu'] },
        paragraphs: [
          '“Ayu? Ia menulis lebih rapi daripada banyak priyayi di Kepatihan. Ayahnya, Wirakusuma, orang yang kusegani karena kesabarannya. Tetapi kesabaran bisa menjadi racun jika disimpan terlalu lama. Jangan biarkan ia sendirian malam ini.”',
        ],
      },
      {
        when: { flags: ['tahu_ayah'] },
        paragraphs: [
          '“Ayahmu dulu carik yang berani. Ia menemukan kecurangan di pabrik gula, lalu melaporkannya kepadaku. Aku tidak bisa melindunginya sepenuhnya. Kontrak politik membuat tanganku terikat. Itulah utang yang tidak pernah bisa kubayar.”',
        ],
      },
      {
        when: { tone: 'nalar' },
        paragraphs: [
          'Beliau menyimak caramu menimbang setiap kata. “Kau bertanya seperti orang membaca buku besar,” katanya. “Itu baik. Tetapi ingat, tidak semua jawaban bisa dijumlahkan.”',
        ],
      },
      {
        when: { tone: 'rasa' },
        paragraphs: [
          '“Kau bertanya bukan untuk menjatuhkan orang,” kata beliau. “Itu sebabnya kau kupanggil.”',
        ],
      },
      {
        when: { tone: 'nyali' },
        paragraphs: [
          '“Kau tidak menunduk lama,” kata beliau. “Aku suka itu. Tetapi pemberani yang tidak berhati-hati hanya cepat sampai kubur.”',
        ],
      },
      {
        when: { tone: 'siasat' },
        paragraphs: [
          'Beliau memandangmu lama. “Kau suka bertanya dari samping, bukan dari depan,” katanya. “Hati-hati. Di Kraton, orang yang terlalu pintar bersembunyi kadang lupa jalan pulang.”',
        ],
      },
    ],
    choices: [
      {
        text: 'Pergi ke regol utara.',
        tone: 'siasat',
        next: 'regol',
      },
      {
        text: 'Mampir sebentar ke pagongan Sekaten di alun-alun utara.',
        hint: 'Gamelan belum ditabuh, tetapi kota sudah mulai bersiap menyambut Garebeg.',
        tone: 'rasa',
        next: 'sela_garebeg',
      },
    ],
  },

  sela_garebeg: {
    id: 'sela_garebeg',
    chapter: 1,
    title: 'Cerita Sela: Pagongan yang Masih Sunyi',
    location: 'Kraton — pagongan Sekaten, alun-alun utara',
    date: 'Maret 1912 · pukul 07.35',
    paragraphs: [
      'Jalan dari Srimanganti ke regol utara melewati alun-alun. Di sisi utara lapangan, dua pagongan beratap joglo berdiri di antara pohon beringin. Di bawahnya, para abdi dalem sedang membersihkan tempat gamelan Sekaten—Kanjeng Kyai Guntur Madu dan Kanjeng Kyai Nagawilaga—yang beberapa hari lagi akan ditabuh siang malam sampai Garebeg Mulud.',
      'Beberapa bakul sudah mendirikan lapak beratap seng dan tikar di sepanjang jalan. Mereka menjual rengginang, kacang, wedang jahe, dan mainan kayu untuk anak-anak yang akan berdatangan dari kampung-kampung. Seorang lelaki tua sedang menyapu sisa kemenyan di depan pagongan sambil bersenandung pelan. “Belum mulai, Mas,” katanya tanpa menoleh. “Besok atau lusa gamelan baru dibuka. Sekarang yang datang hanya orang yang perlu bersiap.”',
      'Kau memperlambat langkah. Kata orang, nama Sekaten berasal dari syahadatain, dua kalimat yang dibacakan ketika gamelan pertama kali ditabuh untuk mengundang orang memeluk Islam. Di masa Sultan Sugih, Kraton bisa membawa ribuan orang ke alun-alun hanya dengan membuka pintu pagongan. Tahun ini pun pasar akan penuh, gamelan akan ditabuh, dan orang-orang akan menunduk ketika Sinuhun melintas. Tidak seorang pun di antara mereka tahu bahwa brankas di Gedhong Kuning sekarang kosong.',
      'Seorang abdi dalem muda mengetuk salah satu instrumen dengan sendok kayu. Bunyinya satu dentang pelan, lalu hilang ditelan angin pagi. Kau melanjutkan jalan ke regol utara, membawa dentang itu di telinga seperti pengingat: Garebeg tidak bisa ditunda, dan utang kas Kraton harus dilunasi sebelum gamelan selesai berbunyi.',
    ],
    choices: [
      {
        text: 'Lanjut ke regol utara. Dentang gamelan itu kau bawa di telinga.',
        hint: 'Kau melihat kota bersiap menyambut Garebeg, dan kau tahu malam ini tidak boleh gagal.',
        tone: 'rasa',
        effects: { flags: ['dengar_gamelan'] },
        next: 'regol',
      },
    ],
  },

  regol: {
    id: 'regol',
    chapter: 1,
    title: 'Perempuan di Bawah Beringin',
    location: 'Kraton — regol utara',
    date: 'Maret 1912 · pukul 07.45',
    paragraphs: [
      'Raden Ayu Wulandari berdiri di bawah beringin, memeluk sebuah buku besar setebal bantal. Usianya dua puluh empat. Dulu, di halaman sekolah Srimanganti, ia mengajarimu menulis aksara Jawa yang rapi, dan kau membalas dengan mengajarinya cara memanjat pohon sawo. Sekarang ia memakai kain biru tua, rambutnya disanggul sederhana, dan ada lingkaran hitam di bawah matanya.',
      '“Kau Raden Mas Wira,” katanya, tanpa senyum. “Sinuhun memanggilmu. Berarti beliau sudah tahu.” Ia membuka buku besar itu. Di antara halaman-halaman yang rapi, satu lembar sobek. Salinan halaman itu ia sembunyikan di balik kainnya.',
      '“Kemarin ayah tidak pulang. Ia meninggalkan ini di meja kerjaku. Katanya, kalau terjadi sesuatu, aku harus memberikannya kepada orang yang paling tidak berkepentingan.” Ia menatapmu. “Aku tidak tahu apakah itu kau.”',
    ],
    choices: [
      {
        text: 'Minta salinan halaman itu. Bukti harus aman di tanganmu.',
        hint: 'Dapatkan dokumen; ia mungkin menganggapmu hanya peduli pada perkara.',
        tone: 'nalar',
        effects: { addEvidence: ['halaman_buku'], bond: 2 },
        next: 'bab2_intro',
      },
      {
        text: 'Genggam tangannya. “Aku tidak akan membiarkanmu menghadapi ini sendiri.”',
        hint: 'Kuatkan ikatan dengannya. Halaman itu tetap di tangannya, untuk sekarang.',
        tone: 'rasa',
        effects: { bond: 10 },
        next: 'bab2_intro',
      },
      {
        text: 'Tanya langsung: “Apakah ayahmu yang mengambil uang itu?”',
        hint: 'Benturan langsung. Ia akan memberimu salinan, tetapi hatinya terluka.',
        tone: 'nyali',
        effects: { addEvidence: ['halaman_buku'], bond: -8 },
        next: 'bab2_intro',
      },
      {
        text: 'Duduk di akar beringin. Dengarkan kisah Ayu tentang sekolah Srimanganti.',
        hint: 'Ikatan dengan Ayu menguat, tetapi salinan halaman itu tetap di tangannya.',
        tone: 'rasa',
        next: 'sela_sekolah',
      },
    ],
  },

  sela_sekolah: {
    id: 'sela_sekolah',
    chapter: 1,
    title: 'Cerita Sela: Tinta di Halaman Sekolah',
    location: 'Kraton — regol utara, bawah beringin',
    date: 'Maret 1912 · pukul 07.55',
    paragraphs: [
      'Kau tidak langsung menjawab. Kau duduk di akar beringin, lalu melihat buku besar di pelukan Ayu. Di antara halaman yang rapi dan lembar yang sobek, ada ingatan lain yang belum ikut robek.',
      '“Kau masih ingat sekolah Srimanganti?” tanya Ayu pelan. Kau mengangguk. Di sekolah itu, anak-anak priyayi belajar menulis, berhitung, dan menunduk pada waktu yang tepat. Ayu selalu duduk di bangku paling depan. Ia menulis aksara Jawa dengan ujung lidah sedikit menjulur, dan gurunya memuji ketelitiannya di depan kelas.',
      '“Setiap menjelang Garebeg Mulud, kami mendengar gamelan Sekaten dari pagongan di utara alun-alun,” lanjutnya. “Guru menyuruh kami tetap menatap papan tulis. Katanya, perempuan tidak perlu ikut melihat keramaian. Tugas kami hanya mencatat apa yang diperintahkan.” Ia membuka halaman terakhir buku besar itu. “Aku sudah sepuluh tahun mencatat perintah orang lain. Sekarang aku ingin tahu apakah kau berani mencatat yang sebenarnya.”',
      'Dari kejauhan terdengar suara orang menyapu halaman dan ayam-ayam di kandang Kraton. Garebeg masih beberapa malam lagi, tetapi kota sudah mulai berbau kemenyan dan kayu bakar.',
    ],
    choices: [
      {
        text: '“Aku akan mencari tahu dulu sebelum menuduh siapa pun.”',
        hint: 'Kau menunda jawaban. Ayu menyimpannya sebagai janji, bukan bukti.',
        tone: 'rasa',
        effects: { bond: 6, flags: ['tahu_sekolah_ayu'] },
        next: 'bab2_intro',
      },
    ],
  },

  bab2_intro: {
    id: 'bab2_intro',
    chapter: 2,
    title: 'Tiga Lingkaran di Atas Kertas',
    location: 'Kepatihan — meja carik',
    date: 'Maret 1912 · selepas asar',
    paragraphs: [
      'Kau kembali ke meja di Kepatihan ketika matahari mulai turun. Di atas meja ada tiga berkas yang belum selesai, setumpuk surat pajak tanah, dan peta kota yang selalu membuatmu merasa Ngayogyakarta adalah labirin yang sengaja dibangun untuk menyesatkan orang jujur.',
      'Tiga nama terus kembali ke pikiranmu. Buku besar di Kepatihan, tempat uang itu dicatat. Loji Kebon, tempat Residen dan pembantunya bernapas. Dan Tamansari, tempat Ayu berjanji menunggumu selepas asar. Kau tidak punya cukup waktu untuk salah melangkah.',
    ],
    next: 'hub_selidik',
    nextLabel: 'Buka peta penyelidikan',
  },

  hub_selidik: {
    id: 'hub_selidik',
    chapter: 2,
    title: 'Peta Penyelidikan',
    location: 'Kepatihan — meja carik',
    date: 'Maret 1912 · senja',
    paragraphs: [
      'Kepatihan semakin sepi. Lampu minyak di lorong berkedip setiap kali angin malam menyusup dari celah jendela. Di luar, penjual angkringan mulai menutup dagangannya. Kau membuka kembali catatanmu dan menggambar tiga lingkaran: Kepatihan, Loji Kebon, Tamansari.',
      'Setiap tempat menyimpan satu potong kebenaran. Tetapi orang-orang di dalamnya tidak akan memberikannya dengan cuma-cuma. Kau harus memilih cara mendekat, dan setiap cara meninggalkan bekas.',
    ],
    choices: [
      {
        text: 'Telusuri arsip Kepatihan. Periksa buku besar dan surat penarikan.',
        hint: 'Risiko: Sindunegara masih berkantor.',
        tone: 'nalar',
        next: 'kepatihan_1',
        hideWhenFlag: 'kepatihan_selesai',
      },
      {
        text: 'Datang ke Loji Kebon. Hadapi asisten Residen, Van Loenen.',
        hint: 'Risiko: kau bisa masuk perangkapnya.',
        tone: 'nyali',
        next: 'loji_1',
        hideWhenFlag: 'loji_selesai',
      },
      {
        text: 'Temui Ayu di Tamansari selepas asar.',
        hint: 'Risiko: hatinya, dan rahasia ayahnya.',
        tone: 'rasa',
        next: 'tamansari_1',
        hideWhenFlag: 'tamansari_selesai',
      },
      {
        text: 'Tutup buku catatan. Saatnya menghadapi apa pun yang menunggu di Gedhong Kuning.',
        hint: 'Ketiga jejak sudah selesai. Fajar tinggal beberapa jam lagi.',
        tone: 'siasat',
        next: 'bab3_1',
        requires: { flags: ['kepatihan_selesai', 'loji_selesai', 'tamansari_selesai'] },
        lockText: 'Selesaikan ketiga jejak lebih dulu.',
      },
    ],
  },

  kepatihan_1: {
    id: 'kepatihan_1',
    chapter: 2,
    title: 'Buku yang Kosong Sejak Februari',
    location: 'Kepatihan — ruang arsip',
    date: 'Maret 1912 · pukul 19.30',
    paragraphs: [
      'Arsip Kepatihan berbau kertas tua dan tembakau. Sebagai carik, kau punya kunci ruang ini. Kau menyalakan lampu di meja pojok dan membuka lemari buku besar. Di rak kedua, buku Kas Cagar Pangan tahun ini kosong sejak halaman Februari. Halaman sebelumnya bersih, ditulis tangan Wirakusuma.',
      'Suara sandal berhenti di ambang pintu. Sindunegara berdiri di sana, masih memakai pakaian dinas, dengan mata merah dan bau tuak yang samar. “Malam-malam carik membongkar arsip?” katanya. “Kau mau mencari apa? Nama ayahmu sendiri?”',
    ],
    choices: [
      {
        text: 'Tunjukkan cap perak Sinuhun.',
        hint: 'Gunakan wibawa raja untuk membuatnya mundur.',
        tone: 'siasat',
        effects: { trust: 2, flags: ['sindunegara_kooperatif'] },
        next: 'kepatihan_2',
      },
      {
        text: 'Tawarkan kesepakatan: diam soal utang judinya, asal ia jujur.',
        hint: 'Mainkan kartu yang kau punya. Ia akan terikat padamu.',
        tone: 'nalar',
        effects: { flags: ['sindunegara_terikat'] },
        next: 'kepatihan_2',
      },
      {
        text: 'Tuduh dia pelakunya, lalu tekan sampai ia mengaku.',
        hint: 'Keras. Ia mungkin bertahan, dan kau kehilangan wibawa.',
        tone: 'nyali',
        effects: { trust: -4, flags: ['sindunegara_musuh'] },
        next: 'kepatihan_2',
      },
    ],
  },

  kepatihan_2: {
    id: 'kepatihan_2',
    chapter: 2,
    title: 'Kunci yang Digadaikan',
    location: 'Kepatihan — ruang arsip',
    date: 'Maret 1912 · pukul 20.10',
    paragraphs: [
      'Di laci meja Sindunegara yang tidak terkunci, kau menemukan sobekan tiket gadai yang cocok dengan potongan di kantongnya. Tanggal 28 Januari. Barang: “kunci tembaga, satu keping”. Nilai pinjaman: f 4.000. Di belakangnya, tanda tangan Van Loenen sebagai penjamin.',
      'Di bawah tumpukan surat pajak ada salinan surat penarikan tertanggal 2 Februari. Jumlahnya f 125.000. Cap dan tanda tangan Wirakusuma. Tanda tangan saksi: Sindunegara.',
      '“Aku hanya menandatangani,” katanya. “Kunci itu kupinjamkan kepada Wirakusuma untuk pencocokan saldo. Aku tidak tahu ia akan menyalinnya. Dan aku tidak tahu ia akan...” Ia berhenti. “Belanda akan menggantungku.”',
      'Kedua dokumen itu kau lipat dan simpan di dalam bajumu. Malam ini, kau tahu dua hal: kunci Patih telah disalin, dan ayah Ayu berada di ujung benang yang sama.',
    ],
    branches: [
      {
        when: { flags: ['sindunegara_kooperatif'] },
        paragraphs: ['“Ambil saja,” katanya lesu. “Aku sudah terlanjur basah.”'],
      },
      {
        when: { flags: ['sindunegara_terikat'] },
        paragraphs: ['“Kita punya kesepakatan,” bisiknya. “Kalau Residen bertanya, aku tidak pernah melihatmu di sini.”'],
      },
      {
        when: { flags: ['sindunegara_musuh'] },
        paragraphs: ['Sindunegara pergi dengan membanting pintu. Ia lupa bahwa lacinya tidak terkunci.'],
      },
    ],
    choices: [
      {
        text: 'Kembali ke meja carik dengan kedua dokumen.',
        tone: 'siasat',
        effects: {
          addEvidence: ['tiket_gadai', 'surat_penarikan'],
          flags: ['kepatihan_selesai'],
        },
        next: 'sela_akta',
      },
    ],
  },

  sela_akta: {
    id: 'sela_akta',
    chapter: 2,
    title: 'Cerita Sela: Dua Tangan di Akta 1879',
    location: 'Kepatihan — ruang arsip tanah',
    date: 'Maret 1912 · pukul 20.25',
    paragraphs: [
      'Setelah melipat tiket gadai dan surat penarikan, kau tidak langsung keluar. Di rak paling bawah, di antara peta batas desa dan buku pajak bersampul kain, ada bundel akta tanah bertahun 1879. Debu menempel di talinya. Kau membuka simpulnya pelan-pelan.',
      'Lembar pertama adalah akta sewa paksa dua bahu sawah di Imogiri untuk konsesi tebu. Di kolom penerima kuasa ada tanda tangan H. van Loenen, controller muda yang baru datang dari Batavia. Di kolom pejabat Kepatihan ada tangan yang sama dengan angka tujuh tanpa ekor di buku besar Kepatihan: Wirakusuma, saat itu masih juru tulis muda. Di kolom penyalin ada nama ayahmu, carik muda yang menyalin akta itu dengan tangan rapi.',
      'Di sela lembar itu terselip kertas kecil berisi pembagian keuntungan pabrik gula: seperempat untuk kantor Residen, seperempat untuk Wirakusuma, dan setengah untuk pemegang konsesi. Angka-angka itu ditulis dua tangan, bergantian, seperti dua orang yang sudah lama bekerja di meja yang sama. Saksi pertama di akta itu adalah ayahmu.',
      'Kau menutup bundel itu. Tiga puluh tiga tahun lalu, Wirakusuma tidak hanya mencatat perampasan tanah; ia ikut menyusunnya bersama orang yang sekarang ia sebut musuh. Uang yang ia bagi kepada 127 keluarga bukan sekadar keadilan. Itu juga utang yang ia bayar kepada tanah yang pernah ia jual dengan tangannya sendiri.',
    ],
    choices: [
      {
        text: 'Kembali ke meja carik. Bawa ingatan tentang akta itu.',
        hint: 'Kau kini tahu bahwa Wirakusuma dan Van Loenen pernah menjadi sekutu.',
        tone: 'nalar',
        effects: { flags: ['tahu_akta_1879'] },
        next: 'hub_selidik',
      },
    ],
  },

  loji_1: {
    id: 'loji_1',
    chapter: 2,
    title: 'Teh di Loji Kebon',
    location: 'Loji Kebon — ruang kerja asisten Residen',
    date: 'Maret 1912 · pukul 11.00',
    paragraphs: [
      'Loji Kebon berdiri di ujung utara Malioboro, dengan serambi luas, kursi rotan, dan bendera tiga warna yang selalu basah oleh embun. Seorang pelayan Jawa membawamu ke ruang kerja Meneer Hendrik van Loenen. Di meja ada teh, cerutu, dan sebuah gramofon yang memutar lagu Prancis dengan suara pelan.',
      'Van Loenen tidak langsung menyebut uang. Ia memuji tulisanmu, menyebut namamu dengan lafal yang dibuat-buat, lalu menawarkan posisi juru tulis di kantor Residen. “Tiga ratus gulden sebulan,” katanya. “Lima kali lipat gajimu sekarang. Cukup untuk membeli rumah, dan seorang istri yang terpelajar.”',
      'Kau belum menyebut angka apa pun. Tetapi ia bersandar, mengetuk meja dua kali, dan berkata, “Seratus dua puluh lima ribu gulden. Jumlah yang menarik, bukan?”',
    ],
    choices: [
      {
        text: 'Pura-pura tertarik. Tanyakan apa yang harus kau laporkan.',
        hint: 'Raih kepercayaannya, dengan risiko terlihat sebagai pengkhianat.',
        tone: 'siasat',
        effects: { addEvidence: ['slip_van_loenen'], flags: ['van_loenen_tertipu'] },
        next: 'loji_2',
      },
      {
        text: 'Tolak dengan sopan. “Aku sudah bersumpah kepada Sinuhun.”',
        hint: 'Jaga integritas. Kau tidak mendapat bukti dari mulutnya.',
        tone: 'nyali',
        effects: { trust: 4, flags: ['van_loenen_ditolak'] },
        next: 'loji_2',
      },
      {
        text: 'Bocorkan bahwa Suryalaga disebut-sebut memegang kunci Patih.',
        hint: 'Alihkan perhatiannya. Ia mungkin membocorkan sesuatu.',
        tone: 'nalar',
        effects: {
          addEvidence: ['slip_van_loenen'],
          flags: ['van_loenen_tertipu', 'suryalaga_dituduh'],
          trust: -3,
        },
        next: 'loji_2',
      },
    ],
  },

  loji_2: {
    id: 'loji_2',
    chapter: 2,
    title: 'Salinan Karbon',
    location: 'Loji Kebon — koridor samping',
    date: 'Maret 1912 · pukul 11.20',
    paragraphs: [
      'Van Loenen tersenyum mendengar jawabanmu. Namun sebelum ia sempat berkata lagi, seorang perempuan muda berwajah Indo masuk membawa map surat. Kau mengenalnya: Rara Warni, teman sebangku Ayu di sekolah, kini juru ketik di kantor Residen.',
      'Ia meletakkan map itu di meja, lalu tanpa sengaja—atau sengaja—menjatuhkan selembar karbon ke lantai dekat kakimu. Kau memungutnya. Judulnya: “Ontwerp-Contract tot Invoering van een Nederlandsch Controleur over de Kas van het Sultanaat.” Rancangan kontrak untuk menempatkan pengawas Belanda atas kas Kesultanan.',
      'Warni berbisik, hampir tak terdengar, “Ayah Ayu menyimpan buku lain. Bukan buku kas. Buku setoran.” Lalu ia keluar dengan wajah datar.',
      'Van Loenen bangkit. “Carik Wira, pertemuan kita selesai. Sampaikan kepada Sinuhun bahwa kami hanya ingin membantu.”',
    ],
    choices: [
      {
        text: 'Pulang membawa salinan karbon itu.',
        tone: 'siasat',
        effects: { addEvidence: ['konsep_kontrak'], flags: ['loji_selesai', 'warni_teman'] },
        next: 'hub_selidik',
      },
      {
        text: 'Singgah sebentar ke warung kopi di seberang Loji. Dengar kabar orang-orang pribumi.',
        hint: 'Tidak ada dokumen baru. Tetapi kau tahu bagaimana kota bicara tentang tuan-tuan Belanda.',
        tone: 'nalar',
        next: 'sela_warung',
      },
      {
        text: 'Mampir ke Pasar Gedhe di ujung Malioboro. Lihat sendiri bagaimana harga beras dan gula bergerak.',
        hint: 'Tidak ada dokumen baru. Tetapi kau melihat siapa yang menanggung harga gula.',
        tone: 'rasa',
        next: 'sela_pasar',
      },
      {
        text: 'Kembali ke Loji sebentar. Perhatikan buku kecil di meja juru tulis.',
        hint: 'Juru tulis Loji menyimpan sebuah buku rekening yang bukan milik kantor.',
        tone: 'nalar',
        next: 'sela_loji',
      },
    ],
  },

  sela_warung: {
    id: 'sela_warung',
    chapter: 2,
    title: 'Cerita Sela: Kopi Pahit di Seberang Loji',
    location: 'Loji Kebon — warung kopi di seberang jalan',
    date: 'Maret 1912 · pukul 11.35',
    paragraphs: [
      'Warung itu hanya beratap seng dan berdiri tepat di depan pagar Loji Kebon. Seorang perempuan tua menjual kopi tubruk, pisang goreng, dan rokok kretek yang diselipkan di balik telinga. Beberapa juru tulis pribumi dan pedagang kain duduk di bangku panjang, bercakap dalam bahasa Jawa yang dicampur istilah Belanda.',
      '“Tuan asisten itu sudah tiga hari menyuruh juru ketik lembur,” kata seorang laki-laki berkemeja putih lusuh. “Kertasnya habis dua rim. Katanya untuk laporan gula, padahal musim giling belum dimulai.” Laki-laki itu mengisap rokoknya. “Orang Loji bilang sebentar lagi akan ada tuan baru yang duduk di Kepatihan. Pengawas kas, kata mereka. Kalau itu terjadi, Kraton tinggal nama di kertas.”',
      'Kau menyeruput kopi yang pahit dan panas. Selama ini kau hanya melihat Loji Kebon sebagai meja Van Loenen dan bendera tiga warna di serambi. Sekarang kau melihatnya dari seberang: sebuah kantor yang menulis surat sebelum persoalan terjadi, lalu mengirim surat itu ke Batavia.',
      'Kau meletakkan beberapa sen di meja. Perempuan tua itu mengangguk tanpa bertanya siapa dirimu. Di luar, sebuah delman lewat membawa tumpukan karung gula menuju stasiun.',
    ],
    choices: [
      {
        text: 'Kembali ke meja carik. Biar salinan karbon itu yang bicara.',
        hint: 'Kabar dari warung memperkuat keyakinanmu, meski tidak menjadi bukti resmi.',
        tone: 'nalar',
        effects: {
          addEvidence: ['konsep_kontrak'],
          flags: ['loji_selesai'],
          trust: 2,
        },
        next: 'hub_selidik',
      },
    ],
  },

  sela_pasar: {
    id: 'sela_pasar',
    chapter: 2,
    title: 'Cerita Sela: Timbangan di Pasar Gedhe',
    location: 'Pasar Gedhe — los batik dan los beras',
    date: 'Maret 1912 · pukul 11.50',
    paragraphs: [
      'Pasar Gedhe berdiri di ujung selatan Malioboro, di utara Benteng Vredeburg, di tempat yang menurut cerita orang dulu berupa hutan beringin. Sultan pertama Ngayogyakarta membuka tempat ini untuk berdagang pada 1758. Bangunannya masih sederhana: los-los bertiang kayu, atap welit, dan lantai tanah yang basah oleh air cucian sayur. Berbeda dengan pasar lain yang mengikuti hari pasaran, pasar ini buka setiap hari.',
      'Kau masuk lewat sisi barat, tempat para pedagang batik menggantungkan kain-kain mereka. Seorang perempuan paruh baya sedang melipat kain lurik sambil mengobrol dengan pembeli. “Gula lagi mahal,” katanya. “Pabrik-pabrik lebih suka mengirim gula ke Eropa daripada menjualnya di sini.” Seorang laki-laki di sebelahnya menimpali bahwa harga beras juga naik sejak dua bulan lalu, dan bahwa para pedagang batik di Surakarta sudah lama berkumpul dalam Sarekat Dagang Islam supaya bisa membeli bahan kain tanpa perantara.',
      'Di los beras, seorang bakul menimbang karung dengan dacing besi. Bau gabah bercampur aroma terasi dan tembakau. Kau berdiri di antara orang-orang yang mengangkut karung di punggung dan perempuan-perempuan yang menawar harga dengan suara keras. Di sini uang bergerak dalam kepingan kecil: satu sen demi satu sen, jauh dari angka f 125.000 yang ditulis di surat Sinuhun.',
      'Seorang pedagang tua membungkus dagangannya dengan kertas bekas. Di sudut kertas itu masih tercetak iklan toko dari Loji. “Semua di kota ini lewat meja tuan-tuan Belanda,” katanya sambil menyodorkan bungkusan itu. Kau tidak membeli apa-apa, tetapi kau pulang dengan telinga yang lebih panas.',
    ],
    choices: [
      {
        text: 'Kembali ke meja carik. Biar salinan karbon itu yang bicara.',
        hint: 'Pasar mengajarmu siapa yang menanggung harga gula dan beras, meski itu tidak menjadi bukti resmi.',
        tone: 'nalar',
        effects: { addEvidence: ['konsep_kontrak'], flags: ['loji_selesai'], trust: 2 },
        next: 'hub_selidik',
      },
      {
        text: 'Mampir ke Kauman. Singgah sebentar di langgar dekat Masjid Gedhe.',
        hint: 'Di gang Kauman, seorang khatib mengajar anak-anak menulis. Kau ingin melihatnya.',
        tone: 'rasa',
        next: 'sela_kauman',
      },
    ],
  },

  sela_loji: {
    id: 'sela_loji',
    chapter: 2,
    title: 'Cerita Sela: Buku yang Tidak Ikut Dicatat',
    location: 'Loji Kebon — ruang juru tulis',
    date: 'Maret 1912 · pukul 11.30',
    paragraphs: [
      'Pintu ruang juru tulis Loji Kebon terbuka sedikit. Dari koridor, kau melihat Rara Warni meletakkan map di rak, lalu kembali ke mejanya. Seorang juru tulis pribumi sedang membubuhkan cap pada deretan buku besar, dan di sudut meja ada sebuah buku kecil bersampul hijau yang tidak berjajar dengan buku lain.',
      '“Buku besar untuk kas Loji, Mas,” kata juru tulis itu tanpa mengangkat kepala, seolah sudah biasa ditanya orang asing. “Yang masuk ke kas dicatat di situ. Yang tidak masuk kas dicatat di buku kecil Tuan Asisten. Katanya untuk jaga-jaga kalau Batavia bertanya.” Ia tertawa pendek, lalu menutup mulutnya sendiri.',
      'Kau sempat membaca tulisan di kulit buku kecil itu sebelum Warni menutup pintu: rekening atas nama H. van Loenen di De Javasche Bank, bank sirkulasi yang mencetak uang Hindia Belanda. Di sampingnya ada angka-angka rapi yang tidak pernah kau lihat di buku besar mana pun.',
      'Warni berbisik ketika kau berpamitan, “Tuan Van Loenen menyimpan sendiri salinan setoran gula. Aku hanya mengetik. Jangan tanya aku lagi soal itu.” Ia menyerahkan salinan karbon kontrak yang tadi kau pungut tanpa menoleh.',
    ],
    choices: [
      {
        text: 'Pulang membawa salinan karbon dan ingatan tentang buku kecil itu.',
        hint: 'Kau tahu kini bahwa ada dua buku di Loji Kebon: satu untuk kas, satu untuk Tuan Van Loenen sendiri.',
        tone: 'nalar',
        effects: {
          addEvidence: ['konsep_kontrak'],
          flags: ['loji_selesai', 'warni_teman'],
        },
        next: 'hub_selidik',
      },
    ],
  },

  tamansari_1: {
    id: 'tamansari_1',
    chapter: 2,
    title: 'Surat di Tepi Kolam',
    location: 'Tamansari — dekat Sumur Gumuling',
    date: 'Maret 1912 · pukul 17.40',
    paragraphs: [
      'Tamansari menjelang magrib hampir sepi. Air di kolam berhenti bergerak, dan di kejauhan, di balik tembok bata merah, rumpun bambu berbunyi seperti bisikan orang yang saling menuduh. Ayu duduk di undakan batu dekat Sumur Gumuling, masih memeluk buku besar itu.',
      'Ia menyerahkan sebuah amplop cokelat tanpa segel. “Surat dari ayah. Ia menulis: jika ia tidak kembali, serahkan surat ini kepada Van Loenen. Jangan kepada siapa pun di Kepatihan.” Bibirnya bergetar, tetapi ia tidak menangis. “Aku tidak tahu lagi harus percaya kepada siapa.”',
      'Di dalam amplop itu pasti ada sesuatu yang bisa menjelaskan semuanya. Atau justru menghancurkan Ayu.',
    ],
    choices: [
      {
        text: 'Buka surat itu bersama-sama. Kau tidak akan menyembunyikan apa pun darinya.',
        hint: 'Kebenaran, dengan risiko melukainya.',
        tone: 'rasa',
        effects: { addEvidence: ['surat_ayah'], flags: ['baca_surat_ayah'], bond: 8 },
        next: 'tamansari_2',
      },
      {
        text: 'Biarkan Ayu menyimpannya. Minta ia menjaganya sampai kau tahu siapa yang bisa dipercaya.',
        hint: 'Jaga hatinya. Surat itu belum menjadi bukti.',
        tone: 'rasa',
        effects: { flags: ['surat_di_ayu'], bond: 5 },
        next: 'tamansari_2',
      },
      {
        text: 'Ambil amplop itu darinya dan buka sendiri.',
        hint: 'Cepat, tetapi ia akan merasa dilangkahi.',
        tone: 'nyali',
        effects: { flags: ['surat_ditolak'], bond: -8 },
        next: 'tamansari_2',
      },
    ],
  },

  tamansari_2: {
    id: 'tamansari_2',
    chapter: 2,
    title: 'Pangeran yang Tersenyum',
    location: 'Tamansari — undakan batu',
    date: 'Maret 1912 · pukul 17.55',
    paragraphs: [
      'Suara sepatu menghentak di batu. Kanjeng Pangeran Suryalaga turun dari atas undakan, diiringi dua priyayi muda. Ia tidak memandang Ayu. Matanya tertuju kepadamu.',
      '“Carik Kepatihan,” katanya. “Kau sudah ke Loji Kebon, bukan? Jangan salahkan Van Loenen. Ia hanya menjalankan rancangan yang sudah disiapkan untuk ayahmu.” Ia tersenyum. “Aku tahu tentang dana gelap itu. Aku tahu tanah-tanah di Imogiri yang dirampas untuk pabrik gula. Aku juga tahu siapa yang membayar utang ayah Ayu.”',
      'Ayu bergerak maju. “Berhenti,” katanya pelan. “Ayah tidak berutang kepadamu.”',
      'Suryalaga mengangkat bahu. “Belum. Tetapi ia berutang kepada Belanda. Dan aku menawarkan pernikahan yang bisa menghapus utang itu. Sayangnya, ia memilih mencuri daripada berutang budi kepadaku.”',
    ],
    choices: [
      {
        text: 'Percaya padanya. “Kalau kau punya bukti dana gelap, kita bisa bekerja sama.”',
        hint: 'Dapatkan sekutu berkuasa, dengan harga kepercayaan Ayu.',
        tone: 'siasat',
        effects: { flags: ['suryalaga_sekutu', 'tamansari_selesai'], bond: -5 },
        next: 'hub_selidik',
      },
      {
        text: 'Tantang dia di depan Ayu. “Kau ingin takhta, bukan keadilan.”',
        hint: 'Tegas. Ayu melihat keberanianmu.',
        tone: 'nyali',
        effects: { flags: ['suryalaga_lawan', 'tamansari_selesai'], bond: 5, trust: 3 },
        next: 'hub_selidik',
      },
      {
        text: 'Diam. Biarkan ia bicara sampai kehabisan kata.',
        hint: 'Amati apa yang ia sembunyikan.',
        tone: 'nalar',
        effects: { flags: ['suryalaga_diamati', 'tamansari_selesai'] },
        next: 'sela_pangeran',
      },
      {
        text: 'Tanyakan tentang keluarga-keluarga Imogiri dan tanah yang dirampas tahun 1879.',
        hint: 'Ia bicara tentang tanah dan nama. Kau mendengar alasan di balik kejahatan ini.',
        tone: 'nalar',
        next: 'sela_imogiri',
      },
      {
        text: 'Turuni lorong urung-urung menuju Sumur Gumuling.',
        hint: 'Di bawah kolam yang kering ada masjid tua yang hanya bisa dicapai lewat lorong.',
        tone: 'rasa',
        next: 'sela_tamansari',
      },
    ],
  },

  sela_imogiri: {
    id: 'sela_imogiri',
    chapter: 2,
    title: 'Cerita Sela: Seratus Dua Puluh Tujuh Nama',
    location: 'Tamansari — undakan batu',
    date: 'Maret 1912 · pukul 18.05',
    paragraphs: [
      '“Imogiri,” kata Suryalaga, dan untuk sesaat senyumnya hilang. “Di lereng bukit selatan itu ada makam raja-raja Mataram. Di kaki lerengnya ada keluarga juru kunci, petani, dan pembatik yang sudah tujuh turunan menanam padi di tanah yang sama.”',
      'Ia menunjuk ke arah selatan, ke balik tembok Tamansari. “Tahun 1879 pemerintah kolonial mengambil tanah-tanah itu untuk perkebunan tebu. Konon untuk kemakmuran negeri. Yang makmur adalah pabrik gula dan orang-orang yang memegang konsesi. Yang punya tanah hanya menerima kertas pengakuan utang.” Ia mendengus. “Seratus dua puluh tujuh nama. Wirakusuma mencatat semuanya. Itulah sebabnya ia tidak pernah merasa mencuri.”',
      'Ayu berdiri kaku di sampingmu. “Tanah nenekku ada di daftar itu,” katanya pelan. “Aku baru tahu sekarang.” Angin malam bergerak lewat celah batu, membawa aroma tanah basah dan melati yang layu.',
      'Kau tidak tahu apakah Suryalaga sedang menjelaskan atau sedang membela diri. Yang jelas, di kota ini bahkan kebenaran pun punya harga tanah.',
    ],
    choices: [
      {
        text: 'Kembali ke meja carik. Simpan nama-nama itu baik-baik.',
        hint: 'Kau membawa pemahaman baru tentang Imogiri, tanpa dokumen tambahan.',
        tone: 'nalar',
        effects: { flags: ['tamansari_selesai'], trust: 2 },
        next: 'hub_selidik',
      },
    ],
  },

  sela_pangeran: {
    id: 'sela_pangeran',
    chapter: 2,
    title: 'Cerita Sela: Umpan di Serambi Batu',
    location: 'Tamansari — serambi batu di balik tembok',
    date: 'Maret 1912 · pukul 18.15',
    paragraphs: [
      'Kau tetap diam. Suryalaga mengamati wajahmu lama sekali, lalu berjalan ke serambi batu yang gelap, di balik tembok berlumut. Dua priyayi muda berhenti di ambang lengkung, membiarkan kalian berdua. Suara air menetes dari kolam yang kering.',
      '“Kau mengira aku ingin merebut takhta,” katanya tanpa tersenyum. “Itu yang ingin didengar Van Loenen. Seorang pangeran yang lapar lebih mudah dibeli daripada pangeran yang setia.” Ia mengeluarkan selembar surat berlipat dari balik kainnya. Cap pribadi Sinuhun terlihat di ujung kertas. “Kakakku meminta aku memancing mereka. Setiap utusan Loji yang datang kepadaku membawa tawaran, dan setiap tawaran itu aku catat.”',
      '“Lalu tawaran pernikahan?” tanyamu. Suryalaga menunduk sebentar. “Ayah Ayu berutang kepada sindikat. Selama mereka mengira aku menginginkan Ayu, mereka tidak berani menyentuhnya. Aku tidak berniat menikahinya, dan aku tidak akan menyentuh perempuan yang tidak memilihku.” Ia melipat surat itu kembali. “Tetapi jangan sebut ini kepada siapa pun sebelum kau meletakkan berkasmu di depan Sinuhun. Umpan yang terbuka tidak lagi menjerat ikan.”',
      'Angin malam membawa bau melati dari halaman. Untuk pertama kalinya, senyum Suryalaga terlihat lelah, bukan menang.',
    ],
    choices: [
      {
        text: 'Kembali ke meja carik. Simpan rahasia pangeran itu.',
        hint: 'Kau tahu kini bahwa ambisi Suryalaga adalah umpan untuk sindikat gula.',
        tone: 'siasat',
        effects: { flags: ['tahu_pangeran_setia'] },
        next: 'hub_selidik',
      },
    ],
  },

  sela_tamansari: {
    id: 'sela_tamansari',
    chapter: 2,
    title: 'Cerita Sela: Lorong di Bawah Segaran',
    location: 'Tamansari — urung-urung menuju Sumur Gumuling',
    date: 'Maret 1912 · pukul 18.05',
    paragraphs: [
      'Kau menuruni tangga batu di sisi kolam, lalu masuk ke lorong urung-urung yang curam. Udara di dalam berbau lumut dan air tua. Dinding bata merahnya sempit, sehingga bahumu hampir menyentuh kedua sisinya. Di atas kepalamu dulu terbentang Segaran, danau buatan yang memantulkan gedhong-gedhong Tamansari.',
      'Kompleks ini dibangun pada masa Sultan Hamengku Buwono I, dimulai tahun 1758 dan selesai sekitar 1765. Gambar-gambar teknisnya dikerjakan seorang berkebangsaan Portugis yang dikenal sebagai Demang Tegis. Di masanya, tempat ini adalah taman air untuk Sultan dan keluarganya, dan juga jalan pelarian bila Kraton diserang: pintu air bisa dibuka untuk menenggelamkan lorong-lorong seperti ini.',
      'Lorong berbelok dan bermuara di Sumur Gumuling, bangunan bundar berlantai dua yang dari luar tampak seperti sumur di tengah bekas danau. Di tengahnya, lima tangga bertemu di satu tempat tinggi seperti mimbar. Orang-orang tua mengatakan lima tangga itu lambang lima waktu salat. Dulu ruang bawah tanah ini dipakai sebagai masjid, dengan ceruk-ceruk di dinding sebagai mihrab. Sekarang kolam-kolamnya kering dan beberapa bagian rusak oleh gempa, tinggal dinding dan ceruk yang menyimpan gema.',
      'Kau berdiri di tengah Sumur Gumuling. Suara air menetes dari langit-langit, dan untuk sesaat kau merasa sedang berada di bawah kota yang sama sekali lain: kota yang lebih tua daripada Loji Kebon, lebih tua daripada kontrak-kontrak, dan tidak bisa dibeli dengan gulden. Ketika kau menaiki tangga kembali ke permukaan, lampu-lampu Kepatihan sudah mulai dinyalakan di kejauhan.',
    ],
    choices: [
      {
        text: 'Naik kembali ke permukaan, lalu pulang ke meja carik.',
        hint: 'Kau membawa pemahaman baru tentang kota tua ini, tanpa dokumen tambahan.',
        tone: 'nalar',
        effects: { flags: ['tamansari_selesai'], trust: 2 },
        next: 'hub_selidik',
      },
    ],
  },

  sela_kauman: {
    id: 'sela_kauman',
    chapter: 2,
    title: 'Cerita Sela: Langgar di Kauman',
    location: 'Kauman — langgar dekat Masjid Gedhe',
    date: 'Maret 1912 · pukul 18.25',
    paragraphs: [
      'Kauman adalah kampung sempit di sebelah barat alun-alun, di belakang Masjid Gedhe. Rumah-rumahnya rapat, berhalaman batu, dan di antara rumah-rumah itu berdiri langgar-langgar kayu tempat anak-anak belajar mengaji setelah magrib. Bau kemenyan dan nasi goreng bercampur di gang.',
      'Di salah satu langgar, seorang khatib mengajar sepuluh anak menulis huruf di papan kecil. Ia beberapa tahun lalu pulang dari Mekah, dan caranya mengajar berbeda dari guru agama lain: anak-anak boleh bertanya, dan perempuan juga diberi papan tulis. Orang Kauman menyebutnya Kiai Ahmad Dahlan. Pada November tahun itu juga, murid-muridnya akan mendirikan perkumpulan bernama Muhammadiyah dan membuka sekolah dengan bangku serta papan tulis seperti sekolah negeri.',
      'Kau berdiri di ambang pintu. Anak-anak itu menulis dengan kapur, menghapus dengan kain, lalu menulis lagi. Salah seorang perempuan kecil menoleh kepadamu dan menyodorkan papannya: satu huruf Jawa yang belum selesai. Kau mengangguk, lalu ia tersenyum dan kembali menulis.',
      'Dari surau sebelah terdengar orang membicarakan harga beras dan tanah di Imogiri. Di Surakarta, Sarekat Dagang Islam sudah berganti nama menjadi Sarekat Islam pada 1911 dan akan disahkan pemerintah pada 14 September 1912. Di Kauman, kabar berjalan lewat mulut, dari langgar ke langgar, sebelum sampai ke Kepatihan. Kau menyerahkan beberapa sen ke kotak kayu di depan pintu, lalu berjalan kembali ke Kepatihan.',
    ],
    choices: [
      {
        text: 'Kembali ke meja carik. Biar salinan karbon itu yang bicara.',
        hint: 'Kau melihat siapa yang kelak mengurus sekolah dan surau di kota ini, tanpa dokumen tambahan.',
        tone: 'rasa',
        effects: {
          addEvidence: ['konsep_kontrak'],
          flags: ['loji_selesai'],
          trust: 2,
        },
        next: 'hub_selidik',
      },
    ],
  },

  bab3_1: {
    id: 'bab3_1',
    chapter: 3,
    title: 'Orang Tua di Ruang Brankas',
    location: 'Kraton — Gedhong Kuning',
    date: 'Maret 1912 · pukul 23.40',
    paragraphs: [
      'Malam merayap ke Kepatihan. Kau baru saja menutup buku catatan ketika Kemat, utusan yang membawamu tadi pagi, muncul lagi di ambang pintu. Kali ini tanpa kain penutup wajah. Ia meletakkan sepotong kertas di meja.',
      'Tulisan itu kau kenal dari buku besar Kepatihan: “Aku menunggumu di ruang brankas. Jangan bawa siapa-siapa. — W.”',
      'Gedhong Kuning gelap ketika kau masuk. Hanya satu lampu menyala di dekat brankas. Raden Tumenggung Wirakusuma duduk di kursi kayu, masih memakai pakaian kerja, dengan cincin batu hijau berkilat di jari manisnya. Di depannya, brankas itu masih menganga.',
      '“Aku tahu kau akan datang,” katanya. “Aku hanya tidak menyangka Sinuhun memilih anak carik yang dulu bermain di halaman rumahku.” Ia mengangkat wajah. Tidak ada rasa bersalah di sana. Yang ada hanya kelelahan yang sudah berumur puluhan tahun.',
      '“Ayahmu orang jujur,” lanjutnya. “Ia melaporkan kecurangan pabrik gula kepada Sinuhun. Aku yang menyalin laporannya. Lalu Belanda memecat ayahmu, mengambil tanah kami di Imogiri untuk perkebunan tebu, dan membiarkan ibumu meninggal di rumah sakit tanpa biaya. Sinuhun tidak berdaya. Kontrak politik, katanya. Sejak itu aku tahu, keadilan di negeri ini hanya datang jika kita mengambilnya sendiri.”',
      'Ia menceritakan semuanya dengan datar. Tujuh puluh lima ribu gulden sudah dibagikan kepada 127 keluarga di Imogiri, tanah yang dulu dirampas untuk pabrik gula. Lima puluh ribu masih utuh di sebuah gudang beras di Beringharjo, bersama daftar nama dan buku setoran dana gelap kantor Residen yang ia simpan dua puluh tahun. Ia ingin diadili di pengadilan Kraton, bukan di Loji Kebon, supaya buku itu dibacakan di depan umum.',
      '“Tetapi Van Loenen bergerak lebih cepat,” katanya. “Pagi nanti ia akan datang membawa surat penggeledahan. Kalau aku hilang, buku itu ikut hilang. Kalau aku ditangkap Belanda, aku tidak akan sampai ke pengadilan hidup-hidup. Sekarang kau yang memegang pilihan, Nak Wira.”',
    ],
    choices: [
      {
        text: 'Tangkap dia sekarang. Serahkan kepada Kanjeng Patih sebelum Residen datang.',
        hint: 'Selamatkan wibawa Kraton. Kau kehilangan kepercayaan Ayu dan dua bukti penting.',
        tone: 'nyali',
        effects: { trust: 8, bond: -12, flags: ['tangkap_awal'] },
        next: 'bab3_2',
      },
      {
        text: 'Dengarkan dia sampai selesai. Minta daftar nama dan buku dana gelap.',
        hint: 'Kumpulkan bukti terkuat. Sinuhun mungkin menganggapmu terlalu dekat dengan pelaku.',
        tone: 'nalar',
        effects: {
          addEvidence: ['daftar_imogiri', 'buku_dana_gelap', 'peta_gudang'],
          flags: ['dengar_wirakusuma'],
          bond: 4,
          trust: -2,
        },
        next: 'bab3_2',
      },
      {
        text: 'Tawarkan jalan lain: hadapkan dia kepada Sinuhun sebelum fajar, tanpa Residen.',
        hint: 'Jaga wibawa dan dapatkan daftar, tetapi buku dana gelap tetap di tangannya.',
        tone: 'siasat',
        effects: {
          addEvidence: ['daftar_imogiri', 'peta_gudang'],
          flags: ['rencana_sowan'],
          trust: 4,
        },
        next: 'bab3_2',
      },
    ],
  },

  bab3_2: {
    id: 'bab3_2',
    chapter: 3,
    title: 'Dua Jam Sebelum Fajar',
    location: 'Kraton — Gedhong Kuning',
    date: 'Maret 1912 · pukul 00.15',
    paragraphs: [
      'Pintu di belakangmu berderit. Ayu berdiri di ambang, wajahnya pucat. Ia melihat ayahnya, lalu melihat brankas yang menganga, lalu melihatmu. Perlahan, ia mengerti.',
      '“Ayah...” suaranya hampir hilang. “Kau bilang kau sedang menyelidiki. Kau bilang kau tidak bersalah.”',
      'Wirakusuma menunduk. “Aku memang tidak mengambilnya untuk diriku, Nduk. Aku mengambilnya untuk mereka yang tidak pernah mendapat apa-apa.”',
      'Ayu menoleh kepadamu. “Dan kau? Sejak kapan kau tahu?”',
      'Kau tidak menjawab. Waktu terus berjalan. Di luar, langkah-langkah abdi dalem mulai memenuhi koridor. Fajar tinggal dua jam lagi.',
    ],
    branches: [
      {
        when: { flags: ['tangkap_awal'] },
        paragraphs: [
          'Dua abdi dalem sudah menunggu di luar sejak tadi. Kemat berdiri paling depan, menunggu aba-aba terakhirmu. Wirakusuma tersenyum tipis melihat mereka. “Bagus,” katanya. “Setidaknya kau tidak ragu.”',
        ],
      },
      {
        when: { flags: ['rencana_sowan'] },
        paragraphs: [
          '“Ayah sudah berjanji menyerahkan diri kepada Sinuhun,” katamu. “Bukan kepada Belanda.” Wirakusuma mengangguk pelan, lalu meletakkan sebuah buku bersampul kain di atas meja. “Buku ini akan kubawa sendiri ke hadapan Dalem,” katanya. “Kalau kau membawanya, kau yang akan dituduh mencurinya.”',
        ],
      },
      {
        when: { flags: ['dengar_wirakusuma'] },
        paragraphs: [
          'Buku bersampul kain dan daftar bertulis tangan itu sekarang ada di balik bajumu. Ayu menatap tempat di mana buku-buku itu disembunyikan, lalu menatapmu kembali. “Jadi sekarang kau yang membawa rahasia ayahku,” katanya.',
        ],
      },
      {
        when: { tone: 'nalar' },
        paragraphs: [
          'Ayu membaca wajahmu, lalu membaca tumpukan catatan di bawah lenganmu. “Kau sudah memeriksa semuanya, bukan?” katanya getir. “Semuanya, kecuali perasaan orang yang kau periksa.”',
        ],
      },
      {
        when: { tone: 'rasa' },
        paragraphs: [
          'Ayu menatapmu, menunggu jawaban yang jujur. Ketika kau tetap diam, ia menghela napas. “Kau selalu mendengarkan orang lain,” katanya pelan. “Tetapi kali ini, aku tidak bisa memaafkanmu hanya karena kau mendengarkan.”',
        ],
      },
      {
        when: { tone: 'nyali' },
        paragraphs: [
          'Ayu tidak mundur dari ambang pintu. “Kau tidak terlihat takut,” katanya. “Aku tidak tahu apakah itu membuatku lega atau semakin takut kepadamu.”',
        ],
      },
      {
        when: { tone: 'siasat' },
        paragraphs: [
          'Ayu menatapmu lama, mencoba membaca apa yang kau sembunyikan. “Kau sudah menyiapkan jawaban untuk semuanya, bukan?” katanya. “Bahkan untuk pertanyaan yang belum kutanyakan.”',
        ],
      },
    ],
    choices: [
      {
        text: 'Perintahkan Kemat menggerebek gudang beras di Beringharjo.',
        hint: 'Selamatkan f 50.000. Ayu tetap berdiri di sisimu, entah sebagai saksi atau sebagai anak yang terluka.',
        tone: 'siasat',
        effects: { flags: ['uang_50_diselamatkan'], trust: 5 },
        requires: { evidence: ['peta_gudang'] },
        lockText: 'Kau tidak tahu di mana gudang itu berada.',
        next: 'bab3_3',
      },
      {
        text: 'Minta Ayu memegang daftar nama dan bersiap menjadi saksi.',
        hint: 'Kesaksiannya kuat dan ia akan memberimu halaman buku yang sobek. Uang di gudang belum tentu terselamatkan.',
        tone: 'rasa',
        effects: { flags: ['ayu_bersaksi'], bond: 6, trust: 2, addEvidence: ['halaman_buku'] },
        requires: { minBond: 50, evidence: ['daftar_imogiri'] },
        lockText: 'Ayu belum cukup percaya kepadamu, atau kau tidak memegang daftar nama.',
        next: 'bab3_3',
      },
      {
        text: 'Kunci ruang brankas. Hadapi mereka bertiga sampai fajar.',
        hint: 'Tidak ada yang keluar, tidak ada yang diamankan.',
        tone: 'nyali',
        effects: { trust: 2, flags: ['ruang_dikunci'] },
        next: 'bab3_3',
      },
      {
        text: 'Ikuti Kemat ke lorong. Tanyai dia mengapa ia membawamu kemari.',
        hint: 'Utusan yang membawa lilin itu tahu lebih banyak daripada yang ia katakan.',
        tone: 'rasa',
        next: 'sela_kemat',
        hideWhenFlag: 'kemat_bercerita',
      },
      {
        text: 'Amati tangan Wirakusuma dan surat bercap merah di meja. Bandingkan tulisannya.',
        hint: 'Kau menyalin surat Kepatihan setiap hari. Ada tanda tangan yang tidak bisa kau lupakan.',
        tone: 'nalar',
        next: 'sela_tulisan',
      },
    ],
  },

  sela_kemat: {
    id: 'sela_kemat',
    chapter: 3,
    title: 'Cerita Sela: Abdi Dalem yang Menunggu Fajar',
    location: 'Kraton — lorong Gedhong Kuning',
    date: 'Maret 1912 · pukul 00.30',
    paragraphs: [
      'Kau mengikuti Kemat ke lorong di samping Gedhong Kuning. Lampu minyak di tangannya membuat bayang-bayang kalian memanjang di dinding bata. Di luar, halaman Kraton sunyi; hanya sesekali terdengar bunyi sandal abdi dalem yang berjalan berganti jaga.',
      '“Saya sudah dua belas tahun ngabdi,” kata Kemat pelan, tanpa diminta. “Bapak saya juga abdi dalem. Kami tidak digaji seperti carik di Kepatihan. Upah kami sambatan, dibagi menjelang Garebeg atau Sekaten, dan kadang-kadang hanya cukup untuk membeli beras seminggu. Karena itu banyak abdi dalem berdagang di pasar atau membatik di rumah. Ngabdi itu bukan pekerjaan, Mas. Itu utang kepada Dalem.”',
      'Ia berhenti di depan jendela yang menghadap ke utara, ke arah alun-alun. “Surat yang saya antar kemarin subuh bukan surat pertama. Bulan lalu saya juga membawa surat bercap merah kepada Mbah Joyo. Saya tidak tahu isinya. Yang saya tahu, orang yang menyuruh saya selalu memakai cincin batu hijau.” Ia menoleh. “Saya membawamu kemari karena orang tua itu pernah memberi saya pekerjaan di rumahnya waktu saya belum punya apa-apa. Saya tidak tahu apakah itu berarti saya berkhianat kepada Dalem.”',
      'Kau tidak menjawab. Di ujung lorong, lampu di ruang brankas masih menyala. Kemat meniup lampunya sebentar, lalu menyalakannya kembali, seolah memastikan api itu tetap hidup untuk beberapa jam lagi.',
    ],
    choices: [
      {
        text: 'Kembali ke ruang brankas. Perkara ini harus selesai sebelum fajar.',
        tone: 'siasat',
        effects: { flags: ['kemat_bercerita'] },
        next: 'bab3_2',
      },
    ],
  },

  sela_tulisan: {
    id: 'sela_tulisan',
    chapter: 3,
    title: 'Cerita Sela: Angka Tujuh Tanpa Ekor',
    location: 'Kraton — Gedhong Kuning',
    date: 'Maret 1912 · pukul 00.40',
    paragraphs: [
      'Kau memandang surat bercap merah yang sejak pagi memanggilmu. Surat itu kau letakkan di bawah lampu minyak, tepat di samping kertas bertanda “W.” yang ditulis Wirakusuma untuk memanggilmu ke ruang brankas.',
      'Angka f 125.000 di surat Sinuhun ditulis dengan tangan rapi. Angka tujuhnya tanpa ekor, dan angka satunya ditarik panjang di ujung. Di kertas bertanda “W.”, angka tujuh itu sama persis. Kau pernah melihat tulisan yang sama di buku besar Kepatihan, pada kolom persetujuan yang ditandatangani Wirakusuma setiap bulan.',
      '“Kau menyalin suratku terlalu lama,” kata Wirakusuma dari kursinya, tanpa marah. “Seorang carik harus bisa mengenali tulisan siapa pun di Kepatihan, termasuk tulisan pejabat yang paling rapi.” Ia meletakkan tangannya di samping surat itu, dan cincin batu hijau berkilat sekali di bawah lampu. “Kelak, kalau kau harus memilih antara orang yang menandatangani dan orang yang menulis, ingat angka tujuh ini.”',
      'Kau tidak bertanya lebih jauh. Kau hanya menyimpan ingatan itu baik-baik: tangan yang menulis surat bercap merah itu sudah kau kenal sebelum fajar.',
    ],
    choices: [
      {
        text: 'Kembali ke hadapan Wirakusuma dan Ayu. Ingat angka tujuh itu.',
        hint: 'Kau tahu kini bahwa surat bercap merah ditulis dengan tangan Wirakusuma sendiri.',
        tone: 'nalar',
        effects: { flags: ['ingat_tujuh'] },
        next: 'bab3_2',
      },
    ],
  },

  bab3_3: {
    id: 'bab3_3',
    chapter: 3,
    title: 'Regol Dibuka Sebelum Fajar',
    location: 'Kraton — halaman Srimanganti',
    date: 'Maret 1912 · pukul 05.10',
    paragraphs: [
      'Fajar belum sepenuhnya tiba ketika regol Srimanganti dibuka. Di halaman, dua serdadu marsose berdiri dengan senapan di bahu. Di depan mereka, Meneer Van Loenen turun dari kereta, rapi dalam setelan putih, membawa map kulit.',
      'Di dalam bangsal, Sri Sultan sudah duduk di dampar. Kanjeng Patih berdiri di sisi kanan. Suryalaga di kiri, tangan bersedekap. Sindunegara berdiri paling belakang, wajahnya seperti kertas yang siap disobek.',
      'Van Loenen membungkuk formal, lalu meletakkan map di meja. “Tuanku, kami menerima laporan bahwa kas Kesultanan telah dicuri. Kami tahu siapa pelakunya. Kami hanya ingin membantu menjaga kehormatan Kraton.”',
      'Sinuhun tidak melihat map itu. Beliau melihatmu.',
    ],
    next: 'sidang',
    nextLabel: 'Majulah. Taruh seluruh berkasmu di meja.',
  },

  sidang: {
    id: 'sidang',
    chapter: 4,
    title: 'Sidang di Srimanganti',
    location: 'Kraton — Bangsal Srimanganti',
    date: 'Maret 1912 · pukul 05.30',
    isFinal: true,
    paragraphs: [
      'Van Loenen lebih dulu bicara. Ia menyebut nama Kanjeng Pangeran Suryalaga: seorang pangeran yang bermimpi menjadi raja, yang bertemu bankir dan rentenir, yang konon membutuhkan banyak uang untuk membiayai rencananya. Lalu ia menyebut Sindunegara: pejabat yang menggadaikan kunci Patih karena utang judi. Bukti-bukti itu disusun rapi, seperti orang menyusun piring di meja makan.',
      'Suryalaga tertawa pendek. “Kalau aku ingin uang, Meneer, aku tidak perlu mencuri dari brankas adikku. Aku hanya perlu menandatangani kontrak tanah dengan perusahaanmu.”',
      'Sindunegara membuka mulut, tetapi tidak ada suara yang keluar. Ia menatapmu seperti orang yang menunggu tali gantungan.',
      'Wirakusuma berdiri di dekat pintu, dikawal dua abdi dalem. Ayu berdiri di belakangnya. Sinuhun mengangkat tangan, dan bangsal itu menjadi sunyi.',
      '“Carik Wira,” kata beliau. “Kau yang kupanggil sejak fajar. Kau yang melihat brankas itu lebih dulu daripada siapa pun. Sebelum kau menyebut nama, Van Loenen minta menguji berkasmu. Hadapi dia dulu.”',
    ],
    branches: [
      {
        when: { flags: ['peti_ibunda'] },
        paragraphs: [
          'Di saku dalam, kertas tua ibumu masih terlipat. Kau menyentuhnya sekali, lalu melepaskan tangan. Nama di kertas itu belum kau sebut kepada siapa pun.',
        ],
      },
      {
        when: { flags: ['tahu_sekolah_ayu'] },
        paragraphs: [
          'Kau ingat kata-kata Ayu di bawah beringin: ia sudah sepuluh tahun mencatat perintah orang lain, dan kini ingin melihat kau mencatat yang sebenarnya. Ayu berdiri di belakang ayahnya, menatap lurus ke arahmu.',
        ],
      },
      {
        when: { flags: ['dengar_gamelan'] },
        paragraphs: [
          'Dentang pelan gamelan Sekaten yang kau dengar pagi itu seakan masih tinggal di telinga. Garebeg tidak bisa ditunda. Kau menarik napas dan meluruskan punggung.',
        ],
      },
      {
        when: { flags: ['ingat_tujuh'] },
        paragraphs: [
          'Sebelum Van Loenen selesai bicara, matamu sudah mencari angka tujuh di surat bercap merah. Tujuh tanpa ekor. Kau tahu tangan yang menulisnya, dan itu membuatmu lebih tenang.',
        ],
      },
      {
        when: { flags: ['kemat_bercerita'] },
        paragraphs: [
          'Kau ingat pengakuan Kemat di lorong: bulan lalu ia membawa surat bercap merah kepada Mbah Joyo, disuruh orang bercincin batu hijau. Kemat berdiri di dekat pintu, menunduk, menunggu kau memakai ingatan itu.',
        ],
      },
      {
        when: { flags: ['tahu_akta_1879'] },
        paragraphs: [
          'Suryalaga menyebut kata “kontrak tanah”, dan kau menjawab dengan suara tenang sambil menoleh kepada Van Loenen. “Aku pernah membaca akta tanah Imogiri tahun 1879, Meneer. Nama Tuan ada di situ. Nama Wirakusuma juga.” Van Loenen terdiam. Suryalaga menyilangkan tangan, menikmati keheningan itu. Wirakusuma berdiri kaku di dekat pintu, menatap lantai.',
        ],
      },
      {
        when: { flags: ['tahu_pangeran_setia'] },
        paragraphs: [
          'Suryalaga menjawab tuduhan Van Loenen dengan suara tenang. “Pangeran yang lapar memang mudah dibeli, Meneer. Sayangnya kau salah membaca siapa yang lapar.” Ia melirikmu sekilas. Kau ingat serambi batu di Tamansari dan surat bercap Sinuhun di balik kainnya. Kau tidak menyebut rahasia itu, tetapi kini kau tahu umpan siapa yang sedang bermain di bangsal ini.',
        ],
      },
      {
        when: { tone: 'nalar' },
        paragraphs: [
          'Sinuhun menatap tumpukan catatan di sampingmu. “Kau datang dengan angka, Carik,” kata beliau pelan. “Semoga angka-angka itu tidak berbohong di depan orang yang biasa mengubahnya.” Di belakang Wirakusuma, Ayu mengangguk sekali, seperti mengenali kebiasaanmu mencoret-coret tepi kertas sebelum bicara.',
        ],
      },
      {
        when: { tone: 'rasa' },
        paragraphs: [
          '“Kau mendengar orang lebih dulu sebelum bicara,” kata Sinuhun, lebih kepada Van Loenen daripada kepadamu. “Itu jarang dimiliki seorang carik.” Ayu menatapmu dari belakang ayahnya, dan untuk sesaat wajahnya tidak lagi tertutup.',
        ],
      },
      {
        when: { tone: 'nyali' },
        paragraphs: [
          'Sinuhun memperhatikan punggungmu yang tegak. “Kau tidak gemetar,” kata beliau. “Bagus. Di ruangan ini, orang yang gemetar selalu bicara terlalu cepat.” Di belakang, Ayu menyilangkan tangan, menahan napas seperti orang yang sudah lama menunggu kau berdiri setegak itu.',
        ],
      },
      {
        when: { tone: 'siasat' },
        paragraphs: [
          'Sinuhun menyandarkan punggung, lalu tersenyum tipis. “Kau datang seperti orang yang sudah menyiapkan tiga jawaban,” kata beliau. “Aku hanya berharap salah satunya adalah kebenaran.” Ayu menatapmu lama, mencoba menebak berapa banyak yang kau simpan di balik wajah tenangmu.',
        ],
      },
    ],
    next: 'sidang_bantah_1',
    nextLabel: 'Hadapi bantahan pertama Van Loenen',
  },

  sidang_bantah_1: {
    id: 'sidang_bantah_1',
    chapter: 4,
    title: 'Bantahan Pertama: Brankas yang Dibuka',
    location: 'Kraton — Bangsal Srimanganti',
    date: 'Maret 1912 · pukul 05.45',
    isFinal: true,
    paragraphs: [
      'Van Loenen bangkit sebelum kau sempat menyebut nama. “Tuanku, izinkan aku menguji kesaksian carik ini. Ia mengatakan brankas dibuka oleh orang dalam. Tetapi Mbah Joyo yang berjaga malam itu. Dari mana Carik Wira tahu brankas tidak dipecah? Dari mana ia tahu ada salinan kunci? Semua itu bisa jadi karangan seorang juru tulis yang ingin mencari muka.”',
      'Mbah Joyo menunduk di belakang. Sindunegara menahan napas. Suryalaga menyilangkan tangan dengan wajah datar. Sinuhun menoleh kepadamu. “Jawab, Carik. Tunjukkan bukti yang kau bawa.”',
    ],
    branches: [
      {
        when: { tone: 'nalar' },
        paragraphs: [
          'Kau membuka berkas dengan urutan yang sudah kau susun sejak semalam. Sinuhun menyandarkan dagu pada tangan; Ayu mencondongkan badan sedikit, seperti orang yang tahu kau akan bicara dengan catatan.',
        ],
      },
      {
        when: { tone: 'rasa' },
        paragraphs: [
          'Kau menarik napas dan mengingat semua orang yang bercerita kepadamu malam itu: Joyo, Kemat, dan Ayu di bawah beringin. Ayu melepaskan gigitan di bibirnya. Sinuhun menunggu, tanpa meminta kau cepat.',
        ],
      },
      {
        when: { tone: 'nyali' },
        paragraphs: [
          'Kau melangkah setengah langkah ke depan, dekat ke meja Van Loenen. Serdadu di pintu menegang, tetapi Sinuhun tidak menghentikanmu. Ayu menatap punggungmu dengan campuran khawatir dan bangga.',
        ],
      },
      {
        when: { tone: 'siasat' },
        paragraphs: [
          'Kau menyapa Van Loenen dengan suara tenang, seolah sedang menawar kain di pasar. Ayu mengerutkan kening, mencoba membaca permainanmu. Sinuhun menunggu, seperti hakim yang sudah terbiasa mendengar teka-teki.',
        ],
      },
    ],
    choices: [
      {
        text: 'Ajukan pemeriksaan brankas: tidak ada bekas congkel, engsel utuh, jam berhenti di 02.10.',
        hint: 'Bukti fisik paling kuat bahwa brankas dibuka dengan cara yang sah.',
        tone: 'nalar',
        requires: { evidence: ['brankas_paksa'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 4 },
        next: 'sidang_bantah_2',
      },
      {
        text: 'Tunjukkan goresan halus salinan kunci Patih di silinder kunci brankas.',
        hint: 'Menjelaskan bagaimana kunci asli bisa dipakai tanpa merusak brankas.',
        tone: 'nalar',
        requires: { evidence: ['kunci_rangkap'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 3 },
        next: 'sidang_bantah_2',
      },
      {
        text: 'Bacakan tiket gadai: Sindunegara menggadaikan salinan kunci Patih dan Van Loenen menjadi penjamin.',
        hint: 'Menghubungkan salinan kunci dengan Sindunegara dan Loji Kebon.',
        tone: 'siasat',
        requires: { evidence: ['tiket_gadai'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 3 },
        next: 'sidang_bantah_2',
      },
      {
        text: 'Bacakan kesaksian Mbah Joyo tentang pria bercincin batu hijau yang memberinya wedang jahe.',
        hint: 'Kesaksian saksi mata, meski Van Loenen bisa menyebutnya kabur.',
        tone: 'rasa',
        requires: { evidence: ['kesaksian_joyo'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 3 },
        next: 'sidang_bantah_2',
      },
      {
        text: 'Tunjukkan bahwa Suryalaga menyebut jam brankas sebelum diberi tahu, dan Sindunegara menyembunyikan sobekan tiket.',
        hint: 'Reaksi mencurigakan, tetapi belum membuktikan siapa yang membuka brankas.',
        tone: 'nyali',
        requires: { evidence: ['reaksi_saksi'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 2 },
        next: 'sidang_bantah_2',
      },
      {
        text: 'Berdiam. Biarkan Van Loenen mengisi keheningan.',
        hint: 'Kau tidak mengajukan bukti. Kepercayaan Sinuhun turun.',
        tone: 'siasat',
        effects: { trust: -3 },
        next: 'sidang_bantah_2',
      },
    ],
  },

  sidang_bantah_2: {
    id: 'sidang_bantah_2',
    chapter: 4,
    title: 'Bantahan Kedua: Ke Mana Uang Itu Pergi',
    location: 'Kraton — Bangsal Srimanganti',
    date: 'Maret 1912 · pukul 05.55',
    isFinal: true,
    paragraphs: [
      'Van Loenen membuka map kulitnya lagi. “Tuanku, bahkan bila brankas dibuka dengan kunci, itu hanya membuktikan seorang bendahara mengambil uang. Di mana bukti bahwa uang itu mengalir ke Imogiri, atau bahwa kantor Residen punya kepentingan? Carik ini menyusun cerita dari kertas yang ia kumpulkan sendiri.”',
      'Suryalaga menatapmu tanpa berkedip. Di belakang, Ayu memegang ujung selendangnya. Sinuhun berkata pelan, “Satu bantahan lagi, Carik. Pilih bukti yang paling kuat.”',
    ],
    branches: [
      {
        when: { tone: 'nalar' },
        paragraphs: [
          'Kau meletakkan catatan berikutnya di meja dengan rapi, dan Sinuhun mengikuti gerakan tanganmu. “Teruskan,” kata beliau. Ayu menegakkan punggung; ia mengenal cara kau menyusun angka.',
        ],
      },
      {
        when: { tone: 'rasa' },
        paragraphs: [
          'Kau menyebut nama-nama tanpa marah, seperti orang membacakan doa. Suara Ayu terdengar bergetar sedikit ketika ia menahan napas. Sinuhun menunduk, mendengarkan sampai selesai.',
        ],
      },
      {
        when: { tone: 'nyali' },
        paragraphs: [
          'Kau menatap Van Loenen lurus ketika membuka bukti berikutnya. Ayu mengangkat dagu, bangga dan cemas sekaligus. Sinuhun tidak memalingkan pandangan darimu.',
        ],
      },
      {
        when: { tone: 'siasat' },
        paragraphs: [
          'Kau membiarkan Van Loenen selesai bicara sebelum menunjukkan kartu berikutnya. Ayu melirikmu curiga, seperti orang yang baru sadar sedang bermain papan dengan pemain yang menyembunyikan bidak.',
        ],
      },
    ],
    choices: [
      {
        text: 'Tunjukkan surat perintah Sinuhun: kas itu untuk cadangan pangan dan Imogiri, dan Residen tidak boleh tahu.',
        hint: 'Menegaskan kas itu dana Kraton untuk rakyat, bukan uang pribadi Wirakusuma.',
        tone: 'siasat',
        requires: { evidence: ['surat_sandi'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 2 },
        next: 'sidang_putusan',
      },
      {
        text: 'Bacakan halaman buku besar: f 125.000 dicatat sebagai pinjaman tanah kepada NV Handel Maatschappij, ditandatangani “W”.',
        hint: 'Menunjukkan uang itu dicatat sebagai pinjaman, bukan untuk keperluan pribadi Wirakusuma.',
        tone: 'nalar',
        requires: { evidence: ['halaman_buku'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 3 },
        next: 'sidang_putusan',
      },
      {
        text: 'Tunjukkan surat penarikan 2 Februari: perintah Wirakusuma, cap, dan tanda tangan saksi Sindunegara.',
        hint: 'Membuktikan penarikan dilakukan lewat administrasi resmi Kepatihan.',
        tone: 'nalar',
        requires: { evidence: ['surat_penarikan'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 3 },
        next: 'sidang_putusan',
      },
      {
        text: 'Ulangi bahwa Van Loenen menyebut jumlah uang yang hilang sebelum pengumuman resmi.',
        hint: 'Menunjukkan Loji Kebon sudah tahu sebelum kasus dibuka.',
        tone: 'siasat',
        requires: { evidence: ['slip_van_loenen'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 3 },
        next: 'sidang_putusan',
      },
      {
        text: 'Bacakan rancangan kontrak pengawas keuangan Belanda atas kas Kesultanan.',
        hint: 'Memperlihatkan kepentingan Belanda terhadap kas Kraton.',
        tone: 'nalar',
        requires: { evidence: ['konsep_kontrak'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 3 },
        next: 'sidang_putusan',
      },
      {
        text: 'Tunjukkan surat Wirakusuma: “Uang itu bukan untuk diriku.”',
        hint: 'Menjelaskan motif, meski hanya pengakuan tertulis seorang tersangka.',
        tone: 'rasa',
        requires: { evidence: ['surat_ayah'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 2 },
        next: 'sidang_putusan',
      },
      {
        text: 'Bacakan daftar 127 nama keluarga Imogiri dan catatan “tanah dirampas 1879”.',
        hint: 'Menunjukkan ke mana f 75.000 disalurkan.',
        tone: 'rasa',
        requires: { evidence: ['daftar_imogiri'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 3 },
        next: 'sidang_putusan',
      },
      {
        text: 'Bacakan buku setoran dana gelap Loji Kebon selama dua puluh tahun.',
        hint: 'Bukti terkuat tentang keterlibatan kantor Residen.',
        tone: 'siasat',
        requires: { evidence: ['buku_dana_gelap'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 4 },
        next: 'sidang_putusan',
      },
      {
        text: 'Tunjukkan peta gudang di Beringharjo, tempat f 50.000 masih tersimpan.',
        hint: 'Menunjukkan sisa uang masih bisa diamankan.',
        tone: 'nyali',
        requires: { evidence: ['peta_gudang'] },
        hideWhenLocked: true,
        lockText: 'Bukti itu tidak ada di berkasmu.',
        effects: { trust: 2 },
        next: 'sidang_putusan',
      },
      {
        text: 'Berdiam. Biarkan Van Loenen menyelesaikan tuduhannya.',
        hint: 'Kau tidak mengajukan bukti. Kepercayaan Sinuhun turun.',
        tone: 'siasat',
        effects: { trust: -3 },
        next: 'sidang_putusan',
      },
    ],
  },

  sidang_putusan: {
    id: 'sidang_putusan',
    chapter: 4,
    title: 'Kata Terakhir Sebelum Putusan',
    location: 'Kraton — Bangsal Srimanganti',
    date: 'Maret 1912 · pukul 06.05',
    isFinal: true,
    paragraphs: [
      'Bantahan terakhir selesai. Angin pagi masuk lewat celah jendela bangsal, membawa bau tanah basah dari alun-alun. Van Loenen menutup map kulitnya perlahan. Suryalaga tidak lagi tersenyum. Sindunegara menatap lantai seolah-olah lantai itu bisa membuka pintu baginya.',
      'Sinuhun mengangkat tangan. Semua kepala menunduk. “Cukup. Aku sudah mendengar cukup banyak,” kata beliau. “Sekarang, Carik Wira, sebutkan siapa yang harus bertanggung jawab, dan bagaimana kas ini harus diselesaikan.”',
    ],
    choices: [
      {
        text: 'Bacakan semua bukti. Tuding Wirakusuma, lalu beberkan dana gelap Loji Kebon.',
        hint: 'Kebenaran penuh. Berat, berbahaya, dan hanya berhasil bila berkasmu kuat serta uang di gudang sudah diamankan.',
        tone: 'nalar',
        resolve: 'expose',
      },
      {
        text: 'Tawarkan kesepakatan kepada Van Loenen: kas ditutup, pengawas dibatalkan.',
        hint: 'Kraton selamat. Ayu tidak akan memaafkanmu.',
        tone: 'siasat',
        resolve: 'bargain',
      },
      {
        text: 'Bantu Wirakusuma lolos, lalu kirim daftar nama ke surat kabar.',
        hint: 'Api yang menyala cepat, dengan risiko membakar rumahmu sendiri.',
        tone: 'nyali',
        resolve: 'flee',
        requires: { anyFlags: ['dengar_wirakusuma', 'rencana_sowan'] },
        lockText: 'Kau belum tahu cukup banyak tentang rencananya untuk membantunya lolos.',
      },
      {
        text: 'Tuding Kanjeng Pangeran Suryalaga sebagai dalangnya.',
        hint: 'Ia berkuasa dan berbahaya. Van Loenen akan senang.',
        tone: 'nyali',
        resolve: 'accuse_suryalaga',
      },
      {
        text: 'Serahkan Sindunegara sebagai pelaku. Lindungi nama Wirakusuma demi Ayu.',
        hint: 'Satu nama untuk menutup semuanya. Harga: kejujuranmu.',
        tone: 'rasa',
        resolve: 'sacrifice_sindunegara',
      },
      {
        text: 'Serahkan berkas kepada Kanjeng Patih. Biar Kraton mengadili sendiri di balik regol.',
        hint: 'Kraton menjaga wibawanya dan Loji Kebon tidak mendapat pintu. Kebenaran tidak dibacakan di depan umum.',
        tone: 'siasat',
        resolve: 'serahkan_patih',
        requires: { evidence: ['daftar_imogiri'], minEvidence: 6 },
        lockText: 'Kau belum memegang daftar nama atau berkasmu belum cukup kuat untuk meyakinkan Kanjeng Patih.',
      },
      {
        text: 'Serahkan berkas kepada Kanjeng Pangeran Suryalaga. Biar ia yang berhadapan dengan Van Loenen.',
        hint: 'Seorang pangeran bisa menutup pintu Loji Kebon. Ia juga bisa memakai kebenaranmu untuk naik.',
        tone: 'siasat',
        resolve: 'dukung_suryalaga',
        requires: { flags: ['suryalaga_sekutu'], evidence: ['daftar_imogiri'] },
        lockText: 'Suryalaga belum menganggapmu sekutunya, atau daftar nama belum ada di tanganmu.',
      },
      {
        text: 'Serahkan salinan daftar nama ke pasar dan surau. Biar rakyat yang menuntut.',
        hint: 'Kebenaran yang keluar dari bangsal tidak bisa ditarik kembali. Van Loenen tidak bisa membungkam seluruh kota.',
        tone: 'nyali',
        resolve: 'serahkan_rakyat',
        requires: { evidence: ['daftar_imogiri', 'buku_dana_gelap'] },
        lockText: 'Kau belum memegang daftar nama dan buku dana gelap yang bisa menggerakkan rakyat.',
      },
      {
        text: 'Serahkan daftar nama kepada jaringan Pasar Gedhe dan surau Kauman yang kau kenal di seberang Loji.',
        hint: 'Jaringan pasar dan langgar yang kau temui di Bab II siap menyebarkan salinan tanpa menunggu Loji.',
        tone: 'nyali',
        resolve: 'serahkan_rakyat',
        requires: {
          evidence: ['daftar_imogiri'],
          flags: ['loji_selesai'],
          notFlags: ['warni_teman'],
        },
        lockText: 'Kau harus memegang daftar nama dan sudah menjelajah pasar atau surau di sekitar Loji.',
      },
      {
        text: 'Terima tawaran Van Loenen. Serahkan seluruh berkas kepada Loji Kebon.',
        hint: 'Kas selamat, Kraton aman, dan kau mendapat rumah serta gaji tiga ratus gulden. Ayu tidak akan memaafkanmu.',
        tone: 'siasat',
        resolve: 'bekerja_loji',
        requires: { anyFlags: ['van_loenen_tertipu'] },
        lockText: 'Van Loenen belum pernah menawarkan pekerjaan kepadamu.',
      },
      {
        text: 'Bawa f 50.000 dan daftar nama ke Imogiri. Kembalikan langsung kepada pemiliknya.',
        hint: 'Tanpa pengadilan dan tanpa surat kabar. Kau menukar kursimu dengan uang yang kembali ke tangan yang berhak.',
        tone: 'rasa',
        resolve: 'kembalikan_tanah',
        requires: { evidence: ['daftar_imogiri', 'peta_gudang'], flags: ['uang_50_diselamatkan'] },
        lockText: 'Kau harus sudah mengamankan f 50.000 di gudang Beringharjo dan memegang daftar nama.',
      },
      {
        text: 'Bela Wirakusuma. Surat bercap merah itu ditulis oleh tangannya sendiri atas perintah Sinuhun.',
        hint: 'Pencuri yang kau kejar ternyata menjalankan perintah rahasia. Brankas kosong itu umpan untuk Loji Kebon.',
        tone: 'nalar',
        resolve: 'bela_wirakusuma',
        requires: { evidence: ['surat_sandi', 'surat_ayah'], flags: ['baca_surat_ayah'] },
        lockText: 'Kau harus memegang surat bercap merah dan sudah membuka surat Wirakusuma bersama Ayu.',
      },
      {
        text: 'Akui nama pertama di daftar itu. Sawah keluargamu sendiri ada di Imogiri.',
        hint: 'Nama pertama di daftar 127 nama adalah nama ibumu. Kau bukan lagi orang luar dalam perkara ini.',
        tone: 'rasa',
        resolve: 'akui_leluhur',
        requires: { evidence: ['daftar_imogiri'] },
        lockText: 'Kau belum memegang daftar 127 nama yang memuat nama ibumu.',
      },
      {
        text: 'Bongkar buku kedua Van Loenen. Dana gelap itu masuk ke kantongnya sendiri.',
        hint: 'Musuh di depan sidang ternyata mencuri dari kantornya sendiri. Ia bisa jatuh tanpa Kraton kehilangan apa pun.',
        tone: 'siasat',
        resolve: 'bongkar_van_loenen',
        requires: { evidence: ['buku_dana_gelap', 'slip_van_loenen', 'konsep_kontrak'] },
        lockText: 'Kau harus memegang buku dana gelap, slip setoran, dan salinan kontrak pengawas.',
      },
      {
        text: 'Minta Rara Warni bersaksi tentang buku hijau di meja Van Loenen.',
        hint: 'Juru ketik Loji Kebon sudah mempercayaimu. Kesaksiannya menghubungkan buku dana gelap dengan rekening pribadi Van Loenen.',
        tone: 'siasat',
        resolve: 'bongkar_van_loenen',
        requires: { evidence: ['buku_dana_gelap'], flags: ['warni_teman'] },
        lockText: 'Kau harus memegang buku dana gelap dan sudah mendapat kepercayaan Rara Warni.',
      },
      {
        text: 'Bentangkan akta 1879. Wirakusuma dan Van Loenen adalah sekutu sejak awal.',
        hint: 'Dua tangan menandatangani perampasan tanah Imogiri pada 1879. Yang satu kini membagi uang, yang lain membagi janji.',
        tone: 'nalar',
        resolve: 'bongkar_sekutu',
        requires: { evidence: ['daftar_imogiri'], flags: ['tahu_akta_1879'] },
        lockText: 'Kau harus sudah membaca akta 1879 di arsip Kepatihan dan memegang daftar 127 nama.',
      },
      {
        text: 'Serahkan berkas kepada Suryalaga. Ungkap bahwa ambisinya adalah umpan bagi sindikat gula.',
        hint: 'Pangeran yang tampak lapar takhta ternyata bekerja untuk Sinuhun. Berkasmu menutup perangkap yang ia pasang sejak awal.',
        tone: 'siasat',
        resolve: 'buka_pangeran_setia',
        requires: { evidence: ['daftar_imogiri'], flags: ['tahu_pangeran_setia'] },
        lockText: 'Kau harus sudah mendengar pengakuan Suryalaga di Tamansari dan memegang daftar 127 nama.',
      },
    ],
  },
};
