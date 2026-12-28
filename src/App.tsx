import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Copy,
  Download,
  Eye,
  Fingerprint,
  Heart,
  ImageDown,
  Info,
  Landmark,
  Lock,
  MapPin,
  RotateCcw,
  ScrollText,
  Share2,
  ShieldCheck,
  Sparkles,
  Type,
  Upload,
  X,
} from 'lucide-react';
import {
  BRANCH_POINTS,
  BRANCH_POINT_IDS,
  CHAPTERS,
  ENDINGS,
  ENDING_HINT_THRESHOLD,
  ENDING_ORDER,
  EVIDENCE,
  EVIDENCE_ORDER,
  MEDALS,
  MEDAL_ORDER,
  RESOLVE_KINDS,
  SCENES,
  TONES,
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
} from './story';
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
} from './rules';
import { buildEndingSummary, listJourneyEntries } from './summary';
import {
  buildEndingShareData,
  buildEndingShareText,
  shareCardFileName,
} from './share';
import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH, drawEndingShareCard } from './shareCard';
import type {
  BranchPointId,
  Choice,
  EndingDef,
  EndingId,
  EvidenceDef,
  EvidenceDocumentKind,
  EvidenceId,
  GameState,
  MedalId,
  ResolveKind,
  Scene,
  SceneId,
  Snapshot,
  Tone,
  ToneCounts,
} from './story';

const SAVE_KEY = 'serat-sandi-save-v1';
const UNLOCK_KEY = 'serat-sandi-endings-v1';
const MEDALS_KEY = 'serat-sandi-medals-v1';
export const READING_KEY = 'serat-sandi-reading-v1';

export type ReadingSettings = {
  fontSize: number;
  columnWidth: number;
  lineHeight: number;
};

export const READING_FONT_OPTIONS = [
  { value: 90, label: 'Kecil' },
  { value: 100, label: 'Normal' },
  { value: 115, label: 'Besar' },
  { value: 130, label: 'Sangat besar' },
] as const;

export const READING_WIDTH_OPTIONS = [
  { value: 56, label: 'Sempit' },
  { value: 68, label: 'Sedang' },
  { value: 80, label: 'Lebar' },
] as const;

export const READING_LINE_OPTIONS = [
  { value: 1.5, label: 'Rapat' },
  { value: 1.7, label: 'Normal' },
  { value: 2, label: 'Longgar' },
] as const;

export const DEFAULT_READING_SETTINGS: ReadingSettings = {
  fontSize: 100,
  columnWidth: 68,
  lineHeight: 1.7,
};

export function parseReadingSettings(raw: string | null): ReadingSettings {
  if (!raw) return { ...DEFAULT_READING_SETTINGS };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...DEFAULT_READING_SETTINGS };
    }
    const value = parsed as Record<string, unknown>;
    const fontSize = READING_FONT_OPTIONS.find((option) => option.value === value.fontSize);
    const columnWidth = READING_WIDTH_OPTIONS.find((option) => option.value === value.columnWidth);
    const lineHeight = READING_LINE_OPTIONS.find((option) => option.value === value.lineHeight);
    return {
      fontSize: fontSize?.value ?? DEFAULT_READING_SETTINGS.fontSize,
      columnWidth: columnWidth?.value ?? DEFAULT_READING_SETTINGS.columnWidth,
      lineHeight: lineHeight?.value ?? DEFAULT_READING_SETTINGS.lineHeight,
    };
  } catch {
    return { ...DEFAULT_READING_SETTINGS };
  }
}

const TONE_LABEL: Record<Tone, string> = {
  nalar: 'Nalar',
  rasa: 'Rasa',
  nyali: 'Nyali',
  siasat: 'Siasat',
};

const WATAK_DESC: Record<Tone, string> = {
  nalar: 'Kau mengandalkan catatan, angka, dan urutan sebab-akibat.',
  rasa: 'Kau mendengarkan orang lain sebelum memutuskan.',
  nyali: 'Kau berani melangkah lebih dulu, meski risikonya belum jelas.',
  siasat: 'Kau membaca peluang dan menyimpan kartu sampai saat yang tepat.',
};

const MAX_TONE_COUNT = 999;
const WATAK_NOTICE_MIN_TOTAL = 4;
const WATAK_NOTICE_MIN_LEAD = 2;

function toneLead(tones: ToneCounts, tone: Tone): number {
  const others = TONES.filter((item) => item !== tone).map((item) => tones[item] ?? 0);
  return (tones[tone] ?? 0) - Math.max(0, ...others);
}

function newMedalNotices(
  flags: ReadonlyArray<string>,
  unlocked: ReadonlyArray<EndingId>,
  earned: ReadonlyArray<MedalId>,
): Omit<Notice, 'id'>[] {
  return getEarnedMedals({ flags, unlocked })
    .filter((id) => !earned.includes(id))
    .map((id) => ({ kind: 'good' as const, text: `Medali baru · ${MEDALS[id].title}` }));
}

type ModalKind = 'history' | 'dossier' | 'reset' | 'reading' | 'backup' | null;

interface Notice {
  id: number;
  kind: 'evidence' | 'good' | 'bad';
  text: string;
}

function clamp(n: number) {
  return Math.max(0, Math.min(100, n));
}

function signed(n: number) {
  return `${n > 0 ? '+' : ''}${n}`;
}

function hasOwnKey(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function parseToneCounts(raw: unknown): ToneCounts {
  const counts = createToneCounts();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return counts;
  const obj = raw as Record<string, unknown>;
  for (const tone of TONES) {
    if (!hasOwnKey(obj, tone)) continue;
    const value = obj[tone];
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      counts[tone] = Math.min(MAX_TONE_COUNT, Math.floor(value));
    }
  }
  return counts;
}

export function parseSavedGame(raw: string | null): GameState | null {
  try {
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (typeof parsed.sceneId !== 'string' || !hasOwnKey(SCENES, parsed.sceneId)) return null;
    const base = createInitialState();
    const state: GameState = {
      sceneId: parsed.sceneId as SceneId,
      trust: typeof parsed.trust === 'number' ? clamp(parsed.trust) : base.trust,
      bond: typeof parsed.bond === 'number' ? clamp(parsed.bond) : base.bond,
      evidence: Array.isArray(parsed.evidence)
        ? Array.from(
            new Set(
              parsed.evidence.filter(
                (id): id is EvidenceId => typeof id === 'string' && hasOwnKey(EVIDENCE, id),
              ),
            ),
          )
        : [],
      flags: Array.isArray(parsed.flags)
        ? Array.from(
            new Set(parsed.flags.filter((flag): flag is string => typeof flag === 'string')),
          )
        : [],
      tones: parseToneCounts(parsed.tones),
    };
    if (typeof parsed.endingId === 'string' && hasOwnKey(ENDINGS, parsed.endingId)) {
      state.endingId = parsed.endingId as EndingId;
    }
    if (
      typeof parsed.finalResolve === 'string' &&
      RESOLVE_KINDS.includes(parsed.finalResolve as ResolveKind)
    ) {
      state.finalResolve = parsed.finalResolve as ResolveKind;
    }
    if (Array.isArray(parsed.presentedEvidence)) {
      state.presentedEvidence = Array.from(
        new Set(
          parsed.presentedEvidence.filter(
            (id): id is EvidenceId => typeof id === 'string' && hasOwnKey(EVIDENCE, id),
          ),
        ),
      );
    }
    const parseSnapshot = (raw: unknown): Snapshot | undefined => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
      const cp = raw as Partial<Snapshot>;
      if (typeof cp.sceneId !== 'string' || !hasOwnKey(SCENES, cp.sceneId)) return undefined;
      return {
        sceneId: cp.sceneId as SceneId,
        trust: typeof cp.trust === 'number' ? clamp(cp.trust) : base.trust,
        bond: typeof cp.bond === 'number' ? clamp(cp.bond) : base.bond,
        evidence: Array.isArray(cp.evidence)
          ? Array.from(
              new Set(
                cp.evidence.filter(
                  (id): id is EvidenceId => typeof id === 'string' && hasOwnKey(EVIDENCE, id),
                ),
              ),
            )
          : [],
        flags: Array.isArray(cp.flags)
          ? Array.from(
              new Set(cp.flags.filter((flag): flag is string => typeof flag === 'string')),
            )
          : [],
        tones: parseToneCounts(cp.tones),
      };
    };
    const cp = parseSnapshot(parsed.checkpoint);
    if (cp) state.checkpoint = cp;
    const hearingCp = parseSnapshot(parsed.hearingCheckpoint);
    if (hearingCp) state.hearingCheckpoint = hearingCp;
    if (
      parsed.branchCheckpoints &&
      typeof parsed.branchCheckpoints === 'object' &&
      !Array.isArray(parsed.branchCheckpoints)
    ) {
      const rawBranches = parsed.branchCheckpoints as Record<string, unknown>;
      const branches: Partial<Record<BranchPointId, Snapshot>> = {};
      for (const id of BRANCH_POINT_IDS) {
        if (!hasOwnKey(rawBranches, id)) continue;
        const branchCp = parseSnapshot(rawBranches[id]);
        if (branchCp && branchCp.sceneId === id) branches[id] = branchCp;
      }
      if (Object.keys(branches).length > 0) state.branchCheckpoints = branches;
    }
    return state;
  } catch {
    return null;
  }
}

export function parseUnlockedEndings(raw: string | null): EndingId[] {
  try {
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (id): id is EndingId => typeof id === 'string' && hasOwnKey(ENDINGS, id),
    );
  } catch {
    return [];
  }
}

export function parseMedals(raw: string | null): MedalId[] {
  try {
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (id): id is MedalId => typeof id === 'string' && hasOwnKey(MEDALS, id),
    );
    return mergeMedals([], valid);
  } catch {
    return [];
  }
}

export const BACKUP_FORMAT = 'serat-sandi-backup';
export const BACKUP_VERSION = 1;

export type ProgressBackup = {
  state: GameState | null;
  unlocked: EndingId[];
  medals: MedalId[];
};

export function backupFileName(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `serat-sandi-cadangan-${year}-${month}-${day}.json`;
}

export function exportProgressBackup(
  state: GameState | null,
  unlocked: EndingId[],
  medals: MedalId[],
  now: Date = new Date(),
): string {
  return JSON.stringify(
    {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: now.toISOString(),
      save: state,
      unlocked,
      medals,
    },
    null,
    2,
  );
}

export function parseProgressBackup(raw: string): ProgressBackup | null {
  try {
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const value = parsed as Record<string, unknown>;
    if (value.format !== BACKUP_FORMAT || value.version !== BACKUP_VERSION) return null;
    if (value.unlocked !== undefined && !Array.isArray(value.unlocked)) return null;
    if (value.medals !== undefined && !Array.isArray(value.medals)) return null;
    let state: GameState | null = null;
    if (value.save != null) {
      state = parseSavedGame(JSON.stringify(value.save));
      if (!state) return null;
    }
    const unlocked = Array.from(
      new Set(parseUnlockedEndings(JSON.stringify(value.unlocked ?? []))),
    );
    const medals = parseMedals(JSON.stringify(value.medals ?? []));
    return { state, unlocked, medals };
  } catch {
    return null;
  }
}

function describeProgress(
  state: GameState | null,
  unlockedCount: number,
  medalCount: number,
): string {
  const parts: string[] = [];
  if (state) {
    const ending = state.endingId ? ENDINGS[state.endingId] : null;
    parts.push(
      ending
        ? `Akhir ${ending.roman}: ${ending.title}`
        : `sedang di adegan “${SCENES[state.sceneId].title}”`,
    );
  } else {
    parts.push('belum ada cerita berjalan');
  }
  parts.push(`${unlockedCount} akhir terbuka`);
  parts.push(`${medalCount} medali`);
  return parts.join(' · ');
}

function loadGame(): GameState | null {
  try {
    return parseSavedGame(window.localStorage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}

function loadUnlocked(): EndingId[] {
  try {
    return parseUnlockedEndings(window.localStorage.getItem(UNLOCK_KEY));
  } catch {
    return [];
  }
}

function loadMedals(): MedalId[] {
  try {
    return parseMedals(window.localStorage.getItem(MEDALS_KEY));
  } catch {
    return [];
  }
}

function BrandMark() {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">
        <span />
      </span>
      <span className="brand-copy">
        <span className="brand-name">Serat Sandi</span>
        <span className="brand-sub">Kas Nagari · 1912</span>
      </span>
    </div>
  );
}

function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <span />
      <i />
      <span />
    </div>
  );
}

function StatBar({
  label,
  value,
  icon,
  variant,
}: {
  label: string;
  value: number;
  icon: ReactNode;
  variant: 'trust' | 'bond';
}) {
  return (
    <div className="stat">
      <div className="stat-head">
        <span className="stat-label">
          {icon}
          {label}
        </span>
        <span className={`stat-value stat-value--${variant}`}>{value}</span>
      </div>
      <div className="stat-track">
        <span className={`stat-fill stat-fill--${variant}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

const DOC_LABEL: Record<EvidenceDocumentKind, string> = {
  surat_cap: 'Surat bercap lilin',
  tiket: 'Tiket gadai',
  karbon: 'Salinan karbon',
  buku_besar: 'Halaman buku besar',
  daftar: 'Daftar nama',
  laporan: 'Salinan arsip',
  peta: 'Sketsa peta',
};

function EvidenceSheet({
  ev,
  preview = false,
}: {
  ev: EvidenceDef;
  preview?: boolean;
}) {
  const lines = preview ? ev.excerpt.slice(0, 3) : ev.excerpt;
  return (
    <div
      className={`doc-sheet doc-sheet--${ev.document} ${preview ? 'doc-sheet--preview' : 'doc-sheet--full'}`}
      aria-hidden={preview ? 'true' : undefined}
    >
      <div className="doc-top">
        <span>{DOC_LABEL[ev.document]}</span>
      </div>
      <p className="doc-title">{ev.title}</p>
      <div className="doc-body">
        {lines.map((line, i) => (
          <p
            key={i}
            className={`doc-line ${i === 0 ? 'doc-line--lead' : ''} ${
              ev.document === 'buku_besar' || ev.document === 'daftar' ? 'doc-line--row' : ''
            }`}
          >
            {line}
          </p>
        ))}
      </div>
      {ev.document === 'peta' && (
        <div className="doc-map" aria-hidden="true">
          <span className="doc-map-route" />
          <span className="doc-map-block doc-map-block--a" />
          <span className="doc-map-block doc-map-block--b" />
          <span className="doc-map-pin">
            <MapPin size={16} />
          </span>
          <span className="doc-map-label">Beringharjo</span>
        </div>
      )}
      {ev.seal && (
        <span className="doc-wax" aria-hidden="true">
          <span>{ev.seal}</span>
        </span>
      )}
      {ev.mark && <span className="doc-mark" aria-hidden="true">{ev.mark}</span>}
    </div>
  );
}

function EvidenceViewer({ id }: { id: EvidenceId }) {
  const ev = EVIDENCE[id];
  return (
    <div className="evidence-viewer">
      <EvidenceSheet ev={ev} />
      <div className="evidence-viewer-note">
        <div className="evidence-viewer-meta">
          <span className="ev-cat">{ev.category}</span>
          <span>{DOC_LABEL[ev.document]}</span>
        </div>
        <p>{ev.detail}</p>
        <p className="evidence-viewer-foot">
          Salinan arsip ini adalah fiksi sejarah untuk keperluan cerita.
        </p>
      </div>
    </div>
  );
}

function CaseFile({
  state,
  onOpenEvidence,
}: {
  state: GameState;
  onOpenEvidence?: (id: EvidenceId) => void;
}) {
  const items = EVIDENCE_ORDER.filter((id) => state.evidence.includes(id));
  const pct = Math.round((items.length / EVIDENCE_ORDER.length) * 100);
  const journey = listJourneyEntries(state);
  const watak = getWatak(state);
  const toneTotal = getToneTotal(state.tones);
  return (
    <div className="case-file">
      <div className="panel-kicker">
        <span>
          <ScrollText size={14} /> Berkas Perkara
        </span>
        <span className="panel-number">No. 07 / 1912</span>
      </div>

      <div className="stats">
        <StatBar
          label="Kepercayaan Sinuhun"
          value={state.trust}
          icon={<ShieldCheck size={15} />}
          variant="trust"
        />
        <StatBar
          label="Ikatan dengan Ayu"
          value={state.bond}
          icon={<Heart size={15} />}
          variant="bond"
        />
      </div>

      <div className="watak" role="group" aria-label="Watak Wira">
        <div className="watak-head">
          <span className="watak-label">
            <Fingerprint size={14} /> Watak Wira
          </span>
          <strong className={`watak-value ${watak ? `watak-value--${watak}` : ''}`}>
            {watak ? TONE_LABEL[watak] : 'Belum terbentuk'}
          </strong>
        </div>
        {toneTotal > 0 && (
          <div className="watak-counts">
            {TONES.filter((tone) => state.tones[tone] > 0).map((tone) => (
              <span
                key={tone}
                className={`watak-count watak-count--${tone} ${tone === watak ? 'is-lead' : ''}`}
              >
                {TONE_LABEL[tone]} <strong>{state.tones[tone]}</strong>
              </span>
            ))}
          </div>
        )}
        <p className="watak-note">
          {watak
            ? WATAK_DESC[watak]
            : 'Setiap gaya pilihan membentuk watak Wira dan memengaruhi reaksi orang lain.'}
        </p>
      </div>

      {journey.length > 0 && (
        <section className="journey" aria-label="Catatan perjalanan">
          <div className="journey-head">
            <span>
              <Clock size={14} /> Catatan Perjalanan
            </span>
            <span className="journey-count">{journey.length} langkah</span>
          </div>
          <ol className="journey-list">
            {journey.map((entry) => (
              <li key={`${entry.chapter}-${entry.text}`}>
                <span className="journey-chapter">{entry.chapter}</span>
                <span className="journey-text">{entry.text}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="evidence-head">
        <span>Bukti Terkumpul</span>
        <span className="evidence-count">
          <strong>{items.length}</strong> / {EVIDENCE_ORDER.length}
        </span>
      </div>
      <div className="evidence-bar" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </div>

      {items.length === 0 ? (
        <div className="empty-evidence">
          <Eye size={19} />
          <p>
            Berkas masih kosong. Setiap pilihan bisa menambah petunjuk, atau membuatnya hilang.
          </p>
        </div>
      ) : (
        <>
          <p className="evidence-hint">Pilih salinan untuk membuka dokumen arsip lengkap.</p>
          <ol className="evidence-gallery">
            {items.map((id, index) => {
              const ev = EVIDENCE[id];
              return (
                <li key={id} className="evidence-card">
                  <button
                    type="button"
                    className="evidence-open"
                    aria-label={`Buka salinan arsip: ${ev.title}`}
                    onClick={() => onOpenEvidence?.(id)}
                  >
                    <span className="ev-topline">
                      <span className="ev-no">{String(index + 1).padStart(2, '0')}</span>
                      <span className="ev-cat">{ev.category}</span>
                      <span className="ev-open-hint">
                        Buka <ArrowRight size={12} />
                      </span>
                    </span>
                    <EvidenceSheet ev={ev} preview />
                    <span className="ev-title">{ev.title}</span>
                    <span className="ev-detail">{ev.detail}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <div className="case-foot">
        <Info size={14} />
        <p>
          Bukti, kepercayaan Sinuhun, dan ikatan dengan Ayu menentukan akhir ceritamu. Tidak semua
          akhir bisa dibuka dalam satu kali jalan.
        </p>
      </div>
    </div>
  );
}

function Modal({
  title,
  kicker,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  kicker: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const getFocusable = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      if (!dialog.contains(event.target as Node)) dialog.focus();
    };

    dialog.focus();
    dialog.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      dialog.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
      if (previous && document.contains(previous)) previous.focus();
    };
  }, []);

  return (
    <div className="modal-backdrop" onMouseDown={onClose} role="presentation">
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`modal ${wide ? 'modal-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <p className="modal-kicker">{kicker}</p>
            <h2>{title}</h2>
          </div>
          <button type="button" className="icon-btn icon-btn--dark" onClick={onClose} aria-label="Tutup">
            <X size={19} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function ReadingControls({
  settings,
  onChange,
}: {
  settings: ReadingSettings;
  onChange: (next: ReadingSettings) => void;
}) {
  const groups: {
    key: keyof ReadingSettings;
    label: string;
    options: readonly { value: number; label: string }[];
  }[] = [
    { key: 'fontSize', label: 'Ukuran huruf', options: READING_FONT_OPTIONS },
    { key: 'columnWidth', label: 'Lebar kolom', options: READING_WIDTH_OPTIONS },
    { key: 'lineHeight', label: 'Jarak baris', options: READING_LINE_OPTIONS },
  ];

  return (
    <div className="reading-controls">
      <p className="reading-intro">
        Atur kenyamanan membaca cerita panjang. Pengaturan ini tersimpan di peramban ini.
      </p>
      {groups.map((group) => (
        <fieldset key={group.key} className="reading-group">
          <legend>{group.label}</legend>
          <div className="reading-options">
            {group.options.map((option) => (
              <button
                key={option.value}
                type="button"
                className="reading-option"
                aria-pressed={settings[group.key] === option.value}
                onClick={() => onChange({ ...settings, [group.key]: option.value })}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="reading-sample" aria-live="polite">
        Kas nagari hilang f 125.000. Wira membuka berkas tua dan membaca baris demi baris.
      </div>
      <button
        type="button"
        className="btn btn-outline reading-reset"
        onClick={() => onChange({ ...DEFAULT_READING_SETTINGS })}
      >
        Kembalikan ke bawaan
      </button>
    </div>
  );
}

function BackupControls({
  hasProgress,
  summary,
  onExport,
  onImport,
}: {
  hasProgress: boolean;
  summary: string;
  onExport: () => void;
  onImport: (backup: ProgressBackup) => void;
}) {
  const [pending, setPending] = useState<ProgressBackup | null>(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setPending(null);
    setFileName(file.name);
    try {
      const backup = parseProgressBackup(await file.text());
      if (!backup) {
        setError('Berkas tidak dikenali. Pilih berkas cadangan yang dibuat dari permainan ini.');
        return;
      }
      setPending(backup);
    } catch {
      setError('Berkas tidak bisa dibaca. Coba pilih berkas lain.');
    }
  };

  return (
    <div className="backup">
      <p className="backup-lead">
        Cadangan berisi posisi cerita, akhir yang sudah terbuka, dan medali. Simpan berkasnya
        untuk dipindah ke perangkat lain atau untuk berjaga-jaga bila data peramban terhapus.
      </p>
      <section className="backup-block" aria-label="Cadangkan kemajuan">
        <h3>Cadangkan kemajuan</h3>
        <p className="backup-now">Kemajuan di peramban ini: {summary}</p>
        <div className="confirm-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onExport}
            disabled={!hasProgress}
          >
            <Download size={17} />
            Unduh Berkas Cadangan
          </button>
        </div>
        {!hasProgress && <p className="backup-note">Belum ada kemajuan untuk dicadangkan.</p>}
      </section>
      <section className="backup-block" aria-label="Pulihkan dari cadangan">
        <h3>Pulihkan dari cadangan</h3>
        <p className="backup-note">
          Posisi cerita di peramban ini akan diganti. Akhir terbuka dan medali digabung dengan
          yang sudah ada di sini. Data di peramban ini tidak berubah sebelum kau menekan tombol
          pulihkan.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".json,application/json"
          className="backup-file"
          aria-label="Pilih berkas cadangan"
          onChange={(event) => {
            void handleFile(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <div className="confirm-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={17} />
            Pilih Berkas Cadangan
          </button>
          {pending && (
            <button type="button" className="btn btn-primary" onClick={() => onImport(pending)}>
              Pulihkan Simpanan
            </button>
          )}
        </div>
        {fileName && <p className="backup-note">Berkas: {fileName}</p>}
        {error && (
          <p className="backup-error" role="alert">
            {error}
          </p>
        )}
        {pending && (
          <p className="backup-pending" role="status">
            Cadangan terbaca: {describeProgress(
              pending.state,
              pending.unlocked.length,
              pending.medals.length,
            )}.
          </p>
        )}
      </section>
    </div>
  );
}

function HistoryContent() {
  return (
    <div className="history">
      <p className="history-lead">
        <strong>Serat Sandi Kas Nagari</strong> adalah fiksi sejarah. Pencurian kas, brankas di
        Gedhong Kuning, dan tokoh Wira, Ayu, Wirakusuma, Suryalaga, Sindunegara, Van Loenen, Kemat,
        serta Rara Warni adalah rekaan. Latar waktu, tempat, jabatan, dan tokoh sejarah di
        belakangnya mengacu pada sumber-sumber di bawah.
      </p>

      <h3>Ngayogyakarta pada 1912</h3>
      <p>
        Sri Sultan Hamengku Buwono VII bertakhta dari 1877 sampai 1921. Ia dijuluki{' '}
        <em>Sultan Sugih</em> karena kas Kraton makmur dari sewa tanah dan pabrik-pabrik gula pada
        era ekonomi liberal. Beliau juga mendukung pendidikan dan kesenian, antara lain sekolah di
        Bangsal Srimanganti dan pertunjukan Wayang Wong. Kekuasaan politiknya tetap dibatasi
        kontrak dengan pemerintah kolonial.
      </p>
      <p>
        Kepatihan adalah kantor dan kediaman <em>Pepatih Dalem</em> bergelar Danureja, pejabat
        setingkat perdana menteri yang menjadi penghubung Kraton dengan pemerintah kolonial. Loji
        Kebon, kantor Residen Yogyakarta, kini menjadi Gedung Agung. Pada 1 Maret 1912, Kanjeng
        Pangeran Harya Adipati Danureja VII mulai menjabat sebagai patih.
      </p>
      <p>
        Garebeg Mulud adalah perayaan kelahiran Nabi Muhammad yang diadakan Kraton setiap bulan
        Rabiulawal, dengan Sekaten sebagai rangkaiannya. Uang dalam cerita memakai gulden (florin)
        Hindia Belanda. Angka f 125.000 adalah jumlah yang sangat besar untuk ukuran seorang carik.
      </p>
      <p>
        Tamansari dibangun pada masa Hamengku Buwono I (1758–1765) sebagai taman air dan tempat
        perlindungan. Sumur Gumuling di kompleks itu dulu dipakai sebagai masjid dan dicapai lewat
        lorong bawah tanah. Abdi dalem mengabdi tanpa gaji bulanan dan menerima sambatan pada
        hari-hari besar.
      </p>
      <p>
        Pasar Gedhe dibuka untuk berdagang sejak 1758 pada masa Hamengku Buwono I. Pada 1912
        bangunannya masih berupa los-los bertiang kayu beratap welit di ujung selatan Malioboro,
        dan pasar ini buka setiap hari, berbeda dari pasar lain yang mengikuti hari pasaran. Nama
        Pasar Beringharjo baru dipakai kemudian pada masa Hamengku Buwono VIII. Di kaki lereng
        Gunung Merak, Bantul, berdiri Makam Pajimatan Imogiri yang dibangun Sultan Agung sekitar
        1632–1640. Makam ini menjadi tempat peristirahatan raja-raja Mataram dan Sultan
        Ngayogyakarta.
      </p>
      <p>
        Dalam cerita, f 75.000 dari f 125.000 yang hilang sudah dibagikan kepada 127 keluarga di
        Imogiri, sedangkan f 50.000 masih tersimpan di gudang beras Beringharjo. Angka, nama
        keluarga, dan perampasan tanah 1879 adalah rekaan.
      </p>
      <p>
        Pada 1920 pemerintah Hindia Belanda mendesak reorganisasi agraria yang menempatkan
        pengelolaan tanah Kraton di bawah pengawasan Residen. Pada Januari 1921 Hamengku Buwono VII
        turun takhta dan menetap di Ambarrukmo, lalu putranya, GPH Puruboyo, dinobatkan sebagai
        Hamengku Buwono VIII pada 8 Februari 1921.
      </p>
      <p>
        Undang-undang Agraria 1870 membuka jalan bagi konsesi tebu bermodal besar, termasuk di
        sekitar Imogiri. Di Surakarta, Sarekat Dagang Islam berganti nama menjadi Sarekat Islam
        pada 1911 dan disahkan pemerintah pada 14 September 1912. Di Kauman, K.H. Ahmad Dahlan
        mengajar di langgar, lalu murid-muridnya mendirikan Muhammadiyah pada 18 November 1912.
        De Javasche Bank, bank sirkulasi Hindia Belanda yang berdiri pada 1828, mencetak dan
        menyimpan uang gulden pada masa itu.
      </p>
      <p>
        Tiga akhir terakhir memuat plot twist. Di Akhir XII, surat bercap merah ditulis Wirakusuma
        sendiri atas perintah rahasia Sinuhun. Di Akhir XIII, nama pertama di daftar 127 nama
        adalah nama ibu Wira, Nyai Martorejo. Di Akhir XIV, dana gelap masuk ke rekening pribadi
        Van Loenen di De Javasche Bank. Ketiganya adalah rekaan cerita.
      </p>

      <h3>Yang nyata dan yang rekaan</h3>
      <div className="history-columns">
        <div>
          <h4>Latar sejarah</h4>
          <ul>
            <li>Hamengku Buwono VII (1877–1921) dan sebutan Sultan Sugih.</li>
            <li>Pabrik gula, sewa tanah, dan jaringan kereta api NIS.</li>
            <li>Kepatihan, Loji Kebon, Gedhong Kuning, Tamansari, Srimanganti.</li>
            <li>Pasar Gedhe pada 1912 (kelak Pasar Beringharjo) dan Makam Pajimatan Imogiri.</li>
            <li>Kontrak politik dan peran Residen Yogyakarta.</li>
            <li>Garebeg Mulud dan Wayang Wong pada masa HB VII.</li>
            <li>Undang-undang Agraria 1870, konsesi tebu, De Javasche Bank, Sarekat Islam, dan Muhammadiyah di Kauman.</li>
          </ul>
        </div>
        <div>
          <h4>Rekaan cerita</h4>
          <ul>
            <li>Hilangnya f 125.000 dari Kas Cagar Pangan.</li>
            <li>Daftar 127 nama keluarga Imogiri, gudang f 50.000 di Beringharjo, dan perampasan tanah 1879.</li>
            <li>Nama Nyai Martorejo di baris pertama daftar, perintah rahasia Sinuhun kepada Wirakusuma, dan buku rekening pribadi Van Loenen.</li>
            <li>Raden Mas Wira, Raden Ayu Wulandari, R.T. Wirakusuma.</li>
            <li>KPH Suryalaga, K.R.T. Sindunegara, Hendrik van Loenen, Kemat, Rara Warni.</li>
            <li>Buku dana gelap Loji dan rencana pengawas keuangan.</li>
            <li>Seluruh dialog dan keputusan yang kau ambil.</li>
          </ul>
        </div>
      </div>

      <h3>Istilah</h3>
      <dl className="glossary">
        <div>
          <dt>Carik</dt>
          <dd>Juru tulis atau pegawai administrasi di lingkungan Kepatihan.</dd>
        </div>
        <div>
          <dt>Abdi dalem</dt>
          <dd>Pegawai Kraton yang mengabdi kepada Sultan dengan tugas dan pangkat tertentu.</dd>
        </div>
        <div>
          <dt>Pepatih Dalem</dt>
          <dd>Pejabat tertinggi setelah Sultan, bergelar Danureja, berkedudukan di Kepatihan.</dd>
        </div>
        <div>
          <dt>Loji Kebon</dt>
          <dd>Kantor Residen Yogyakarta dan perumahannya, sekarang Gedung Agung.</dd>
        </div>
        <div>
          <dt>Garebeg</dt>
          <dd>Upacara tahunan Kraton, termasuk Garebeg Mulud pada bulan Rabiulawal.</dd>
        </div>
        <div>
          <dt>Gulden</dt>
          <dd>Mata uang Hindia Belanda, juga disebut florin dan ditulis dengan lambang f.</dd>
        </div>
      </dl>

      <h3>Bacaan</h3>
      <ul className="sources">
        <li>
          <a
            href="https://www.kratonjogja.id/raja-raja/8-sri-sultan-hamengku-buwono-vii"
            target="_blank"
            rel="noreferrer"
          >
            Kraton Jogja — Sri Sultan Hamengku Buwono VII
          </a>
        </li>
        <li>
          <a
            href="http://kratonjogja.id/ragam/3-takhta-yogyakarta-dan-gelombang-zaman"
            target="_blank"
            rel="noreferrer"
          >
            Kraton Jogja — Takhta Yogyakarta dan Gelombang Zaman
          </a>
        </li>
        <li>
          <a
            href="https://www.kratonjogja.id/ragam/8-pepatih-dalem-kesultanan-yogyakarta"
            target="_blank"
            rel="noreferrer"
          >
            Kraton Jogja — Pepatih Dalem Kesultanan Yogyakarta
          </a>
        </li>
        <li>
          <a
            href="https://budaya.jogjaprov.go.id/artikel/detail/369-yogyakarta-masa-kolonial"
            target="_blank"
            rel="noreferrer"
          >
            Dinas Kebudayaan DIY — Yogyakarta Masa Kolonial
          </a>
        </li>
        <li>
          <a
            href="https://www.kratonjogja.id/kagungan-dalem/56-wayang-wong-drama-tari-kenegaraan-keraton-yogyakarta"
            target="_blank"
            rel="noreferrer"
          >
            Kraton Jogja — Wayang Wong pada Masa HB VII
          </a>
        </li>
        <li>
          <a
            href="https://www.kratonjogja.id/abdi-dalem/3-tugas-dan-fungsi-abdi-dalem"
            target="_blank"
            rel="noreferrer"
          >
            Kraton Jogja — Tugas dan Fungsi Abdi Dalem
          </a>
        </li>
        <li>
          <a
            href="https://www.kratonjogja.id/tata-rakiting/13-tamansari"
            target="_blank"
            rel="noreferrer"
          >
            Kraton Jogja — Tamansari
          </a>
        </li>
        <li>
          <a
            href="https://www.kratonjogja.id/raja-raja/9-sri-sultan-hamengku-buwono-viii"
            target="_blank"
            rel="noreferrer"
          >
            Kraton Jogja — Sri Sultan Hamengku Buwono VIII
          </a>
        </li>
        <li>
          <a
            href="https://jogjacagar.jogjaprov.go.id/detail/203/pasar-beringharjo"
            target="_blank"
            rel="noreferrer"
          >
            Jogjacagar — Pasar Beringharjo
          </a>
        </li>
        <li>
          <a
            href="https://budaya.jogjaprov.go.id/berita/detail/1306-makam-imogiri-oleh-sultan-agung-1632-m"
            target="_blank"
            rel="noreferrer"
          >
            Dinas Kebudayaan DIY — Makam Imogiri oleh Sultan Agung (1632 M)
          </a>
        </li>
      </ul>
    </div>
  );
}

function Landing({
  onStart,
  onHistory,
  onOpenBackup,
  unlockedCount,
}: {
  onStart: () => void;
  onHistory: () => void;
  onOpenBackup: () => void;
  unlockedCount: number;
}) {
  return (
    <div className="landing">
      <div className="landing-bg" aria-hidden="true" />
      <div className="landing-shade" aria-hidden="true" />

      <header className="landing-top">
        <BrandMark />
        <div className="landing-top-actions">
          <button type="button" className="ghost-btn" onClick={onOpenBackup}>
            <Download size={16} />
            Cadangan
          </button>
          <button type="button" className="ghost-btn" onClick={onHistory}>
            <BookOpen size={16} />
            Latar Sejarah
          </button>
        </div>
      </header>

      <main className="landing-main">
        <div className="landing-copy">
          <p className="eyebrow">
            <span aria-hidden="true" />
            Fiksi sejarah interaktif · Ngayogyakarta, 1912
          </p>
          <h1 className="landing-title">
            <span className="title-top">Serat Sandi</span>
            <span className="title-bottom">Kas Nagari</span>
          </h1>
          <p className="landing-lead">
            Seratus dua puluh lima ribu gulden lenyap dari brankas Kraton. Tiga malam sebelum
            Garebeg, seorang carik dipanggil raja untuk menemukannya—tanpa membangunkan Belanda.
          </p>
          <p className="landing-sub">
            Pilih jalanmu. Kumpulkan bukti. Tentukan siapa yang membayar, dan siapa yang kau
            lindungi.
          </p>

          <div className="landing-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={onStart}>
              Mulai Menyelidiki
              <ArrowRight size={18} />
            </button>
            <button type="button" className="btn btn-ghost btn-lg" onClick={onHistory}>
              <BookOpen size={17} />
              Baca Latar Sejarah
            </button>
          </div>

          <div className="landing-facts" aria-label="Ringkasan cerita">
            <span>
              <strong>4</strong> babak
            </span>
            <span>
              <strong>14</strong> jenis bukti
            </span>
            <span>
              <strong>{ENDING_ORDER.length}</strong> akhir
            </span>
            <span>
              <strong>±30</strong> menit
            </span>
          </div>
        </div>
      </main>

      <aside className="secret-file" aria-hidden="true">
        <div className="secret-file-inner">
          <p className="file-label">Berkas Rahasia · No. 07</p>
          <p className="file-title">Kas Cagar Pangan</p>
          <div className="file-rule" />
          <dl>
            <div>
              <dt>Jumlah hilang</dt>
              <dd>f 125.000</dd>
            </div>
            <div>
              <dt>Tersangka</dt>
              <dd>?</dd>
            </div>
            <div>
              <dt>Harus selesai</dt>
              <dd>Sebelum Garebeg</dd>
            </div>
          </dl>
          <div className="wax-seal">
            <span>VII</span>
          </div>
        </div>
      </aside>

      <footer className="landing-foot">
        <span>Kraton Ngayogyakarta Hadiningrat · Masa Sri Sultan Hamengku Buwono VII</span>
        <span>
          {unlockedCount > 0 ? `${unlockedCount} dari ${ENDING_ORDER.length} akhir telah terbuka` : 'Cerita fiksi sejarah'}
        </span>
      </footer>
    </div>
  );
}

function ChoiceList({
  scene,
  state,
  onChoose,
}: {
  scene: Scene;
  state: GameState;
  onChoose: (choice: Choice) => void;
}) {
  const choices = getVisibleChoices(scene, state);
  const listRef = useRef<HTMLDivElement>(null);

  const moveFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const buttons = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('.choice:not(:disabled)') ?? [],
    );
    if (buttons.length === 0) return;
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    let next = 0;
    if (event.key === 'ArrowDown') next = current < 0 ? 0 : (current + 1) % buttons.length;
    else if (event.key === 'ArrowUp') next = current <= 0 ? buttons.length - 1 : current - 1;
    else if (event.key === 'End') next = buttons.length - 1;
    event.preventDefault();
    buttons[next].focus();
  };

  if (choices.length === 0) return null;

  return (
    <section className="choices" aria-label="Pilihan" aria-describedby="choice-help">
      <span id="choice-help" className="sr-only">
        Gunakan tombol panah atas dan bawah untuk berpindah pilihan, lalu Enter untuk memilih.
      </span>
      <div className="choices-head">
        <span>Apa yang kau lakukan?</span>
        <i aria-hidden="true" />
      </div>
      <div className="choice-list" ref={listRef} onKeyDown={moveFocus}>
        {choices.map((choice, index) => {
          const locked = getChoiceLockReason(choice, state);
          const hint = locked ?? choice.hint;
          return (
            <button
              key={`${index}-${choice.text}`}
              type="button"
              className={`choice choice--${choice.tone} ${locked ? 'is-locked' : ''}`}
              disabled={Boolean(locked)}
              onClick={() => onChoose(choice)}
            >
              <span className="choice-tone">{TONE_LABEL[choice.tone]}</span>
              <span className="choice-copy">
                <span className="choice-text">{choice.text}</span>
                {hint && <span className={`choice-hint ${locked ? 'choice-hint--locked' : ''}`}>{hint}</span>}
              </span>
              <span className="choice-icon" aria-hidden="true">
                {locked ? <Lock size={16} /> : <ArrowRight size={17} />}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function GameScreen({
  state,
  onChoose,
  onNext,
  onOpenDossier,
  onReset,
  onRetryHearing,
  onHistory,
  onOpenReading,
  onOpenBackup,
  onOpenEvidence,
}: {
  state: GameState;
  onChoose: (choice: Choice) => void;
  onNext: () => void;
  onOpenDossier: () => void;
  onReset: () => void;
  onRetryHearing: () => void;
  onHistory: () => void;
  onOpenReading: () => void;
  onOpenBackup: () => void;
  onOpenEvidence: (id: EvidenceId) => void;
}) {
  const scene = SCENES[state.sceneId];
  const illustration = getSceneIllustration(scene);
  const chapter = CHAPTERS[scene.chapter - 1];
  const branches = (scene.branches ?? []).filter((b) => matchCondition(b.when, state));
  const paragraphs = [...scene.paragraphs, ...branches.flatMap((b) => b.paragraphs)];
  const hasChoices = getVisibleChoices(scene, state).length > 0;
  const storyRef = useRef<HTMLElement>(null);

  useEffect(() => {
    storyRef.current?.focus({ preventScroll: true });
  }, [scene.id]);

  return (
    <div className="game">
      <a className="skip-link" href="#story-content">
        Lewati ke cerita
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <BrandMark />
          <nav className="chapter-steps" aria-label="Babak cerita">
            {CHAPTERS.map((ch) => (
              <div
                key={ch.n}
                className={`step ${ch.n === chapter.n ? 'is-current' : ''} ${
                  ch.n < chapter.n ? 'is-done' : ''
                }`}
                aria-current={ch.n === chapter.n ? 'step' : undefined}
              >
                <span className="step-no">{ch.roman}</span>
                <span className="step-title">{ch.title}</span>
              </div>
            ))}
          </nav>
          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn icon-btn--light"
              aria-label="Cadangkan atau pulihkan simpanan"
              title="Cadangan simpan"
              onClick={onOpenBackup}
            >
              <Download size={17} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--light"
              aria-label="Pengaturan tampilan baca"
              title="Tampilan baca"
              onClick={onOpenReading}
            >
              <Type size={17} />
            </button>
            <button type="button" className="icon-text-btn topbar-history" onClick={onHistory}>
              <BookOpen size={16} />
              <span>Sejarah</span>
            </button>
            <button type="button" className="icon-text-btn only-compact" onClick={onOpenDossier}>
              <ScrollText size={16} />
              <span>Berkas</span>
              <span className="count-pill">{state.evidence.length}</span>
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--light"
              aria-label="Ulangi cerita dari awal"
              title="Ulangi cerita"
              onClick={onReset}
            >
              <RotateCcw size={17} />
            </button>
          </div>
        </div>
      </header>

      <div className="mobile-hud">
        <button type="button" className="hud-pill" onClick={onOpenDossier}>
          <ScrollText size={14} />
          Bukti <strong>{state.evidence.length}</strong>
        </button>
        <button type="button" className="hud-pill" onClick={onOpenDossier}>
          <ShieldCheck size={14} />
          Sinuhun <strong>{state.trust}</strong>
        </button>
        <button type="button" className="hud-pill" onClick={onOpenDossier}>
          <Heart size={14} />
          Ayu <strong>{state.bond}</strong>
        </button>
      </div>

      <div className="game-grid">
        <main className="story-col" id="story-content" tabIndex={-1}>
          <article
            ref={storyRef}
            tabIndex={-1}
            className="story-card"
            key={scene.id}
            aria-labelledby="scene-title"
          >
            <div className="story-topline">
              <span className="chapter-label">Bab {chapter.roman}</span>
              <span className="chapter-name">{chapter.title}</span>
            </div>
            <h1 id="scene-title" className="scene-title">
              {scene.title}
            </h1>
            <div className="scene-meta">
              <span>
                <MapPin size={14} />
                {scene.location}
              </span>
              <span>
                <Clock size={14} />
                {scene.date}
              </span>
            </div>
            <Divider />

            <figure className="scene-plate">
              <img
                src={illustration.src}
                alt={illustration.alt}
                width={illustration.width}
                height={illustration.height}
                decoding="async"
              />
              <figcaption>
                <span>{illustration.kind}</span>
                {illustration.label}
              </figcaption>
            </figure>

            <div className="prose">
              {paragraphs.map((p, index) => (
                <p
                  key={index}
                  className={index === 0 && !p.startsWith('“') ? 'dropcap' : undefined}
                >
                  {p}
                </p>
              ))}
            </div>

            {scene.isFinal && (
              <div className="case-strength" aria-label="Kekuatan berkas">
                <div className="case-strength-head">
                  <span>
                    <Landmark size={15} /> Kekuatan berkasmu
                  </span>
                  <strong>
                    {state.evidence.length} dari {EVIDENCE_ORDER.length} bukti
                  </strong>
                </div>
                <div className="case-strength-track">
                  <span
                    style={{
                      width: `${Math.min(100, (state.evidence.length / EVIDENCE_ORDER.length) * 100 * 1.15)}%`,
                    }}
                  />
                </div>
                <p>
                  Kebenaran penuh menuntut berkas yang kuat, buku dana gelap, daftar nama, dan uang
                  di gudang yang sudah diamankan.
                </p>
              </div>
            )}

            {hasChoices ? (
              <ChoiceList scene={scene} state={state} onChoose={onChoose} />
            ) : (
              scene.next && (
                <div className="continue-row">
                  <button type="button" className="btn btn-primary btn-lg" onClick={onNext}>
                    {scene.nextLabel ?? 'Lanjut'}
                    <ArrowRight size={18} />
                  </button>
                </div>
              )
            )}

            {scene.id === 'sidang_putusan' && state.hearingCheckpoint && (
              <div className="retry-hearing">
                <p>
                  Ingin mencoba bukti lain? Kembali ke awal dua putaran bantahan dengan berkas dan
                  statistik sebelum sidang.
                </p>
                <button type="button" className="btn btn-outline" onClick={onRetryHearing}>
                  <RotateCcw size={17} />
                  Ulangi Bantahan dari Awal
                </button>
              </div>
            )}
          </article>

          <p className="fiction-note">
            Serat Sandi Kas Nagari adalah fiksi sejarah. Tokoh dan kasusnya rekaan; latar kota,
            jabatan, dan masa pemerintahannya mengacu pada sumber sejarah.
          </p>
        </main>

        <aside className="sidebar" aria-label="Berkas perkara">
          <CaseFile state={state} onOpenEvidence={onOpenEvidence} />
        </aside>
      </div>
    </div>
  );
}

function EndingScreen({
  state,
  ending,
  unlocked,
  medals,
  onBack,
  onReset,
  onRetryHearing,
  onRestoreBranch,
  onHistory,
  onOpenReading,
  onOpenBackup,
}: {
  state: GameState;
  ending: EndingDef;
  unlocked: EndingId[];
  medals: MedalId[];
  onBack: () => void;
  onReset: () => void;
  onRetryHearing: () => void;
  onRestoreBranch: (id: BranchPointId) => void;
  onHistory: () => void;
  onOpenReading: () => void;
  onOpenBackup: () => void;
}) {
  const branchPoints = BRANCH_POINTS.filter(
    (point) => state.branchCheckpoints?.[point.id]?.sceneId === point.id,
  );
  const extra =
    ending.variants
      ?.filter((v) => matchCondition(v.when, state))
      .flatMap((v) => v.paragraphs) ?? [];
  const watak = getWatak(state);
  const watakEpilogue = getWatakEpilogue(state);
  const paragraphs = [
    ...ending.paragraphs,
    ...extra,
    ...(watakEpilogue ? [watakEpilogue.text] : []),
  ];
  const summary = buildEndingSummary(state);
  const shareData = buildEndingShareData(state, ending, medals, unlocked);
  const shareText = buildEndingShareText(shareData);
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const [shareStatus, setShareStatus] = useState('');

  const handleCopyShareText = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const area = document.createElement('textarea');
        area.value = shareText;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        if (!ok) throw new Error('copy failed');
      }
      setShareStatus('Ringkasan disalin ke papan klip.');
    } catch {
      setShareStatus('Tidak bisa menyalin otomatis. Pilih teks di kotak lalu salin sendiri.');
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: `Serat Sandi Kas Nagari — Akhir ${ending.roman}: ${ending.title}`,
        text: shareText,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareStatus('Aplikasi berbagi tidak tersedia. Salin teks atau unduh kartu.');
    }
  };

  const handleDownloadShareCard = async () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = SHARE_CARD_WIDTH;
      canvas.height = SHARE_CARD_HEIGHT;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas unavailable');
      drawEndingShareCard(ctx, shareData);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('card unavailable');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = shareCardFileName(shareData);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setShareStatus('Kartu akhir diunduh sebagai berkas gambar PNG.');
    } catch {
      setShareStatus('Kartu tidak bisa dibuat di peramban ini. Salin teksnya sebagai gantinya.');
    }
  };

  return (
    <div className="ending">
      <a className="skip-link" href="#ending-content">
        Lewati ke akhir cerita
      </a>
      <header className="ending-top">
        <BrandMark />
        <div className="ending-top-actions">
          <span className="ending-top-label">Arsip Akhir · Berkas 07 / 1912</span>
          <button
            type="button"
            className="icon-btn icon-btn--light"
            aria-label="Cadangkan atau pulihkan simpanan"
            title="Cadangan simpan"
            onClick={onOpenBackup}
          >
            <Download size={17} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--light"
            aria-label="Pengaturan tampilan baca"
            title="Tampilan baca"
            onClick={onOpenReading}
          >
            <Type size={17} />
          </button>
        </div>
      </header>

      <main className="ending-paper" id="ending-content" tabIndex={-1}>
        <div className="ending-seal" aria-hidden="true">
          <span>{ending.roman}</span>
        </div>
        <p className="ending-kicker">{ending.kicker}</p>
        <h1 className="ending-title">{ending.title}</h1>
        <p className="ending-summary">{ending.summary}</p>
        <Divider />

        <div className="prose ending-prose">
          {paragraphs.map((p, index) => (
            <p key={index} className={index === 0 && !p.startsWith('“') ? 'dropcap' : undefined}>
              {p}
            </p>
          ))}
        </div>

        <div className="verdict">
          <span className="verdict-label">Akibat</span>
          <p>{ending.verdict}</p>
        </div>

        <div className="ending-stats" aria-label="Statistik akhir">
          <div>
            <ShieldCheck size={16} />
            <span>Kepercayaan Sinuhun</span>
            <strong>{state.trust}</strong>
          </div>
          <div>
            <Heart size={16} />
            <span>Ikatan dengan Ayu</span>
            <strong>{state.bond}</strong>
          </div>
          <div>
            <ScrollText size={16} />
            <span>Bukti di berkas</span>
            <strong>
              {state.evidence.length}/{EVIDENCE_ORDER.length}
            </strong>
          </div>
          <div>
            <Fingerprint size={16} />
            <span>Watak Wira</span>
            <strong>{watak ? TONE_LABEL[watak] : '—'}</strong>
          </div>
        </div>

        <section className="share" aria-labelledby="share-title">
          <div className="debrief-head">
            <p className="debrief-kicker">Arsip yang bisa dibawa</p>
            <h2 id="share-title">Bagikan Ringkasan</h2>
          </div>
          <p className="share-lead">
            Salin ringkasan sebagai teks, bagikan lewat aplikasi di perangkatmu, atau unduh kartu
            akhir bergambar untuk disimpan dan dibagikan.
          </p>
          <pre className="share-text" aria-label="Teks ringkasan akhir">
            {shareText}
          </pre>
          <div className="share-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void handleCopyShareText()}
            >
              <Copy size={17} />
              Salin Ringkasan
            </button>
            {canNativeShare && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => void handleNativeShare()}
              >
                <Share2 size={17} />
                Bagikan
              </button>
            )}
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => void handleDownloadShareCard()}
            >
              <ImageDown size={17} />
              Unduh Kartu
            </button>
          </div>
          {shareStatus && (
            <p className="share-status" role="status">
              {shareStatus}
            </p>
          )}
        </section>

        <section className="debrief" aria-labelledby="debrief-title">
          <div className="debrief-head">
            <p className="debrief-kicker">Sebab-akibat</p>
            <h2 id="debrief-title">Berkas Putusan</h2>
          </div>

          <div className="debrief-grid">
            <div className="debrief-block">
              <h3>Bukti yang kau ajukan saat bantahan</h3>
              {summary.presentedEvidence === null ? (
                <p className="debrief-empty">
                  Save lama ini belum mencatat bukti yang kau ajukan saat bantahan.
                </p>
              ) : summary.presentedEvidence.length > 0 ? (
                <ul className="debrief-list">
                  {summary.presentedEvidence.map((id) => (
                    <li key={id}>{EVIDENCE[id].title}</li>
                  ))}
                </ul>
              ) : (
                <p className="debrief-empty">
                  Kau tidak mengajukan bukti saat bantahan. Kepercayaan Sinuhun turun, dan berkasmu
                  tidak berbicara.
                </p>
              )}
            </div>

            <div className="debrief-block">
              <h3>Syarat yang kurang</h3>
              {summary.unmetRequirements.length > 0 ? (
                <ul className="debrief-list debrief-list--warning">
                  {summary.unmetRequirements.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="debrief-empty">
                  Semua syarat untuk pilihan ini terpenuhi. Akhir ini lahir dari keputusanmu.
                </p>
              )}
            </div>

            <div className="debrief-block debrief-block--wide">
              <h3>Keputusan penting</h3>
              {summary.decisions.length > 0 ? (
                <ol className="debrief-decisions">
                  {summary.decisions.map((decision) => (
                    <li key={`${decision.topic}-${decision.text}`}>
                      <span>{decision.topic}</span>
                      {decision.text}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="debrief-empty">
                  Save lama ini belum mencatat keputusan pentingmu.
                </p>
              )}
            </div>

            <div className="debrief-block debrief-block--wide">
              <h3>Petunjuk bukti yang terlewat</h3>
              {summary.missedHints.length > 0 ? (
                <ul className="debrief-hints">
                  {summary.missedHints.map((hint) => (
                    <li key={hint.text}>
                      <p>{hint.text}</p>
                      <span>
                        Adegan: {hint.scene} · {hint.place}
                      </span>
                      <span>
                        Terlewat: {hint.evidence.map((id) => EVIDENCE[id].title).join(', ')}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="debrief-empty">
                  Semua bukti sudah ada di berkasmu. Tidak ada yang terlewat.
                </p>
              )}
            </div>
          </div>
        </section>

        {branchPoints.length > 0 && (
          <section className="branch-return" aria-labelledby="branch-return-title">
            <div className="debrief-head">
              <p className="debrief-kicker">Coba jalan lain</p>
              <h2 id="branch-return-title">Kembali ke Titik Cabang</h2>
            </div>
            <p className="branch-return-lead">
              Pilih keputusan penting yang sudah kau lewati. Berkas dan statistik kembali seperti
              saat itu, jadi kau bisa membuka akhir lain tanpa mengulang seluruh cerita.
            </p>
            <div className="branch-return-grid">
              {branchPoints.map((point) => (
                <button
                  key={point.id}
                  type="button"
                  className="branch-card"
                  onClick={() => onRestoreBranch(point.id)}
                >
                  <span className="branch-card-kicker">{point.title}</span>
                  <strong>{point.label}</strong>
                  <span className="branch-card-hint">{point.hint}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="ending-actions">
          {state.checkpoint && (
            <button type="button" className="btn btn-primary" onClick={onBack}>
              <RotateCcw size={17} />
              Kembali ke Persidangan
            </button>
          )}
          {state.hearingCheckpoint && (
            <button type="button" className="btn btn-outline" onClick={onRetryHearing}>
              <RotateCcw size={17} />
              Ulangi Bantahan
            </button>
          )}
          <button type="button" className="btn btn-outline" onClick={onReset}>
            <RotateCcw size={17} />
            Ulangi dari Awal
          </button>
          <button type="button" className="btn btn-outline" onClick={onHistory}>
            <BookOpen size={17} />
            Latar Sejarah
          </button>
        </div>
      </main>

      <section className="collection" aria-labelledby="collection-title">
        <div className="collection-head">
          <p className="eyebrow eyebrow--center">
            <Sparkles size={14} />
            Arsip Akhir
          </p>
          <h2 id="collection-title">
            {unlocked.length} dari {ENDING_ORDER.length} akhir telah kaubuka
          </h2>
        </div>
        <div className="seal-grid">
          {ENDING_ORDER.map((id) => {
            const def = ENDINGS[id];
            const open = unlocked.includes(id);
            const current = id === ending.id;
            const hint = open ? null : getEndingHint(id, unlocked.length);
            return (
              <div
                key={id}
                className={`seal-card ${open ? 'is-open' : 'is-locked'} ${
                  current ? 'is-current' : ''
                }`}
              >
                {open ? (
                  <>
                    <span className="seal-roman">{def.roman}</span>
                    <span className="seal-title">{def.title}</span>
                    <span className="seal-tag">{current ? 'Baru saja kau capai' : 'Sudah terbuka'}</span>
                  </>
                ) : (
                  <>
                    <Lock size={16} />
                    <span className="seal-title">Tersegel</span>
                    <span className="seal-tag">Akhir {def.roman}</span>
                    {hint && <p className="seal-hint">{hint}</p>}
                  </>
                )}
              </div>
            );
          })}
        </div>
        <div className="medals" aria-labelledby="medals-title">
          <div className="medals-head">
            <p className="medals-kicker">Pencapaian</p>
            <h3 id="medals-title">Medali Carik</h3>
            <span className="medals-count">
              {medals.length} dari {MEDAL_ORDER.length} medali
            </span>
          </div>
          <ul className="medal-grid">
            {MEDAL_ORDER.map((id) => {
              const def = MEDALS[id];
              const earned = medals.includes(id);
              return (
                <li key={id} className={`medal-card ${earned ? 'is-earned' : 'is-locked'}`}>
                  <span className="medal-seal" aria-hidden="true">
                    {earned ? <Award size={18} /> : <Lock size={14} />}
                  </span>
                  <span className="medal-copy">
                    <span className="medal-kind">
                      {def.kind === 'pilihan' ? 'Pilihan penting' : 'Akhir terbuka'}
                    </span>
                    <span className="medal-title">{earned ? def.title : 'Tersegel'}</span>
                    <span className="medal-desc">{earned ? def.description : def.hint}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="collection-note">
          Kembali ke titik cabang, persidangan, atau bantahan untuk mencoba jalan lain tanpa
          mengulang seluruh cerita, atau ulangi dari awal untuk menemukan bukti yang terlewat.
          {unlocked.length >= ENDING_HINT_THRESHOLD &&
            ' Teka-teki pada kartu tersegel adalah petunjuk arah, bukan syarat lengkap.'}
        </p>
      </section>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<GameState | null>(() => loadGame());
  const [unlocked, setUnlocked] = useState<EndingId[]>(() => loadUnlocked());
  const [medals, setMedals] = useState<MedalId[]>(() => loadMedals());
  const [reading, setReading] = useState<ReadingSettings>(() => {
    try {
      return parseReadingSettings(window.localStorage.getItem(READING_KEY));
    } catch {
      return { ...DEFAULT_READING_SETTINGS };
    }
  });
  const [modal, setModal] = useState<ModalKind>(null);
  const [evidenceSheet, setEvidenceSheet] = useState<EvidenceId | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const noticeId = useRef(0);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--reading-font-scale', String(reading.fontSize / 100));
    root.style.setProperty('--reading-column-width', `${reading.columnWidth}ch`);
    root.style.setProperty('--reading-line-height', String(reading.lineHeight));
    try {
      window.localStorage.setItem(READING_KEY, JSON.stringify(reading));
    } catch {
      /* Pengaturan tetap berlaku selama halaman terbuka. */
    }
  }, [reading]);

  useEffect(() => {
    try {
      if (state) window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      else window.localStorage.removeItem(SAVE_KEY);
    } catch {
      /* Penyimpanan lokal tidak tersedia; cerita tetap bisa dimainkan. */
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(UNLOCK_KEY, JSON.stringify(unlocked));
    } catch {
      /* Abaikan bila penyimpanan lokal tidak tersedia. */
    }
  }, [unlocked]);

  useEffect(() => {
    const earned = getEarnedMedals({ flags: state?.flags ?? [], unlocked });
    setMedals((prev) => {
      const merged = mergeMedals(prev, earned);
      return merged.length === prev.length ? prev : merged;
    });
  }, [state, unlocked]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MEDALS_KEY, JSON.stringify(medals));
    } catch {
      /* Abaikan bila penyimpanan lokal tidak tersedia. */
    }
  }, [medals]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state?.sceneId, state?.endingId]);

  useEffect(() => {
    setState((prev) => {
      if (!prev || prev.endingId) return prev;
      const remembered = rememberBranchPoint(prev);
      return remembered === prev ? prev : remembered;
    });
  }, [state?.sceneId]);

  useEffect(() => {
    if (!modal && !evidenceSheet) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModal(null);
        setEvidenceSheet(null);
      }
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [modal, evidenceSheet]);

  const pushNotices = (items: Omit<Notice, 'id'>[]) => {
    if (items.length === 0) return;
    const withId = items.map((item) => ({ ...item, id: ++noticeId.current }));
    setNotices((prev) => [...prev, ...withId].slice(-4));
    window.setTimeout(() => {
      setNotices((prev) => prev.filter((n) => !withId.some((w) => w.id === n.id)));
    }, 5200);
  };

  const handleStart = () => {
    setState(createInitialState());
    setModal(null);
    setEvidenceSheet(null);
  };

  const handleReset = () => {
    setState(null);
    setModal(null);
    setEvidenceSheet(null);
    setNotices([]);
    window.scrollTo(0, 0);
  };

  const openEvidence = (id: EvidenceId) => {
    setModal(null);
    setEvidenceSheet(id);
  };

  const handleChoice = (choice: Choice) => {
    if (!state) return;

    if (choice.resolve) {
      const snapshot = cleanSnapshot(state);
      const { endingId, extraFlags } = resolveEnding(state, choice.resolve);
      const nextState: GameState = {
        ...state,
        tones: recordTone(state.tones, choice.tone),
        flags: Array.from(new Set([...state.flags, ...extraFlags])),
        endingId,
        checkpoint: snapshot,
        finalResolve: choice.resolve,
      };
      setState(nextState);
      const nextUnlocked = unlocked.includes(endingId) ? unlocked : [...unlocked, endingId];
      const medalNotices = newMedalNotices(nextState.flags, nextUnlocked, medals);
      setNotices([]);
      pushNotices(medalNotices);
      setUnlocked(nextUnlocked);
      return;
    }

    if (!choice.next) return;
    const fx = choice.effects ?? {};
    const freshEvidence = (fx.addEvidence ?? []).filter((id) => !state.evidence.includes(id));
    const presentedEvidence = recordPresentedEvidence(state, choice);
    const tones = recordTone(state.tones, choice.tone);
    const nextState: GameState = {
      sceneId: choice.next,
      trust: clamp(state.trust + (fx.trust ?? 0)),
      bond: clamp(state.bond + (fx.bond ?? 0)),
      evidence: [...state.evidence, ...freshEvidence],
      flags: Array.from(new Set([...state.flags, ...(fx.flags ?? [])])),
      tones,
      ...(presentedEvidence ? { presentedEvidence } : {}),
    };

    const items: Omit<Notice, 'id'>[] = freshEvidence.map((id) => ({
      kind: 'evidence',
      text: `Bukti baru · ${EVIDENCE[id].title}`,
    }));
    if (fx.trust) {
      items.push({
        kind: fx.trust > 0 ? 'good' : 'bad',
        text: `Kepercayaan Sinuhun ${signed(fx.trust)}`,
      });
    }
    if (fx.bond) {
      items.push({
        kind: fx.bond > 0 ? 'good' : 'bad',
        text: `Ikatan dengan Ayu ${signed(fx.bond)}`,
      });
    }
    const watakBefore = getWatak(state);
    const watakAfter = getWatak({ tones });
    if (
      watakAfter &&
      watakAfter !== watakBefore &&
      getToneTotal(tones) >= WATAK_NOTICE_MIN_TOTAL &&
      toneLead(tones, watakAfter) >= WATAK_NOTICE_MIN_LEAD
    ) {
      items.push({ kind: 'good', text: `Watak Wira: ${TONE_LABEL[watakAfter]}` });
    }
    items.push(...newMedalNotices(nextState.flags, unlocked, medals));

    pushNotices(items);
    const withHearing = carryHearingStart(state, rememberHearingStart(nextState));
    setState(rememberBranchPoint(carryBranchPoints(state, withHearing)));
  };

  const handleNext = () => {
    if (!state) return;
    const scene = SCENES[state.sceneId];
    if (!scene.next) return;
    const withHearing = { ...state, sceneId: scene.next };
    setState(
      rememberBranchPoint(carryBranchPoints(state, rememberHearingStart(withHearing))),
    );
  };

  const handleBackToHearing = () => {
    if (!state?.checkpoint) return;
    const cp = state.checkpoint;
    const next: GameState = {
      ...cp,
      evidence: [...cp.evidence],
      flags: [...cp.flags],
      ...(state.presentedEvidence !== undefined
        ? { presentedEvidence: [...state.presentedEvidence] }
        : {}),
    };
    if (state.hearingCheckpoint) {
      next.hearingCheckpoint = {
        ...state.hearingCheckpoint,
        evidence: [...state.hearingCheckpoint.evidence],
        flags: [...state.hearingCheckpoint.flags],
      };
    }
    setState(carryBranchPoints(state, next));
    setNotices([]);
  };

  const handleRetryHearing = () => {
    if (!state) return;
    const restarted = restoreHearingStart(state);
    if (!restarted) return;
    setState(restarted);
    setNotices([]);
  };

  const handleRestoreBranch = (id: BranchPointId) => {
    if (!state) return;
    const restored = restoreBranchPoint(state, id);
    if (!restored) return;
    setState(restored);
    setNotices([]);
    window.scrollTo(0, 0);
  };

  const handleExportBackup = () => {
    const blob = new Blob([exportProgressBackup(state, unlocked, medals)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = backupFileName();
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    pushNotices([{ kind: 'good', text: 'Berkas cadangan diunduh.' }]);
  };

  const handleImportBackup = (backup: ProgressBackup) => {
    if (backup.state) setState(backup.state);
    setUnlocked((prev) => Array.from(new Set([...prev, ...backup.unlocked])));
    setMedals((prev) => mergeMedals(prev, backup.medals));
    setModal(null);
    setEvidenceSheet(null);
    setNotices([]);
    pushNotices([{ kind: 'good', text: 'Cadangan dipulihkan.' }]);
    window.scrollTo(0, 0);
  };

  const ending = state?.endingId ? ENDINGS[state.endingId] : null;
  const unlockedCount = unlocked.length;
  const hasProgress = Boolean(state) || unlocked.length > 0 || medals.length > 0;
  const progressSummary = describeProgress(state, unlocked.length, medals.length);

  return (
    <>
      {!state && (
        <Landing
          onStart={handleStart}
          onHistory={() => setModal('history')}
          onOpenBackup={() => setModal('backup')}
          unlockedCount={unlockedCount}
        />
      )}

      {state && !ending && (
        <GameScreen
          state={state}
          onChoose={handleChoice}
          onNext={handleNext}
          onOpenDossier={() => setModal('dossier')}
          onReset={() => setModal('reset')}
          onRetryHearing={handleRetryHearing}
          onHistory={() => setModal('history')}
          onOpenReading={() => setModal('reading')}
          onOpenBackup={() => setModal('backup')}
          onOpenEvidence={openEvidence}
        />
      )}

      {state && ending && (
        <EndingScreen
          state={state}
          ending={ending}
          unlocked={unlocked}
          medals={medals}
          onBack={handleBackToHearing}
          onReset={handleReset}
          onRetryHearing={handleRetryHearing}
          onRestoreBranch={handleRestoreBranch}
          onHistory={() => setModal('history')}
          onOpenReading={() => setModal('reading')}
          onOpenBackup={() => setModal('backup')}
        />
      )}

      <div className="notice-stack" aria-live="polite" aria-atomic="false">
        {notices.map((notice) => (
          <div key={notice.id} className={`notice notice--${notice.kind}`}>
            <span className="notice-dot" aria-hidden="true" />
            {notice.text}
          </div>
        ))}
      </div>

      {modal === 'history' && (
        <Modal title="Latar Sejarah & Catatan" kicker="Ngayogyakarta, 1912" wide onClose={() => setModal(null)}>
          <HistoryContent />
        </Modal>
      )}

      {modal === 'dossier' && state && (
        <Modal title="Berkas Perkara" kicker="No. 07 / 1912" onClose={() => setModal(null)}>
          <CaseFile state={state} onOpenEvidence={openEvidence} />
        </Modal>
      )}

      {evidenceSheet && (
        <Modal
          title={EVIDENCE[evidenceSheet].title}
          kicker={`Salinan Arsip · Bukti ${String(EVIDENCE_ORDER.indexOf(evidenceSheet) + 1).padStart(2, '0')}`}
          wide
          onClose={() => setEvidenceSheet(null)}
        >
          <EvidenceViewer id={evidenceSheet} />
        </Modal>
      )}

      {modal === 'reading' && (
        <Modal title="Tampilan Baca" kicker="Ukuran dan Jarak" onClose={() => setModal(null)}>
          <ReadingControls settings={reading} onChange={setReading} />
        </Modal>
      )}

      {modal === 'backup' && (
        <Modal title="Cadangan Simpanan" kicker="Ekspor dan Impor" onClose={() => setModal(null)}>
          <BackupControls
            hasProgress={hasProgress}
            summary={progressSummary}
            onExport={handleExportBackup}
            onImport={handleImportBackup}
          />
        </Modal>
      )}

      {modal === 'reset' && (
        <Modal title="Ulangi dari awal?" kicker="Mulai kembali" onClose={() => setModal(null)}>
          <div className="confirm">
            <p>
              Progres cerita, bukti, dan statistik saat ini akan dihapus. Akhir yang sudah pernah
              kaubuka dan medali yang sudah kau dapat tetap tersimpan di Arsip Akhir.
            </p>
            <div className="confirm-actions">
              <button type="button" className="btn btn-primary" onClick={handleReset}>
                Ya, ulangi dari awal
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>
                Batal
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
