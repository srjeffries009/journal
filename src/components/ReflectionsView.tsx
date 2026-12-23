import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  Lock,
  Search,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { JOURNAL_CHAPTERS } from '../data/journalData';
import type { JournalState, ToolKey } from '../types';
import { hashPasscode } from '../utils/crypto';
import {
  buildMarkdownExport,
  formatRelativeDay,
  formatShortDate,
  formatTime,
  getResponsePreview,
  hasResponseContent,
  hasWorkbookToolContent,
  triggerDownload,
} from '../utils/storage';

interface ReflectionsViewProps {
  state: JournalState;
  onOpenExercise: (chapterId: string, exerciseId: string) => void;
  onOpenTool: (toolKey: ToolKey) => void;
  onSetPasscodeHash: (hash: string | null) => void;
  onLockNow: () => void;
  onImportState: (next: JournalState) => void;
  onClearAll: () => void;
}

type ArchiveFilter = 'all' | 'entries' | 'tools' | 'intentions' | 'checkins';

export function ReflectionsView({
  state,
  onOpenExercise,
  onOpenTool,
  onSetPasscodeHash,
  onLockNow,
  onImportState,
  onClearAll,
}: ReflectionsViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ArchiveFilter>('all');

  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinMessage, setPinMessage] = useState('');
  const [showPinForm, setShowPinForm] = useState(false);

  const [importMessage, setImportMessage] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const archiveItems = useMemo(() => {
    const items: {
      id: string;
      kind: 'entries' | 'tools' | 'intentions' | 'checkins';
      kicker: string;
      title: string;
      excerpt: string;
      sortTime: number;
      dateLabel: string;
      action?: () => void;
    }[] = [];

    JOURNAL_CHAPTERS.forEach((chapter) => {
      chapter.exercises.forEach((ex) => {
        const resp = state.responses[ex.id];
        if (!hasResponseContent(resp)) return;
        const title = state.promptOverrides[ex.id]?.title || ex.title;
        items.push({
          id: `ex-${ex.id}`,
          kind: 'entries',
          kicker: `Chapter ${chapter.number} · ${chapter.elementLabel}`,
          title,
          excerpt: getResponsePreview(resp),
          sortTime: new Date(resp.updatedAt).getTime() || 0,
          dateLabel: `${formatShortDate(resp.updatedAt)} · ${formatTime(resp.updatedAt)}`,
          action: () => onOpenExercise(chapter.id, ex.id),
        });
      });
    });

    const tools = state.workbookTools;
    const toolEntries: {
      key: keyof typeof tools;
      toolId: ToolKey;
      title: string;
      excerpt: string;
      updatedAt: string;
    }[] = [
      {
        key: 'somaticCompass',
        toolId: 'somatic',
        title: 'Somatic Compass: Yes & No',
        excerpt:
          [tools.somaticCompass.yesKeyword, tools.somaticCompass.noKeyword, tools.somaticCompass.labNote]
            .filter(Boolean)
            .join(' · ') || 'Body signatures mapped',
        updatedAt: tools.somaticCompass.updatedAt,
      },
      {
        key: 'wheelOfLife',
        toolId: 'wheel',
        title: 'Wheel of Life',
        excerpt:
          tools.wheelOfLife.assessmentAction ||
          tools.wheelOfLife.assessmentMost ||
          '8 life categories rated',
        updatedAt: tools.wheelOfLife.updatedAt,
      },
      {
        key: 'selfCarePlan',
        toolId: 'selfcare',
        title: 'My Self-Care Plan',
        excerpt:
          tools.selfCarePlan.dailyGoal ||
          tools.selfCarePlan.practices.filter(Boolean).join(' · ') ||
          'Self-care practices saved',
        updatedAt: tools.selfCarePlan.updatedAt,
      },
      {
        key: 'manifestation',
        toolId: 'manifestation',
        title: 'Manifestation Planner',
        excerpt:
          tools.manifestation.intent ||
          tools.manifestation.affirmation ||
          'Manifestation intention saved',
        updatedAt: tools.manifestation.updatedAt,
      },
      {
        key: 'myGoals',
        toolId: 'goals',
        title: 'My Goals Tracker',
        excerpt: 'Goals updated across life categories',
        updatedAt: tools.myGoals.updatedAt,
      },
      {
        key: 'venn',
        toolId: 'venn',
        title: 'Mind · Body · Soul Venn Diagram',
        excerpt:
          tools.venn.center ||
          tools.venn.soul ||
          tools.venn.mind ||
          'Venn reflections saved',
        updatedAt: tools.venn.updatedAt,
      },
      {
        key: 'quadrant',
        toolId: 'venn',
        title: 'Energy & Joy Quadrant',
        excerpt:
          tools.quadrant.goodLike ||
          tools.quadrant.badLike ||
          'Quadrant notes saved',
        updatedAt: tools.quadrant.updatedAt,
      },
      {
        key: 'mandalaColors',
        toolId: 'mandala',
        title: 'Color Me Mandala',
        excerpt: `${Object.keys(tools.mandalaColors).length} petals colored`,
        updatedAt: '',
      },
    ];

    toolEntries.forEach((te) => {
      if (!hasWorkbookToolContent(tools, te.key)) return;
      items.push({
        id: `tool-${te.key}`,
        kind: 'tools',
        kicker: 'Workbook Tool',
        title: te.title,
        excerpt: te.excerpt,
        sortTime: te.updatedAt ? new Date(te.updatedAt).getTime() || 0 : 0,
        dateLabel: te.updatedAt
          ? `${formatShortDate(te.updatedAt)} · ${formatTime(te.updatedAt)}`
          : 'Saved locally',
        action: () => onOpenTool(te.toolId),
      });
    });

    Object.values(state.intentions).forEach((intent) => {
      if (!intent.text.trim()) return;
      items.push({
        id: `int-${intent.dateKey}`,
        kind: 'intentions',
        kicker: 'Daily Intention',
        title: formatRelativeDay(intent.dateKey),
        excerpt: intent.text.trim(),
        sortTime: new Date(intent.updatedAt).getTime() || 0,
        dateLabel: formatTime(intent.updatedAt),
      });
    });

    state.checkIns.forEach((ci) => {
      items.push({
        id: ci.id,
        kind: 'checkins',
        kicker: `Check-In · Energy ${ci.energy}/10`,
        title: ci.emotions.length > 0 ? ci.emotions.join(' · ') : 'Elemental Check-In',
        excerpt:
          [ci.bodyNeed, ci.gentleStep].filter(Boolean).join(' — ') ||
          `Earth ${ci.elementBalance.earth} · Water ${ci.elementBalance.water} · Fire ${ci.elementBalance.fire} · Air ${ci.elementBalance.air} · Ether ${ci.elementBalance.ether}`,
        sortTime: new Date(ci.createdAt).getTime() || 0,
        dateLabel: `${formatRelativeDay(ci.dateKey)} · ${formatTime(ci.createdAt)}`,
      });
    });

    return items.sort((a, b) => b.sortTime - a.sortTime);
  }, [state, onOpenExercise, onOpenTool]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return archiveItems.filter((item) => {
      if (filter !== 'all' && item.kind !== filter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.kicker.toLowerCase().includes(q)
      );
    });
  }, [archiveItems, filter, search]);

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinInput)) {
      setPinMessage('Please choose exactly 4 digits.');
      return;
    }
    if (pinInput !== pinConfirm) {
      setPinMessage('The two passcodes do not match.');
      return;
    }
    const hashed = await hashPasscode(pinInput);
    onSetPasscodeHash(hashed);
    setPinInput('');
    setPinConfirm('');
    setShowPinForm(false);
    setPinMessage('Local passcode enabled.');
  };

  const handleExportJson = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerDownload(
      `alchemy-of-you-backup-${dateStamp}.json`,
      JSON.stringify(state, null, 2),
      'application/json'
    );
  };

  const handleExportMarkdown = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerDownload(
      `alchemy-of-you-reflections-${dateStamp}.md`,
      buildMarkdownExport(state),
      'text/markdown'
    );
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as JournalState;
        if (parsed && typeof parsed === 'object' && parsed.responses) {
          onImportState(parsed);
          setImportMessage('Backup restored locally.');
        } else {
          setImportMessage('That file does not look like a journal backup.');
        }
      } catch {
        setImportMessage('Could not read that backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="tab-fade space-y-12 pb-8">
      <div className="border-b border-rule pb-6">
        <p className="text-[12.5px] text-ink-soft">
          Saved Archive & Local Privacy
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] font-medium text-ink">
          Your Private Reflections
        </h1>
        <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-ink-muted">
          Every written response, daily intention, and check-in stays exclusively inside this browser. No account, payment, or external server receives your words.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Searchable Archive */}
        <section className="space-y-6 lg:col-span-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Filter segmented buttons */}
            <div className="flex items-center gap-1 overflow-x-auto rounded-sm bg-mist p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'entries', label: 'Journal' },
                  { id: 'tools', label: 'Tools' },
                  { id: 'intentions', label: 'Intentions' },
                  { id: 'checkins', label: 'Check-Ins' },
                ] as { id: ArchiveFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[36px] shrink-0 cursor-pointer rounded-sm px-3.5 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                    filter === tab.id
                      ? 'bg-paper text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-soft"
                strokeWidth={1.6}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reflections..."
                className="min-h-[40px] w-full rounded-sm border border-rule bg-paper pr-3 pl-9 text-[13.5px] text-ink placeholder:text-ink-soft focus:border-root focus:outline-none"
              />
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-sm border border-rule bg-paper px-6 py-12 text-center">
              <p className="font-serif text-[22px] italic text-ink-muted">
                {archiveItems.length === 0
                  ? 'Your archive is quiet for now.'
                  : 'No reflections match that search.'}
              </p>
              <p className="mt-2 text-[14px] text-ink-soft">
                {archiveItems.length === 0
                  ? 'Write a daily intention, log a check-in, or open Chapter 01 to begin.'
                  : 'Try clearing your filter or searching another phrase.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-rule border-y border-rule">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="py-5"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-soft">
                        <span>{item.kicker}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{item.dateLabel}</span>
                      </div>
                      <h2 className="mt-1.5 font-serif text-[22px] leading-[1.2] font-medium text-ink">
                        {item.title}
                      </h2>
                      <p className="mt-1.5 line-clamp-3 text-[14.5px] leading-relaxed text-ink-muted">
                        {item.excerpt}
                      </p>
                    </div>
                    {item.action && (
                      <button
                        type="button"
                        onClick={item.action}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start pt-1 text-[13px] font-medium text-root hover:underline whitespace-nowrap"
                      >
                        <span>Reopen</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Right: Private Local Vault & Backup */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Passcode Lock */}
          <div className="rounded-sm border border-rule bg-paper p-6">
            <div className="flex items-center gap-2.5">
              {state.passcodeHash ? (
                <Lock className="h-4 w-4 text-root" strokeWidth={1.7} />
              ) : (
                <Unlock className="h-4 w-4 text-ink-soft" strokeWidth={1.7} />
              )}
              <h2 className="font-serif text-[23px] font-medium text-ink">
                Journal Privacy Lock
              </h2>
            </div>

            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
              {state.passcodeHash
                ? 'A four-digit local passcode protects this journal when you step away or reopen the tab.'
                : 'Add an optional four-digit passcode to shield your private pages on shared devices.'}
            </p>

            {pinMessage && (
              <p className="mt-3 text-[12.5px] text-root">{pinMessage}</p>
            )}

            {state.passcodeHash ? (
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onLockNow}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-sm bg-root px-4 py-2 text-[13px] font-medium text-white hover:bg-root-deep"
                >
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>Lock Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetPasscodeHash(null);
                    setPinMessage('Passcode removed.');
                  }}
                  className="min-h-[40px] cursor-pointer rounded-sm border border-rule px-4 py-2 text-[13px] font-medium text-ink-muted hover:text-ink"
                >
                  Remove Lock
                </button>
              </div>
            ) : showPinForm ? (
              <form onSubmit={handleSavePin} className="mt-4 space-y-3">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 4 digits"
                  className="min-h-[42px] w-full rounded-sm border border-rule bg-canvas px-3 text-[14px] tracking-[0.2em] text-ink focus:border-root focus:outline-none"
                />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinConfirm}
                  onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, ''))}
                  placeholder="Confirm 4 digits"
                  className="min-h-[42px] w-full rounded-sm border border-rule bg-canvas px-3 text-[14px] tracking-[0.2em] text-ink focus:border-root focus:outline-none"
                />
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="min-h-[40px] cursor-pointer rounded-sm bg-root px-4 py-2 text-[13px] font-medium text-white hover:bg-root-deep"
                  >
                    Save Passcode
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPinForm(false);
                      setPinInput('');
                      setPinConfirm('');
                      setPinMessage('');
                    }}
                    className="min-h-[40px] cursor-pointer px-2 text-[13px] text-ink-muted hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setShowPinForm(true);
                  setPinMessage('');
                }}
                className="mt-5 min-h-[40px] cursor-pointer rounded-sm border border-root/40 px-4 py-2 text-[13px] font-medium text-root transition-colors hover:bg-root/5"
              >
                Set 4-Digit Passcode
              </button>
            )}
          </div>

          {/* Export & Backup */}
          <div className="rounded-sm border border-rule bg-paper p-6">
            <h2 className="font-serif text-[23px] font-medium text-ink">
              Personal Backup
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
              Keep a personal copy of your reflections or restore from an earlier backup file.
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-sm border border-rule bg-canvas px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:border-root/40"
              >
                <span>Download Readable Manuscript</span>
                <Download className="h-4 w-4 text-ink-muted" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-sm border border-rule bg-canvas px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:border-root/40"
              >
                <span>Export JSON Backup</span>
                <Download className="h-4 w-4 text-ink-muted" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-sm border border-rule bg-canvas px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:border-root/40"
              >
                <span>Import Backup File</span>
                <Upload className="h-4 w-4 text-ink-muted" strokeWidth={1.6} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {importMessage && (
              <p className="mt-3 text-[12.5px] text-root">{importMessage}</p>
            )}
          </div>

          {/* Clear Local Data */}
          <div className="border-t border-rule pt-5">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-ink-soft transition-colors hover:text-[#7D362B]"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Clear all local journal data</span>
              </button>
            ) : (
              <div className="space-y-3 rounded-sm border border-rule bg-paper p-4">
                <p className="text-[13px] leading-relaxed text-ink-muted">
                  This permanently erases all reflections, intentions, and check-ins saved in this browser.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="cursor-pointer rounded-sm bg-[#7D362B] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#662B22]"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="cursor-pointer px-2 py-2 text-[12.5px] text-ink-muted hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
