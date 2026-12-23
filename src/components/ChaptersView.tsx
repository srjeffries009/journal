import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { CHAPTER_TOOL_MAP } from '../data/chapterToolMap';
import {
  JOURNAL_CHAPTERS,
  getAllExercisesFlat,
  getChapterById,
  getExerciseById,
} from '../data/journalData';
import type {
  CommitmentItem,
  DualPair,
  ExerciseResponse,
  JournalExercise,
  JournalState,
  LogEntryItem,
  OverviewOverride,
  PromptOverride,
  QuadrantValue,
  ToolKey,
  WorkbookToolsData,
} from '../types';
import { formatTime, hasResponseContent } from '../utils/storage';
import {
  ChapterQuickCheck,
  InteractiveChakraBodyMap,
} from './ChakraInteractiveLearn';
import { ChakraOverviewCard } from './ChakraOverviewCard';
import { InlineBreathPacer } from './InlineBreathPacer';
import { SanctuaryImage } from './SanctuaryImage';
import { ToolsView } from './ToolsView';

export type ChapterViewMode = 'guide' | 'journal' | 'tool' | 'contents';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

interface ChaptersViewProps {
  state: JournalState;
  activeChapterId: string;
  activeExerciseId: string;
  requestedMode?: { mode: ChapterViewMode; nonce: number } | null;
  onSelectExercise: (chapterId: string, exerciseId: string) => void;
  onSaveResponse: (exerciseId: string, response: ExerciseResponse) => void;
  onToggleComplete: (exerciseId: string) => void;
  onUpdatePromptOverride: (exerciseId: string, override: PromptOverride) => void;
  onSaveOverviewOverride: (chapterId: string, override: OverviewOverride) => void;
  onUpdateTools: (next: WorkbookToolsData) => void;
  onOpenTool: (toolKey: ToolKey) => void;
  onOpenReadings: () => void;
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ChaptersView({
  state,
  activeChapterId,
  activeExerciseId,
  requestedMode,
  onSelectExercise,
  onSaveResponse,
  onToggleComplete,
  onUpdatePromptOverride,
  onSaveOverviewOverride,
  onUpdateTools,
  onOpenTool,
  onOpenReadings,
}: ChaptersViewProps) {
  const chapter = getChapterById(activeChapterId);
  const exercise = getExerciseById(activeChapterId, activeExerciseId);
  const pairedTool = CHAPTER_TOOL_MAP[chapter.id] ?? CHAPTER_TOOL_MAP.root;
  const response = state.responses[exercise.id];
  const override = state.promptOverrides[exercise.id];
  const isCompleted = state.completedExercises.includes(exercise.id);

  const effectiveTitle = override?.title || exercise.title;
  const effectivePrompt = override?.prompt || exercise.prompt;
  const effectiveGuidance = override?.guidance || exercise.guidance;

  const [viewMode, setViewMode] = useState<ChapterViewMode>('guide');
  const [showExtras, setShowExtras] = useState(false);

  useEffect(() => {
    if (requestedMode) {
      setViewMode(requestedMode.mode);
    }
  }, [requestedMode]);
  const [editingPrompt, setEditingPrompt] = useState(false);
  const [titleDraft, setTitleDraft] = useState(effectiveTitle);
  const [promptDraft, setPromptDraft] = useState(effectivePrompt);
  const [guidanceDraft, setGuidanceDraft] = useState(effectiveGuidance);
  const [copiedAff, setCopiedAff] = useState(false);

  const [newListItem, setNewListItem] = useState('');
  const [newLogNote, setNewLogNote] = useState('');
  const practiceSheetRef = useRef<HTMLElement | null>(null);

  const focusPracticeSheet = () => {
    window.requestAnimationFrame(() => {
      const el = practiceSheetRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const headerOffset = window.innerWidth >= 768 ? 84 : 68;
      if (rect.top < headerOffset || rect.top > window.innerHeight * 0.45) {
        const targetY = window.scrollY + rect.top - headerOffset;
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
      }
    });
  };

  const handleSelectPractice = (chId: string, exId: string) => {
    onSelectExercise(chId, exId);
    setViewMode('journal');
    focusPracticeSheet();
  };

  const handleSelectChapterFromStrip = (chId: string) => {
    const target = getChapterById(chId);
    onSelectExercise(target.id, target.exercises[0].id);
    if (viewMode === 'contents') {
      setViewMode('guide');
    }
  };

  useEffect(() => {
    setEditingPrompt(false);
    setShowExtras(false);
    setTitleDraft(override?.title || exercise.title);
    setPromptDraft(override?.prompt || exercise.prompt);
    setGuidanceDraft(override?.guidance || exercise.guidance);
    setNewListItem('');
    setNewLogNote('');
    setCopiedAff(false);
  }, [exercise.id, exercise.title, exercise.prompt, exercise.guidance, override]);

  const flatList = useMemo(() => getAllExercisesFlat(), []);
  const currentFlatIndex = flatList.findIndex(
    (entry) => entry.exercise.id === exercise.id
  );
  const prevEntry = currentFlatIndex > 0 ? flatList[currentFlatIndex - 1] : null;
  const nextEntry =
    currentFlatIndex < flatList.length - 1 ? flatList[currentFlatIndex + 1] : null;

  const chapterIndex = JOURNAL_CHAPTERS.findIndex((c) => c.id === chapter.id);
  const nextChapter =
    chapterIndex >= 0 && chapterIndex < JOURNAL_CHAPTERS.length - 1
      ? JOURNAL_CHAPTERS[chapterIndex + 1]
      : null;
  const isLastExerciseInChapter =
    chapter.exercises[chapter.exercises.length - 1]?.id === exercise.id;

  const getChapterStartedCount = (chId: string) => {
    const ch = getChapterById(chId);
    return ch.exercises.filter(
      (ex) =>
        state.completedExercises.includes(ex.id) ||
        hasResponseContent(state.responses[ex.id])
    ).length;
  };

  const chapterCompletedCount = getChapterStartedCount(chapter.id);

  const commitResponse = (partial: Partial<ExerciseResponse>) => {
    const next: ExerciseResponse = {
      ...(response ?? {}),
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    onSaveResponse(exercise.id, next);
  };

  const handleSavePromptEdit = () => {
    onUpdatePromptOverride(exercise.id, {
      ...override,
      title: titleDraft.trim() || exercise.title,
      prompt: promptDraft.trim() || exercise.prompt,
      guidance: guidanceDraft.trim() || exercise.guidance,
      status: override?.status ?? (exercise.origin === 'suggested' ? 'draft' : 'core'),
    });
    setEditingPrompt(false);
  };

  const handleCopyAffirmation = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAff(true);
      setTimeout(() => setCopiedAff(false), 1800);
    } catch {
      setCopiedAff(false);
    }
  };

  const handleToggleCheckedItem = (itemLabel: string) => {
    const current = response?.checkedItems ?? [];
    const exists = current.includes(itemLabel);
    commitResponse({
      checkedItems: exists
        ? current.filter((i) => i !== itemLabel)
        : [...current, itemLabel],
    });
  };

  const handleAddListItem = () => {
    const val = newListItem.trim();
    if (!val) return;
    const current = response?.items ?? [];
    commitResponse({ items: [...current, val] });
    setNewListItem('');
  };

  const handleRemoveListItem = (idx: number) => {
    const current = response?.items ?? [];
    commitResponse({ items: current.filter((_, i) => i !== idx) });
  };

  const handleAddLogItem = () => {
    const val = newLogNote.trim();
    if (!val) return;
    const current: LogEntryItem[] = response?.logs ?? [];
    const entry: LogEntryItem = {
      id: makeId('log'),
      date: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      note: val,
    };
    commitResponse({ logs: [entry, ...current] });
    setNewLogNote('');
  };

  const handleRemoveLogItem = (id: string) => {
    const current = response?.logs ?? [];
    commitResponse({ logs: current.filter((l) => l.id !== id) });
  };

  const handleUpdatePair = (id: string, field: 'left' | 'right', value: string) => {
    const current: DualPair[] =
      response?.pairs && response.pairs.length > 0
        ? response.pairs
        : [
            { id: 'pair-1', left: '', right: '' },
            { id: 'pair-2', left: '', right: '' },
          ];
    commitResponse({
      pairs: current.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    });
  };

  const handleAddPair = () => {
    const current: DualPair[] =
      response?.pairs && response.pairs.length > 0
        ? response.pairs
        : [
            { id: 'pair-1', left: '', right: '' },
            { id: 'pair-2', left: '', right: '' },
          ];
    commitResponse({
      pairs: [...current, { id: makeId('pair'), left: '', right: '' }],
    });
  };

  const handleRemovePair = (id: string) => {
    const current = response?.pairs ?? [];
    if (current.length <= 1) return;
    commitResponse({ pairs: current.filter((p) => p.id !== id) });
  };

  const handleUpdateCommitment = (
    id: string,
    patch: Partial<CommitmentItem>
  ) => {
    const current: CommitmentItem[] =
      response?.commitments && response.commitments.length > 0
        ? response.commitments
        : [
            { id: 'com-1', text: '', done: false },
            { id: 'com-2', text: '', done: false },
            { id: 'com-3', text: '', done: false },
          ];
    commitResponse({
      commitments: current.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const handleUpdateQuadrant = (key: keyof QuadrantValue, value: string) => {
    const current: QuadrantValue = response?.quadrant ?? {
      q1: '',
      q2: '',
      q3: '',
      q4: '',
    };
    commitResponse({ quadrant: { ...current, [key]: value } });
  };

  const handleToggleTag = (tag: string) => {
    const current = response?.selectedTags ?? [];
    const exists = current.includes(tag);
    commitResponse({
      selectedTags: exists
        ? current.filter((t) => t !== tag)
        : [...current, tag],
    });
  };

  const wordCount = (response?.text ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const pairsToRender: DualPair[] =
    response?.pairs && response.pairs.length > 0
      ? response.pairs
      : [
          { id: 'pair-1', left: '', right: '' },
          { id: 'pair-2', left: '', right: '' },
        ];

  const commitmentsToRender: CommitmentItem[] =
    response?.commitments && response.commitments.length > 0
      ? response.commitments
      : [
          { id: 'com-1', text: '', done: false },
          { id: 'com-2', text: '', done: false },
          { id: 'com-3', text: '', done: false },
        ];

  const quadrantValue: QuadrantValue = response?.quadrant ?? {
    q1: '',
    q2: '',
    q3: '',
    q4: '',
  };

  const shortPillarLabel = (label: string) => {
    if (label.includes('Self-Discovery')) return 'Check-In';
    if (label.includes('Journal')) return 'Questions';
    if (label.includes('Food') || label.includes('Nourish')) return 'Food';
    if (label.includes('Movement') || label.includes('Breath')) return 'Movement';
    if (label.includes('Meditation') || label.includes('Ritual')) return 'Ritual';
    if (label.includes('Affirmation')) return 'Affirmation';
    return label.split(' ')[0];
  };

  return (
    <div className="tab-fade space-y-8 pb-10">
      {/* 1. Minimalist Chapter Strip with separated All 7 Chapters button */}
      <nav
        aria-label="Seven chapters"
        className="border-b border-rule"
      >
        <div className="-mx-1 flex items-center gap-5 overflow-x-auto px-1">
          <button
            type="button"
            onClick={() =>
              setViewMode(viewMode === 'contents' ? 'guide' : 'contents')
            }
            className={`relative shrink-0 cursor-pointer pb-3.5 pt-1 text-[13px] font-medium transition-colors whitespace-nowrap ${
              viewMode === 'contents'
                ? 'text-root'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            All 7 Chapters
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute right-0 -bottom-[1px] left-0 h-[1.5px] bg-root transition-opacity duration-150 ${
                viewMode === 'contents' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </button>

          <span className="mb-3 h-3.5 w-px shrink-0 bg-rule-strong" aria-hidden="true" />

          {JOURNAL_CHAPTERS.map((ch, idx) => {
            const active = ch.id === chapter.id && viewMode !== 'contents';
            const startedCount = getChapterStartedCount(ch.id);
            const allDone = startedCount === ch.exercises.length && startedCount > 0;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChapterFromStrip(ch.id)}
                className={`relative shrink-0 cursor-pointer pb-3.5 pt-1 text-[13px] transition-colors whitespace-nowrap ${
                  active
                    ? 'font-medium text-ink'
                    : 'text-ink-soft hover:text-ink-muted'
                }`}
              >
                <span className="mr-1.5 font-mono text-[11px] text-brass/90 tabular-nums">
                  {ROMAN_NUMERALS[idx] ?? ch.number}
                </span>
                <span>{ch.chakraName}</span>
                {allDone && (
                  <Check
                    className="ml-1.5 inline h-3 w-3 text-root"
                    strokeWidth={2}
                    aria-label="Chapter completed"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-0 -bottom-[1px] left-0 h-[1.5px] bg-root transition-opacity duration-150 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </nav>

      {/* 2. Quiet Chapter Masthead & Numbered 3-Step Flow */}
      <header className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-[12.5px] text-ink-soft">
            {viewMode === 'contents' ? (
              <span>Seven Chapters · Explore the body map or pick a chapter below</span>
            ) : (
              <>
                <span>Chapter {chapter.number}</span>
                <span className="mx-2 text-rule-strong" aria-hidden="true">·</span>
                <span>{chapter.sanskritName}</span>
                <span className="mx-2 text-rule-strong" aria-hidden="true">·</span>
                <span>{chapter.elementLabel}</span>
                <span className="mx-2 text-rule-strong" aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {chapterCompletedCount} of {chapter.exercises.length} started
                </span>
              </>
            )}
          </p>
          <h1 className="mt-1 font-serif text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.08] font-medium text-ink">
            {viewMode === 'contents' ? 'All Seven Chapters' : chapter.chakraName}
          </h1>
        </div>

        {/* Clear Numbered 3-Step Journey (hidden when browsing All 7) */}
        {viewMode !== 'contents' && (
          <div
            role="tablist"
            aria-label="Chapter steps"
            className="inline-flex flex-wrap items-center gap-1 self-start rounded-sm border border-rule bg-paper p-1 md:self-auto"
          >
            {(
              [
                { id: 'guide', step: '1', label: 'Learn' },
                { id: 'journal', step: '2', label: 'Journal' },
                { id: 'tool', step: '3', label: 'Tool' },
              ] as const
            ).map((mode, idx) => {
              const active = viewMode === mode.id;
              return (
                <div key={mode.id} className="inline-flex items-center">
                  <button
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setViewMode(mode.id)}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-root text-white'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/85' : 'text-brass'
                      }`}
                    >
                      {mode.step}.
                    </span>
                    <span>{mode.label}</span>
                  </button>
                  {idx < 2 && (
                    <ArrowRight
                      className="mx-0.5 h-3 w-3 shrink-0 text-rule-strong"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </header>

      {/* ============================================================
          VIEW MODE: TOOL (This chapter's dedicated interactive workbook tool)
          ============================================================ */}
      {viewMode === 'tool' && (
        <section className="tab-fade space-y-6">
          <div className="flex flex-col justify-between gap-3 border-b border-rule pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[12px] text-brass">
                Step 3 of 3 · {chapter.chakraName} Companion Tool
              </p>
              <h2 className="mt-1 font-serif text-[28px] leading-[1.12] font-medium text-ink">
                {pairedTool.label}
              </h2>
              <p className="mt-1.5 max-w-[60ch] text-[14px] leading-relaxed text-ink-muted">
                {pairedTool.reason}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewMode('journal')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start text-[13px] font-medium text-root transition-colors hover:text-root-deep sm:self-auto whitespace-nowrap"
            >
              <span>Back to {chapter.chakraName} Journal</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
          </div>

          <ToolsView
            tools={state.workbookTools}
            activeTool={pairedTool.toolKey}
            onSelectTool={onOpenTool}
            onUpdateTools={onUpdateTools}
            embedded
          />

          {/* Clear Step Progression */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
            <button
              type="button"
              onClick={() => {
                setViewMode('journal');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm border border-rule px-5 py-2.5 text-[13px] font-medium text-ink-muted transition-colors hover:border-root/45 hover:text-ink whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              <span>Back to 2. Journal</span>
            </button>

            {nextChapter ? (
              <button
                type="button"
                onClick={() => {
                  onSelectExercise(nextChapter.id, nextChapter.exercises[0].id);
                  setViewMode('guide');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm bg-root px-6 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap"
              >
                <span>Next Chapter: {nextChapter.chakraName}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setViewMode('contents');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm bg-root px-6 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap"
              >
                <span>Return to All 7 Chapters</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
              </button>
            )}
          </div>
        </section>
      )}

      {/* ============================================================
          VIEW MODE 1: ALL 7 (Luxury Book Table of Contents)
          ============================================================ */}
      {viewMode === 'contents' && (
        <section className="tab-fade mx-auto max-w-[920px] space-y-10 pt-2">
          <p className="max-w-[60ch] text-[14.5px] leading-relaxed text-ink-muted">
            Tap any glowing center along the body map to preview its element and affirmation, draw one at random for today, or browse the seven chapters below.
          </p>

          <InteractiveChakraBodyMap
            activeChapterId={chapter.id}
            getStartedCount={getChapterStartedCount}
            onOpenGuide={(chId) => {
              const target = getChapterById(chId);
              onSelectExercise(target.id, target.exercises[0].id);
              setViewMode('guide');
            }}
            onOpenJournal={(chId) => {
              const target = getChapterById(chId);
              onSelectExercise(target.id, target.exercises[0].id);
              setViewMode('journal');
            }}
          />

          <div className="divide-y divide-rule border-b border-rule">
            {JOURNAL_CHAPTERS.map((ch, idx) => {
              const started = getChapterStartedCount(ch.id);
              const isCurrent = ch.id === chapter.id;
              return (
                <div
                  key={ch.id}
                  className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectExercise(ch.id, ch.exercises[0].id);
                      setViewMode('guide');
                    }}
                    className="flex min-w-0 cursor-pointer items-baseline gap-5 text-left group"
                  >
                    <span className="w-7 shrink-0 font-mono text-[12px] text-brass tabular-nums">
                      {ROMAN_NUMERALS[idx] ?? ch.number}
                    </span>
                    <div className="min-w-0">
                      <p className="font-serif text-[25px] leading-[1.15] font-medium text-ink transition-colors group-hover:text-root">
                        {ch.chakraName}
                        {isCurrent && (
                          <span className="ml-3 font-sans text-[11.5px] font-normal text-root align-middle">
                            Current
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-[13px] text-ink-soft">
                        {ch.elementLabel} · {ch.sanskritName} · Tool:{' '}
                        <span className="text-ink-muted">
                          {CHAPTER_TOOL_MAP[ch.id]?.shortLabel ?? 'Worksheet'}
                        </span>
                      </p>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-4 pl-12 sm:pl-0">
                    <span className="font-mono text-[12px] text-ink-soft tabular-nums whitespace-nowrap">
                      {started} / {ch.exercises.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectExercise(ch.id, ch.exercises[0].id);
                        setViewMode('guide');
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-root transition-colors hover:text-root-deep whitespace-nowrap"
                    >
                      <span>Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectExercise(ch.id, ch.exercises[0].id);
                        setViewMode('journal');
                      }}
                      className="cursor-pointer text-[13px] text-ink-muted transition-colors hover:text-ink whitespace-nowrap"
                    >
                      Journal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectExercise(ch.id, ch.exercises[0].id);
                        setViewMode('tool');
                      }}
                      className="cursor-pointer text-[13px] text-ink-muted transition-colors hover:text-ink whitespace-nowrap"
                    >
                      Tool
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ============================================================
          VIEW MODE 2: GUIDE (Quiet Chapter Story + Hairline 6-Part Overview + Practice Index)
          ============================================================ */}
      {viewMode === 'guide' && (
        <div className="tab-fade space-y-12">
          {/* Calm 2-Column Chapter Opening */}
          <section className="grid grid-cols-1 items-stretch gap-8 border-b border-rule pb-12 lg:grid-cols-12 lg:gap-12">
            <div className="overflow-hidden rounded-sm bg-mist lg:col-span-5">
              <div className="aspect-[4/3] w-full overflow-hidden lg:h-full">
                <SanctuaryImage
                  src={chapter.image}
                  alt={chapter.imageAlt}
                  className="h-full w-full object-cover"
                  fallbackTitle={chapter.chakraName}
                />
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-[12px] text-ink-soft">
                {chapter.title}
              </p>
              <p className="mt-3 max-w-[60ch] text-[15.5px] leading-[1.7] text-ink-muted">
                {chapter.overview}
              </p>
              <p className="mt-4 text-[13.5px] text-ink-soft">
                In balance:{' '}
                <span className="text-ink">{chapter.balancedCue}</span>
              </p>
              <blockquote className="mt-6 border-t border-rule pt-5 font-serif text-[21px] leading-[1.4] italic text-ink">
                &ldquo;{chapter.openingQuote}&rdquo;
              </blockquote>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('journal');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm bg-root px-6 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap"
                >
                  <span>Next: 2. Journal</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('tool');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm border border-rule px-5 py-2.5 text-[13.5px] font-medium text-ink-muted transition-colors hover:border-root/50 hover:text-ink whitespace-nowrap"
                >
                  <span>Skip to 3. {pairedTool.shortLabel}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 6-Part Chakra Overview (Refined Hairline Grid) */}
          <ChakraOverviewCard
            chapter={chapter}
            override={state.overviewOverrides[chapter.id]}
            onSaveOverride={onSaveOverviewOverride}
            onOpenTool={onOpenTool}
          />

          {/* Interactive 3-Question Quick Check */}
          <ChapterQuickCheck
            chapter={chapter}
            onStartJournal={() => setViewMode('journal')}
          />

          {/* Quiet Numbered Practice List for this Chapter */}
          <section className="mx-auto max-w-[880px] pt-2">
            <div className="flex items-baseline justify-between gap-4 pb-4">
              <h2 className="font-serif text-[26px] font-medium text-ink">
                Practices in {chapter.chakraName}
              </h2>
              <span className="font-mono text-[12px] text-ink-soft tabular-nums">
                {chapterCompletedCount} / {chapter.exercises.length} started
              </span>
            </div>

            <div className="divide-y divide-rule border-y border-rule">
              {chapter.exercises.map((ex: JournalExercise) => {
                const exDone = state.completedExercises.includes(ex.id);
                const exWritten = hasResponseContent(state.responses[ex.id]);
                const exTitle = state.promptOverrides[ex.id]?.title || ex.title;
                const isSelected = ex.id === exercise.id;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => handleSelectPractice(chapter.id, ex.id)}
                    className="group flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors"
                  >
                    <div className="flex min-w-0 items-baseline gap-4">
                      <span className="font-mono text-[12px] text-brass tabular-nums shrink-0">
                        {ex.number}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`truncate text-[16px] font-medium transition-colors group-hover:text-root ${
                            isSelected ? 'text-root' : 'text-ink'
                          }`}
                        >
                          {exTitle}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-ink-soft">
                          {ex.pillarLabel} · {ex.durationLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      {exDone ? (
                        <span className="inline-flex items-center gap-1 text-[12px] text-root">
                          <Check className="h-3.5 w-3.5" strokeWidth={2} />
                          Done
                        </span>
                      ) : exWritten ? (
                        <span className="text-[12px] text-ink-soft">Started</span>
                      ) : (
                        <ArrowRight
                          className="h-4 w-4 text-ink-soft transition-transform group-hover:translate-x-0.5 group-hover:text-root"
                          strokeWidth={1.6}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ============================================================
          VIEW MODE 3: JOURNAL (Calm Single-Column Writing Sanctuary)
          ============================================================ */}
      {viewMode === 'journal' && (
        <div className="tab-fade mx-auto max-w-[780px] space-y-6">
          {/* Quiet Single-Line Practice Strip */}
          <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1">
            {chapter.exercises.map((ex: JournalExercise) => {
              const isSelected = ex.id === exercise.id;
              const exDone = state.completedExercises.includes(ex.id);
              const exWritten = hasResponseContent(state.responses[ex.id]);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleSelectPractice(chapter.id, ex.id)}
                  className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-[12.5px] transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'border-root/60 bg-mist font-medium text-root'
                      : 'border-transparent bg-transparent text-ink-soft hover:bg-paper hover:text-ink'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-80 tabular-nums">
                    {ex.number}
                  </span>
                  <span>{shortPillarLabel(ex.pillarLabel)}</span>
                  {exDone ? (
                    <Check className="h-3 w-3 text-root" strokeWidth={2.2} />
                  ) : exWritten ? (
                    <span className="text-[10px] text-brass" aria-hidden="true">·</span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Focused Single Writing Sheet */}
          <section
            ref={practiceSheetRef}
            className="scroll-mt-[68px] rounded-sm border border-rule bg-paper p-6 sm:p-10 md:p-12 md:scroll-mt-[88px]"
          >
            {/* Quiet Metadata Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-5">
              <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-soft">
                <span className="font-mono tabular-nums">{exercise.number}</span>
                <span aria-hidden="true">·</span>
                <span className="text-ink-muted">{exercise.pillarLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{exercise.durationLabel}</span>
                {exercise.origin === 'suggested' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-brass">
                      {override?.status === 'approved'
                        ? 'Approved'
                        : 'Suggested'}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setViewMode('guide')}
                  className="cursor-pointer text-[12.5px] text-ink-soft transition-colors hover:text-root whitespace-nowrap"
                >
                  View Guide
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPrompt((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] text-ink-soft transition-colors hover:text-ink whitespace-nowrap"
                >
                  <Edit3 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{editingPrompt ? 'Close' : 'Edit'}</span>
                </button>
              </div>
            </div>

            {/* Inline Author Prompt Editor */}
            {editingPrompt ? (
              <div className="mt-7 space-y-4 rounded-sm border border-rule bg-canvas p-5">
                <p className="text-[12.5px] text-ink-muted">
                  Customize this practice wording to match your original workbook pages.
                </p>
                <div>
                  <label className="mb-1 block text-[12px] text-ink-soft">
                    Title
                  </label>
                  <input
                    type="text"
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    maxLength={120}
                    className="w-full rounded-sm border border-rule bg-paper px-3 py-2 text-[14px] text-ink focus:border-root focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-ink-soft">
                    Prompt
                  </label>
                  <textarea
                    rows={3}
                    value={promptDraft}
                    onChange={(e) => setPromptDraft(e.target.value)}
                    maxLength={500}
                    className="w-full rounded-sm border border-rule bg-paper px-3 py-2 text-[14px] text-ink focus:border-root focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-ink-soft">
                    Guidance Note
                  </label>
                  <input
                    type="text"
                    value={guidanceDraft}
                    onChange={(e) => setGuidanceDraft(e.target.value)}
                    maxLength={300}
                    className="w-full rounded-sm border border-rule bg-paper px-3 py-2 text-[14px] text-ink focus:border-root focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleSavePromptEdit}
                    className="cursor-pointer rounded-sm bg-root px-4 py-2 text-[13px] font-medium text-white hover:bg-root-deep"
                  >
                    Save Prompt
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPrompt(false)}
                    className="cursor-pointer px-2 py-2 text-[13px] text-ink-muted hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-8">
                <h2 className="font-serif text-[clamp(1.85rem,3.2vw,2.4rem)] leading-[1.16] font-medium text-ink">
                  {effectiveTitle}
                </h2>
                <p className="mt-3.5 max-w-[60ch] font-serif text-[21px] leading-[1.48] text-ink-muted">
                  {effectivePrompt}
                </p>
                {effectiveGuidance && (
                  <p className="mt-3 max-w-[60ch] text-[13.5px] leading-relaxed text-ink-soft">
                    {effectiveGuidance}
                  </p>
                )}
              </div>
            )}

            {/* Dynamic Exercise Body */}
            <div className="mt-9 space-y-8">
              {/* Optional clickable resonance tags */}
              {exercise.suggestedTags && exercise.suggestedTags.length > 0 && (
                <div>
                  <p className="mb-3 text-[12px] text-ink-soft">
                    Tap what feels true right now
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {exercise.suggestedTags.map((tag) => {
                      const selected = (response?.selectedTags ?? []).includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleToggleTag(tag)}
                          className={`min-h-[38px] cursor-pointer rounded-sm border px-3.5 py-1.5 text-[13px] transition-colors ${
                            selected
                              ? 'border-root bg-root text-white'
                              : 'border-rule bg-canvas/70 text-ink-muted hover:border-root/50 hover:text-ink'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Collapsible Workbook Exercises (keeps the writing sheet calm) */}
              {exercise.extraExercises && exercise.extraExercises.length > 0 && (
                <div className="border-y border-rule">
                  <button
                    type="button"
                    onClick={() => setShowExtras((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 py-3.5 text-left text-[13px] text-ink-muted transition-colors hover:text-ink"
                  >
                    <span>
                      Bonus workbook exercises ({exercise.extraExercises.length})
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-ink-soft transition-transform duration-150 ${
                        showExtras ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.6}
                    />
                  </button>
                  {showExtras && (
                    <div className="divide-y divide-rule/70 border-t border-rule/70 pb-3">
                      {exercise.extraExercises.map((exItem) => (
                        <div key={exItem.title} className="py-3.5">
                          <p className="text-[14px] font-medium text-ink">
                            {exItem.title}
                          </p>
                          <p className="mt-1 text-[13.5px] leading-relaxed text-ink-muted">
                            {exItem.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* MULTI-PROMPTS (Elemental Check-In & All 6 Real Journal Questions) */}
              {exercise.kind === 'multi_prompts' && exercise.promptItems && (
                <div className="space-y-8">
                  {exercise.affirmation && (
                    <div className="border-y border-rule py-6">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-[12px] text-ink-soft">
                          {chapter.chakraName} Affirmation
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyAffirmation(exercise.affirmation!)}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-ink-muted hover:text-root"
                        >
                          {copiedAff ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-root" strokeWidth={1.8} />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <blockquote className="mt-2.5 font-serif text-[24px] leading-[1.35] italic text-ink">
                        &ldquo;{exercise.affirmation}&rdquo;
                      </blockquote>
                    </div>
                  )}

                  <div className="space-y-8">
                    {exercise.promptItems.map((pi, idx) => {
                      const val = response?.promptAnswers?.[pi.id] ?? '';
                      return (
                        <div key={pi.id}>
                          <div className="flex items-baseline justify-between gap-3">
                            <label
                              htmlFor={`mp-${pi.id}`}
                              className="flex items-baseline gap-2.5 text-[15.5px] font-medium leading-snug text-ink"
                            >
                              <span className="font-mono text-[11.5px] text-brass tabular-nums">
                                0{idx + 1}
                              </span>
                              <span>{pi.question}</span>
                            </label>
                            {pi.origin === 'suggested' && (
                              <span className="shrink-0 text-[11.5px] text-brass whitespace-nowrap">
                                Suggested
                              </span>
                            )}
                          </div>
                          {pi.note && (
                            <p className="mt-1.5 pl-6 text-[12px] text-ink-soft">
                              {pi.note}
                            </p>
                          )}
                          <textarea
                            id={`mp-${pi.id}`}
                            rows={3}
                            value={val}
                            onChange={(e) =>
                              commitResponse({
                                promptAnswers: {
                                  ...(response?.promptAnswers ?? {}),
                                  [pi.id]: e.target.value,
                                },
                              })
                            }
                            placeholder={
                              pi.placeholder ||
                              'Write freely—one honest sentence is enough...'
                            }
                            className="mt-3 w-full resize-y rounded-sm border border-rule bg-canvas/55 p-4 font-serif text-[18.5px] leading-[1.7] text-ink placeholder:font-serif placeholder:italic placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[12px] text-ink-soft">
                    {response?.updatedAt
                      ? `Saved locally at ${formatTime(response.updatedAt)}`
                      : 'All answers auto-save privately in this browser.'}
                  </p>
                </div>
              )}

              {/* NOURISHING FOOD */}
              {exercise.kind === 'nourishment' && exercise.nourishment && (
                <div className="space-y-8">
                  <div className="divide-y divide-rule border-y border-rule">
                    {exercise.nourishment.foods.map((food) => {
                      const checked = (response?.checkedItems ?? []).includes(food.name);
                      return (
                        <button
                          key={food.name}
                          type="button"
                          onClick={() => handleToggleCheckedItem(food.name)}
                          className="flex w-full cursor-pointer items-start gap-3.5 py-4 text-left transition-colors hover:bg-canvas/40"
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                              checked
                                ? 'border-root bg-root text-white'
                                : 'border-rule-strong bg-canvas'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.2} />}
                          </span>
                          <div>
                            <p
                              className={`text-[15px] font-medium ${
                                checked ? 'text-root' : 'text-ink'
                              }`}
                            >
                              {food.name}
                            </p>
                            <p className="mt-0.5 text-[13.5px] text-ink-muted">
                              {food.benefit}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 gap-6 border-b border-rule pb-7 sm:grid-cols-2">
                    <div>
                      <p className="text-[12px] text-ink-soft">Herbal Infusion</p>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
                        {exercise.nourishment.herbalNote}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] text-ink-soft">Mindful Table Cue</p>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
                        {exercise.nourishment.sensoryCue}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`ex-${exercise.id}`}
                      className="mb-2 block text-[13px] font-medium text-ink-muted"
                    >
                      Your Kitchen Note
                    </label>
                    <textarea
                      id={`ex-${exercise.id}`}
                      rows={4}
                      value={response?.text ?? ''}
                      onChange={(e) => commitResponse({ text: e.target.value })}
                      placeholder={exercise.placeholder}
                      className="w-full resize-y rounded-sm border border-rule bg-canvas/55 p-4 font-serif text-[18px] leading-relaxed text-ink placeholder:italic placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* MOVEMENT & BREATHWORK */}
              {exercise.kind === 'movement' && exercise.movement && (
                <div className="space-y-8">
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
                      <h3 className="font-serif text-[22px] font-medium text-ink">
                        {exercise.movement.practiceTitle}
                      </h3>
                      <span className="text-[12.5px] text-ink-soft">
                        {exercise.movement.duration}
                      </span>
                    </div>
                    <ol className="space-y-3 border-t border-rule pt-4">
                      {exercise.movement.steps.map((step, idx) => (
                        <li
                          key={idx}
                          className="flex items-baseline gap-3 text-[14.5px] leading-relaxed text-ink-muted"
                        >
                          <span className="font-mono text-[12px] text-brass tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <InlineBreathPacer pattern={exercise.movement.breathPattern} />

                  <div>
                    <label
                      htmlFor={`ex-${exercise.id}`}
                      className="mb-2 block text-[13px] font-medium text-ink-muted"
                    >
                      Body Note After Practice
                    </label>
                    <textarea
                      id={`ex-${exercise.id}`}
                      rows={4}
                      value={response?.text ?? ''}
                      onChange={(e) => commitResponse({ text: e.target.value })}
                      placeholder={exercise.placeholder}
                      className="w-full resize-y rounded-sm border border-rule bg-canvas/55 p-4 font-serif text-[18px] leading-relaxed text-ink placeholder:italic placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* MEDITATION & RITUAL */}
              {exercise.kind === 'ritual' && exercise.ritual && (
                <div className="space-y-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-[22px] font-medium text-ink">
                      {exercise.ritual.practiceTitle}
                    </h3>
                    <span className="text-[12.5px] text-ink-soft">
                      {exercise.ritual.duration}
                    </span>
                  </div>

                  <div className="divide-y divide-rule border-y border-rule">
                    {exercise.ritual.steps.map((step, idx) => {
                      const key = `step-${idx + 1}`;
                      const checked = (response?.checkedItems ?? []).includes(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleToggleCheckedItem(key)}
                          className="flex w-full cursor-pointer items-start gap-3.5 py-4 text-left transition-colors hover:bg-canvas/40"
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                              checked
                                ? 'border-root bg-root text-white'
                                : 'border-rule-strong bg-canvas'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.2} />}
                          </span>
                          <span
                            className={`text-[14.5px] leading-relaxed ${
                              checked ? 'text-ink-soft line-through' : 'text-ink'
                            }`}
                          >
                            {step}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="border-b border-rule pb-6">
                    <p className="text-[12px] text-ink-soft">Optional Sanctuary Pairing</p>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
                      {exercise.ritual.altarNote}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor={`ex-${exercise.id}`}
                      className="mb-2 block text-[13px] font-medium text-ink-muted"
                    >
                      Intuitive Impression
                    </label>
                    <textarea
                      id={`ex-${exercise.id}`}
                      rows={5}
                      value={response?.text ?? ''}
                      onChange={(e) => commitResponse({ text: e.target.value })}
                      placeholder={exercise.placeholder}
                      className="w-full resize-y rounded-sm border border-rule bg-canvas/55 p-4 font-serif text-[18px] leading-relaxed text-ink placeholder:italic placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* AFFIRMATION + JOURNAL PAGE */}
              {exercise.kind === 'affirmation_journal' && (
                <div className="space-y-7">
                  {exercise.affirmation && (
                    <div className="border-y border-rule py-6">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-[12px] text-ink-soft">
                          {chapter.chakraName} Affirmation
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyAffirmation(exercise.affirmation!)}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-ink-muted hover:text-root"
                        >
                          {copiedAff ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-root" strokeWidth={1.8} />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <blockquote className="mt-2.5 font-serif text-[24px] leading-[1.35] italic text-ink">
                        &ldquo;{exercise.affirmation}&rdquo;
                      </blockquote>
                    </div>
                  )}

                  <div>
                    <label htmlFor={`ex-${exercise.id}`} className="sr-only">
                      {effectiveTitle}
                    </label>
                    <textarea
                      id={`ex-${exercise.id}`}
                      rows={11}
                      value={response?.text ?? ''}
                      onChange={(e) => commitResponse({ text: e.target.value })}
                      placeholder={
                        exercise.placeholder || 'Begin writing whenever you are ready...'
                      }
                      className="w-full resize-y rounded-sm border border-rule bg-canvas/55 p-5 font-serif text-[19px] leading-[1.78] text-ink placeholder:font-serif placeholder:italic placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                    />
                    <div className="mt-2.5 flex items-center justify-between text-[12px] text-ink-soft">
                      <span>
                        {response?.updatedAt
                          ? `Saved locally at ${formatTime(response.updatedAt)}`
                          : 'Auto-saves on this device as you write'}
                      </span>
                      <span className="font-mono tabular-nums">
                        {wordCount} {wordCount === 1 ? 'word' : 'words'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* REFLECTION */}
              {exercise.kind === 'reflection' && (
                <div>
                  <label htmlFor={`ex-${exercise.id}`} className="sr-only">
                    {effectiveTitle}
                  </label>
                  <textarea
                    id={`ex-${exercise.id}`}
                    rows={11}
                    value={response?.text ?? ''}
                    onChange={(e) => commitResponse({ text: e.target.value })}
                    placeholder={
                      exercise.placeholder || 'Begin writing whenever you are ready...'
                    }
                    className="w-full resize-y rounded-sm border border-rule bg-canvas/55 p-5 font-serif text-[19px] leading-[1.78] text-ink placeholder:font-serif placeholder:italic placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                  />
                  <div className="mt-2.5 flex items-center justify-between text-[12px] text-ink-soft">
                    <span>
                      {response?.updatedAt
                        ? `Saved locally at ${formatTime(response.updatedAt)}`
                        : 'Auto-saves on this device as you write'}
                    </span>
                    <span className="font-mono tabular-nums">
                      {wordCount} {wordCount === 1 ? 'word' : 'words'}
                    </span>
                  </div>
                </div>
              )}

              {/* LIST BUILDER */}
              {exercise.kind === 'list' && (
                <div className="space-y-5">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={newListItem}
                      onChange={(e) => setNewListItem(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddListItem();
                        }
                      }}
                      placeholder={exercise.placeholder || 'Add an item...'}
                      maxLength={220}
                      className="min-h-[46px] flex-1 rounded-sm border border-rule bg-canvas/55 px-4 text-[15px] text-ink placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddListItem}
                      className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-root px-5 text-[13px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.8} />
                      <span>Add Item</span>
                    </button>
                  </div>

                  {(response?.items ?? []).length === 0 ? (
                    <p className="py-6 font-serif text-[18px] italic text-ink-soft">
                      Your list is open. Begin with one honest line.
                    </p>
                  ) : (
                    <ul className="divide-y divide-rule border-y border-rule">
                      {(response?.items ?? []).map((item, idx) => (
                        <li
                          key={`${item}-${idx}`}
                          className="flex items-center justify-between gap-4 py-3.5"
                        >
                          <div className="flex items-baseline gap-3">
                            <span className="font-mono text-[12px] text-brass tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="text-[15px] leading-relaxed text-ink">
                              {item}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveListItem(idx)}
                            aria-label="Remove item"
                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-soft transition-colors hover:bg-mist hover:text-[#7D362B]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* DUAL COLUMN ALCHEMY */}
              {exercise.kind === 'dual' && (
                <div className="space-y-4">
                  <div className="hidden grid-cols-12 gap-4 text-[12.5px] text-ink-soft sm:grid">
                    <span className="col-span-5">{exercise.leftLabel}</span>
                    <span className="col-span-6">{exercise.rightLabel}</span>
                    <span className="col-span-1" />
                  </div>
                  {pairsToRender.map((pair, idx) => (
                    <div
                      key={pair.id}
                      className="grid grid-cols-1 items-start gap-3 border-b border-rule pb-4 sm:grid-cols-12 sm:gap-4"
                    >
                      <div className="sm:col-span-5">
                        <label className="mb-1 block text-[12px] text-ink-soft sm:hidden">
                          {exercise.leftLabel}
                        </label>
                        <textarea
                          rows={2}
                          value={pair.left}
                          onChange={(e) =>
                            handleUpdatePair(pair.id, 'left', e.target.value)
                          }
                          placeholder={idx === 0 ? 'Write openly here...' : 'Add another...'}
                          className="w-full resize-y rounded-sm border border-rule bg-canvas/55 px-3.5 py-2.5 text-[14.5px] leading-relaxed text-ink placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="mb-1 block text-[12px] text-ink-soft sm:hidden">
                          {exercise.rightLabel}
                        </label>
                        <textarea
                          rows={2}
                          value={pair.right}
                          onChange={(e) =>
                            handleUpdatePair(pair.id, 'right', e.target.value)
                          }
                          placeholder="What steadier truth sits beside it?"
                          className="w-full resize-y rounded-sm border border-rule bg-canvas/55 px-3.5 py-2.5 text-[14.5px] leading-relaxed text-ink placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                        />
                      </div>
                      <div className="flex justify-end sm:col-span-1 sm:pt-1">
                        {pairsToRender.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePair(pair.id)}
                            aria-label="Remove row"
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm text-ink-soft transition-colors hover:bg-mist hover:text-[#7D362B]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddPair}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-root hover:underline"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.7} />
                    <span>Add Another Row</span>
                  </button>
                </div>
              )}

              {/* DIALOGUE */}
              {exercise.kind === 'dialogue' && (
                <div className="space-y-6">
                  <div>
                    <label className="mb-2 block text-[13px] font-medium text-ink-muted">
                      {exercise.leftLabel || 'The Question I Bring'}
                    </label>
                    <textarea
                      rows={3}
                      value={response?.question ?? ''}
                      onChange={(e) => commitResponse({ question: e.target.value })}
                      placeholder="Write the honest question you are sitting with..."
                      className="w-full resize-y rounded-sm border border-rule bg-canvas/55 p-4 font-serif text-[18px] leading-relaxed text-ink placeholder:italic placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-[13px] font-medium text-root">
                      {exercise.rightLabel || 'The Quieter Answer'}
                    </label>
                    <textarea
                      rows={6}
                      value={response?.answer ?? ''}
                      onChange={(e) => commitResponse({ answer: e.target.value })}
                      placeholder="Pause for one slow breath, then write the simplest steady response..."
                      className="w-full resize-y rounded-sm border border-rule bg-canvas/55 p-4 font-serif text-[18.5px] leading-[1.75] text-ink placeholder:italic placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* COMMITMENTS */}
              {exercise.kind === 'commitments' && (
                <div className="space-y-4">
                  {commitmentsToRender.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 border-b border-rule pb-4"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateCommitment(item.id, { done: !item.done })
                        }
                        aria-label={`Mark commitment ${idx + 1} ${item.done ? 'incomplete' : 'complete'}`}
                        className={`mt-2 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors ${
                          item.done
                            ? 'border-root bg-root text-white'
                            : 'border-rule-strong bg-canvas hover:border-root'
                        }`}
                      >
                        {item.done && <Check className="h-3.5 w-3.5" strokeWidth={2.2} />}
                      </button>
                      <div className="flex-1">
                        <label className="mb-1 block text-[12px] text-ink-soft tabular-nums">
                          Commitment 0{idx + 1}
                        </label>
                        <input
                          type="text"
                          value={item.text}
                          onChange={(e) =>
                            handleUpdateCommitment(item.id, { text: e.target.value })
                          }
                          placeholder={
                            exercise.placeholder || 'One grounded daily step...'
                          }
                          maxLength={240}
                          className={`min-h-[44px] w-full rounded-sm border border-rule bg-canvas/55 px-3.5 text-[15px] focus:border-root focus:bg-canvas focus:outline-none ${
                            item.done ? 'text-ink-soft line-through' : 'text-ink'
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* QUADRANT */}
              {exercise.kind === 'quadrant' && exercise.quadrantLabels && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {(['q1', 'q2', 'q3', 'q4'] as const).map((key, idx) => (
                    <div key={key} className="space-y-2">
                      <label className="block text-[13px] font-medium text-ink-muted">
                        {exercise.quadrantLabels?.[idx]}
                      </label>
                      <textarea
                        rows={4}
                        value={quadrantValue[key]}
                        onChange={(e) => handleUpdateQuadrant(key, e.target.value)}
                        placeholder="Write briefly and honestly..."
                        className="w-full resize-y rounded-sm border border-rule bg-canvas/55 p-3.5 text-[14.5px] leading-relaxed text-ink placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* SIGN / SYNCHRONICITY LOG */}
              {exercise.kind === 'log' && (
                <div className="space-y-5">
                  <div className="space-y-2.5">
                    <textarea
                      rows={3}
                      value={newLogNote}
                      onChange={(e) => setNewLogNote(e.target.value)}
                      placeholder={
                        exercise.placeholder || 'Record a moment worth remembering...'
                      }
                      maxLength={800}
                      className="w-full resize-none rounded-sm border border-rule bg-canvas/55 p-4 text-[15px] leading-relaxed text-ink placeholder:text-ink-soft/80 focus:border-root focus:bg-canvas focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddLogItem}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm bg-root px-5 text-[13px] font-medium text-white transition-colors hover:bg-root-deep"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.8} />
                      <span>Save Observation</span>
                    </button>
                  </div>

                  {(response?.logs ?? []).length === 0 ? (
                    <p className="py-4 font-serif text-[18px] italic text-ink-soft">
                      No observations recorded yet. Even a single recurring word or dream image belongs here.
                    </p>
                  ) : (
                    <div className="divide-y divide-rule border-y border-rule">
                      {(response?.logs ?? []).map((log) => (
                        <div
                          key={log.id}
                          className="flex items-start justify-between gap-4 py-4"
                        >
                          <div>
                            <p className="font-mono text-[12px] text-ink-soft tabular-nums">
                              {log.date}
                            </p>
                            <p className="mt-1.5 font-serif text-[18.5px] leading-relaxed text-ink">
                              {log.note}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveLogItem(log.id)}
                            aria-label="Delete observation"
                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-soft transition-colors hover:bg-mist hover:text-[#7D362B]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Controls */}
            <div className="mt-11 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
              <button
                type="button"
                onClick={() => onToggleComplete(exercise.id)}
                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm border px-5 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isCompleted
                    ? 'border-root bg-root text-white'
                    : 'border-root/45 bg-transparent text-root hover:bg-root/10'
                }`}
              >
                <Check className="h-4 w-4" strokeWidth={1.8} />
                <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
              </button>

              <div className="flex items-center gap-3">
                {prevEntry && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectPractice(
                        prevEntry.chapter.id,
                        prevEntry.exercise.id
                      )
                    }
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm border border-rule px-4 py-2 text-[13px] font-medium text-ink-muted transition-colors hover:border-root/40 hover:text-ink whitespace-nowrap"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
                    <span>Previous</span>
                  </button>
                )}

                {isLastExerciseInChapter ? (
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('tool');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm bg-root px-5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap"
                  >
                    <span>Next: 3. {pairedTool.shortLabel}</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                ) : (
                  nextEntry && (
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectPractice(
                          nextEntry.chapter.id,
                          nextEntry.exercise.id
                        )
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm bg-root px-5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap"
                    >
                      <span>Next Practice</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                  )
                )}
              </div>
            </div>
          </section>

          {/* Subtle direct jump to Step 3 */}
          {!isLastExerciseInChapter && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-1 pb-4 text-[13px] text-ink-soft">
              <span>Step 2 of 3 · Finish these practices, then try your chapter tool.</span>
              <button
                type="button"
                onClick={() => {
                  setViewMode('tool');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-root hover:underline whitespace-nowrap"
              >
                <span>Open 3. {pairedTool.shortLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
              </button>
            </div>
          )}

          {/* Quiet Reading Invitation sitting softly beneath the sheet */}
          <div className="flex flex-col justify-between gap-2 px-1 pt-2 text-[13px] text-ink-soft sm:flex-row sm:items-center">
            <p className="max-w-[54ch] leading-relaxed">
              Want grounded, spirit-led perspective beside what surfaces here? Sunny offers 1:1 readings as a Medium and Reiki practitioner.
            </p>
            <button
              type="button"
              onClick={onOpenReadings}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 self-start font-medium text-root hover:underline sm:self-auto whitespace-nowrap"
            >
              <span>1:1 Readings</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
