import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  RefreshCw,
} from 'lucide-react';
import {
  DAILY_AFFIRMATIONS,
  JOURNAL_CHAPTERS,
  SANCTUARY_IMAGES,
  TOTAL_EXERCISES,
  WORKBOOK_COVER,
  getChapterById,
  getExerciseById,
} from '../data/journalData';
import type { AppView, JournalState, ToolKey } from '../types';
import {
  calculateStreakDays,
  formatRelativeDay,
  formatShortDate,
  formatTime,
  getTodayKey,
  hasResponseContent,
} from '../utils/storage';
import { SanctuaryImage } from './SanctuaryImage';

interface DashboardViewProps {
  state: JournalState;
  onNavigate: (view: AppView) => void;
  onOpenExercise: (chapterId: string, exerciseId: string) => void;
  onOpenTool: (toolKey: ToolKey) => void;
  onUpdateIntention: (text: string, affirmationId: string) => void;
  onUpdateReaderName: (name: string) => void;
}

export function DashboardView({
  state,
  onNavigate,
  onOpenExercise,
  onOpenTool,
  onUpdateIntention,
  onUpdateReaderName,
}: DashboardViewProps) {
  const todayKey = getTodayKey();
  const todayRecord = state.intentions[todayKey];

  const [affirmationId, setAffirmationId] = useState(
    todayRecord?.affirmationId || DAILY_AFFIRMATIONS[0].id
  );
  const [copied, setCopied] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.readerName);

  const currentAffirmation =
    DAILY_AFFIRMATIONS.find((a) => a.id === affirmationId) ?? DAILY_AFFIRMATIONS[0];

  const answeredCount = Object.values(state.responses).filter(hasResponseContent).length;
  const completedCount = state.completedExercises.length;
  const progressBase = Math.max(answeredCount, completedCount);
  const progressPercent = Math.round((progressBase / TOTAL_EXERCISES) * 100);

  const streakDays = calculateStreakDays(state.checkIns.map((c) => c.dateKey));
  const lastChapter = getChapterById(state.lastVisited.chapterId);
  const lastExercise = getExerciseById(
    state.lastVisited.chapterId,
    state.lastVisited.exerciseId
  );

  const handleDrawAnother = () => {
    const idx = DAILY_AFFIRMATIONS.findIndex((a) => a.id === currentAffirmation.id);
    const next = DAILY_AFFIRMATIONS[(idx + 1) % DAILY_AFFIRMATIONS.length];
    setAffirmationId(next.id);
    onUpdateIntention(todayRecord?.text ?? '', next.id);
    setCopied(false);
  };

  const handleCopyAffirmation = async () => {
    try {
      await navigator.clipboard.writeText(currentAffirmation.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const greetingTime = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  const handleSaveName = () => {
    onUpdateReaderName(nameDraft.trim());
    setEditingName(false);
  };

  return (
    <div className="tab-fade space-y-14 pb-8 md:space-y-20">
      {/* Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-soft">
              <span>Aether to Root</span>
              <span aria-hidden="true">·</span>
              <span>Guided Journal Prototype</span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeDay(todayKey)}</span>
            </div>

            <h1 className="mt-5 font-serif text-[clamp(2.5rem,4.8vw,3.9rem)] leading-[1.06] font-medium tracking-[-0.01em] text-ink">
              {WORKBOOK_COVER.title}
            </h1>
            <p className="mt-2.5 font-serif text-[20px] leading-[1.35] italic text-root">
              {WORKBOOK_COVER.subtitle}
            </p>

            <p className="mt-4 max-w-[54ch] text-[15.5px] leading-[1.68] text-ink-muted">
              {greetingTime}
              {state.readerName ? `, ${state.readerName}` : ''}. {WORKBOOK_COVER.blurb}
            </p>

            {/* Optional subtle personalization */}
            <div className="mt-3">
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                      if (e.key === 'Escape') setEditingName(false);
                    }}
                    placeholder="Your first name"
                    maxLength={40}
                    className="w-48 border-b border-rule-strong bg-transparent py-1 text-[13.5px] text-ink placeholder:text-ink-soft focus:border-root focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleSaveName}
                    className="cursor-pointer text-[12.5px] font-medium text-root hover:underline"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(state.readerName);
                      setEditingName(false);
                    }}
                    className="cursor-pointer text-[12.5px] text-ink-soft hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(state.readerName);
                    setEditingName(true);
                  }}
                  className="cursor-pointer text-[12.5px] text-ink-soft underline decoration-rule-strong underline-offset-4 transition-colors hover:text-ink"
                >
                  {state.readerName ? 'Edit greeting name' : 'Personalize greeting'}
                </button>
              )}
            </div>
          </div>

          <div className="mt-9 space-y-5">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  onOpenExercise(lastChapter.id, lastExercise.id)
                }
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-sm bg-root px-6 py-3 text-[13.5px] font-medium text-white transition-colors duration-150 hover:bg-root-deep whitespace-nowrap"
              >
                <span>Resume Where I Left Off</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('checkin')}
                className="min-h-[46px] cursor-pointer border-b border-rule-strong px-1 py-2 text-[13.5px] font-medium text-ink transition-colors hover:border-root hover:text-root whitespace-nowrap"
              >
                Daily Check-In
              </button>
            </div>

            <p className="text-[13px] text-ink-soft">
              Last open:{' '}
              <span className="text-ink-muted">
                Chapter {lastChapter.number} · {lastExercise.title}
              </span>
            </p>
          </div>
        </div>

        <figure className="flex flex-col lg:col-span-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-mist lg:aspect-auto lg:h-full lg:min-h-[380px]">
            <SanctuaryImage
              src={SANCTUARY_IMAGES.hero}
              alt="An open linen-bound journal resting on pale limestone beside dried chamomile, eucalyptus, and a brass pen in morning light"
              className="h-full w-full object-cover"
              fallbackTitle="The Alchemy of You"
            />
          </div>
          <figcaption className="mt-2.5 font-serif text-[13.5px] italic text-ink-soft">
            Follow this elemental path to reconnect with nature&rsquo;s rhythms—and the wisdom within.
          </figcaption>
        </figure>
      </section>

      {/* Welcome Letter from Sunny */}
      <section
        aria-label="Welcome note from Sunny"
        className="rounded-sm border border-rule bg-paper px-7 py-10 sm:px-12 sm:py-12 md:px-16 md:py-14"
      >
        <div className="mx-auto max-w-[62ch]">
          <p className="text-[12px] tracking-[0.04em] text-ink-soft">
            A Note of Welcome
          </p>

          <div className="mt-5 space-y-4 font-serif text-[20px] leading-[1.68] text-ink sm:text-[21.5px]">
            <p>Hi there,</p>
            <p>
              It&rsquo;s a joy to be with you as you turn toward your inner world.
            </p>
            <p>
              Go slowly if you need. Tell the truth. Be soft with yourself. Awakening isn&rsquo;t perfect; it&rsquo;s personal. It starts now with presence, courage, and coming home.
            </p>
            <p className="pt-2 text-[23px] leading-[1.45] italic text-root sm:text-[25px]">
              You are the alchemist. You are the healing. You are the light.
            </p>
          </div>

          <p className="mt-7 font-serif text-[21px] text-ink-muted">
            — Sunny
          </p>
        </div>
      </section>

      {/* Progress & Rhythm Strip (full-width hairline divided, tabular-nums) */}
      <section
        aria-label="Journal progress overview"
        className="border-y border-rule py-7"
      >
        <div className="grid grid-cols-2 gap-x-8 gap-y-7 md:grid-cols-4 md:divide-x md:divide-rule">
          <div className="md:pr-6">
            <p className="text-[12.5px] text-ink-soft">Journal Progress</p>
            <p className="mt-1.5 font-mono text-[26px] font-normal tracking-tight text-ink tabular-nums">
              {progressPercent}%
            </p>
            <p className="mt-1 text-[12.5px] text-ink-muted tabular-nums">
              {completedCount} of {TOTAL_EXERCISES} practices complete
            </p>
          </div>

          <div className="md:px-6">
            <p className="text-[12.5px] text-ink-soft">Saved Reflections</p>
            <p className="mt-1.5 font-mono text-[26px] font-normal tracking-tight text-ink tabular-nums">
              {answeredCount}
            </p>
            <p className="mt-1 text-[12.5px] text-ink-muted">
              Stored privately in this browser
            </p>
          </div>

          <div className="md:px-6">
            <p className="text-[12.5px] text-ink-soft">Check-In Rhythm</p>
            <p className="mt-1.5 font-mono text-[26px] font-normal tracking-tight text-ink tabular-nums">
              {state.checkIns.length}
            </p>
            <p className="mt-1 text-[12.5px] text-ink-muted tabular-nums">
              {streakDays > 0
                ? `${streakDays}-day steady streak`
                : 'Log your first check-in today'}
            </p>
          </div>

          <div className="md:pl-6">
            <p className="text-[12.5px] text-ink-soft">Last Visited</p>
            <p className="mt-1.5 font-serif text-[23px] leading-[1.2] font-medium text-ink">
              {lastChapter.chakraName}
            </p>
            <p className="mt-1 text-[12.5px] text-ink-muted tabular-nums">
              {formatShortDate(state.lastVisited.visitedAt)} ·{' '}
              {formatTime(state.lastVisited.visitedAt)}
            </p>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section aria-label="Introduction" className="space-y-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="text-[12.5px] text-ink-soft">
              Introduction · Earth · Water · Fire · Air · Ether
            </p>
            <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
              The Elemental Path
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-[1.72] text-ink-muted">
              <p>
                The Alchemy of You helps you transform by weaving the five elements—Earth, Water, Fire, Air, and Ether—with the seven chakras, your body&rsquo;s energy centers. This approach gives you a clear, intuitive way to relate to your emotions, your body, and your inner landscape.
              </p>
              <p>
                Each chapter pairs one chakra with one element, then guides you through practices to bring them into harmony. In balance, you feel alive, steady, and connected to your true self.
              </p>
              <p className="pt-1 font-serif text-[20px] leading-[1.45] italic text-ink">
                Follow this elemental path to reconnect with nature&rsquo;s rhythms—and the wisdom within.
              </p>
            </div>
          </div>

          <div className="rounded-sm border border-rule bg-paper p-7 sm:p-8 lg:col-span-6">
            <p className="text-[12.5px] text-ink-soft">
              What&rsquo;s inside:
            </p>
            <ul className="mt-4 divide-y divide-rule">
              {[
                {
                  num: '01',
                  text: 'Self-Discovery exercises to explore each chakra and element',
                },
                {
                  num: '02',
                  text: 'Nourishing food to support the body and balance elemental energy',
                },
                {
                  num: '03',
                  text: 'Movement and breathwork to activate and release blocked energy',
                },
                {
                  num: '04',
                  text: 'Meditation and ritual to tap intuition and inner wisdom',
                },
                {
                  num: '05',
                  text: 'Journaling and affirmations to support reflection and integration',
                },
              ].map((item) => (
                <li
                  key={item.num}
                  className="flex items-baseline gap-4 py-3.5 text-[15px] leading-relaxed text-ink"
                >
                  <span className="font-mono text-[11.5px] text-brass tabular-nums">
                    {item.num}
                  </span>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Interactive Workbook Tools Strip */}
      <section aria-label="Interactive workbook worksheets" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
          <div>
            <p className="text-[12.5px] text-ink-soft">
              One Interactive Tool Inside Every Chapter
            </p>
            <h2 className="mt-1 font-serif text-[28px] leading-[1.15] font-medium text-ink">
              Featured Chapter Worksheets
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('chapters')}
            className="cursor-pointer border-b border-rule-strong pb-0.5 text-[13px] font-medium text-ink-muted transition-colors hover:border-root hover:text-ink whitespace-nowrap"
          >
            Explore Chapters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              key: 'somatic' as ToolKey,
              chapter: 'Chapter 01 · Root',
              title: 'Somatic Compass',
              desc: 'Map your body’s physical Yes and No signatures.',
            },
            {
              key: 'mandala' as ToolKey,
              chapter: 'Chapter 02 · Sacral',
              title: 'Color Me Mandala',
              desc: 'Tap-to-color quiet chakra and earth meditation page.',
            },
            {
              key: 'wheel' as ToolKey,
              chapter: 'Chapter 06 · Third Eye',
              title: 'Wheel of Life',
              desc: 'Interactive 8-slice radial life balance chart.',
            },
            {
              key: 'manifestation' as ToolKey,
              chapter: 'Chapter 07 · Crown',
              title: 'Manifestation Planner',
              desc: 'Visualize, release limiting beliefs, and map 7 steps.',
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onOpenTool(item.key)}
              className="group flex cursor-pointer flex-col justify-between rounded-sm border border-rule bg-paper p-5 text-left transition-colors hover:border-root/45"
            >
              <div>
                <p className="text-[11.5px] text-ink-soft">{item.chapter}</p>
                <h3 className="mt-1 font-serif text-[21px] font-medium text-ink group-hover:text-root">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
                  {item.desc}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-medium text-root">
                Open Tool <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Daily Intention & Affirmation */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between rounded-sm border border-rule bg-paper p-7 md:p-9 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-[12.5px] text-ink-soft">
                Daily Affirmation · {currentAffirmation.theme}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleCopyAffirmation}
                  aria-label="Copy affirmation"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-mist hover:text-ink"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-root" strokeWidth={1.8} />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDrawAnother}
                  aria-label="Draw another affirmation"
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm px-2.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:bg-mist hover:text-ink"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span className="whitespace-nowrap">Another</span>
                </button>
              </div>
            </div>

            <blockquote className="mt-7 font-serif text-[clamp(1.65rem,2.6vw,2.15rem)] leading-[1.32] font-normal italic text-ink">
              &ldquo;{currentAffirmation.text}&rdquo;
            </blockquote>
          </div>

          <p className="mt-8 text-[12.5px] text-ink-soft">
            {copied ? 'Copied to clipboard.' : 'Read slowly once before beginning your page.'}
          </p>
        </div>

        <div className="flex flex-col justify-between p-1 lg:col-span-6 lg:py-4">
          <div>
            <label
              htmlFor="daily-intention-input"
              className="text-[12.5px] text-ink-soft"
            >
              Today&rsquo;s Intention · {formatRelativeDay(todayKey)}
            </label>
            <h2 className="mt-2 font-serif text-[28px] leading-[1.2] font-medium text-ink">
              How do you wish to move through today?
            </h2>
            <p className="mt-2 max-w-[48ch] text-[14px] leading-relaxed text-ink-muted">
              One honest sentence is enough. Your intention saves automatically on this device.
            </p>

            <textarea
              id="daily-intention-input"
              rows={4}
              value={todayRecord?.text ?? ''}
              onChange={(e) =>
                onUpdateIntention(e.target.value, currentAffirmation.id)
              }
              placeholder="Today I choose to stay rooted in..."
              maxLength={800}
              className="mt-5 w-full resize-none rounded-sm border border-rule bg-paper px-4 py-3.5 text-[15px] leading-relaxed text-ink placeholder:text-ink-soft/80 focus:border-root focus:outline-none"
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-[12.5px] text-ink-soft">
            <span>
              {todayRecord?.text?.trim()
                ? `Saved locally · ${formatTime(todayRecord.updatedAt)}`
                : 'Awaiting your first line'}
            </span>
            <span className="font-mono tabular-nums">
              {(todayRecord?.text ?? '').length}/800
            </span>
          </div>
        </div>
      </section>

      {/* Chapters Journey Overview */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
          <div>
            <p className="text-[12.5px] text-ink-soft">
              Seven Chapters · Chakra & Element Pairings
            </p>
            <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
              From Root to Crown
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('chapters')}
            className="cursor-pointer border-b border-rule-strong pb-0.5 text-[13px] font-medium text-ink-muted transition-colors hover:border-root hover:text-ink whitespace-nowrap"
          >
            Open Chapter Guide
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {JOURNAL_CHAPTERS.map((chapter) => {
            const chapterAnswered = chapter.exercises.filter((ex) =>
              hasResponseContent(state.responses[ex.id])
            ).length;
            const chapterCompleted = chapter.exercises.filter((ex) =>
              state.completedExercises.includes(ex.id)
            ).length;
            const chapterPct = Math.round(
              (Math.max(chapterAnswered, chapterCompleted) /
                chapter.exercises.length) *
                100
            );
            const suggestedCount = chapter.exercises.filter(
              (ex) => ex.origin === 'suggested'
            ).length;

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() =>
                  onOpenExercise(chapter.id, chapter.exercises[0].id)
                }
                className="group flex h-full cursor-pointer flex-col text-left"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-mist">
                  <SanctuaryImage
                    src={chapter.image}
                    alt={chapter.imageAlt}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    fallbackTitle={chapter.chakraName}
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-ink-soft">
                  <span className="font-mono tabular-nums">
                    Ch {chapter.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{chapter.elementLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {chapterAnswered}/{chapter.exercises.length} explored
                  </span>
                </div>

                <h3 className="mt-2 font-serif text-[23px] leading-[1.22] font-medium text-ink transition-colors group-hover:text-root">
                  {chapter.title}
                </h3>

                <p className="mt-1 text-[12.5px] font-medium text-ink-soft">
                  {chapter.sanskritName} · {chapter.themeLabel}
                </p>

                <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-muted">
                  {chapter.subtitle}
                </p>

                <div className="mt-5 space-y-2">
                  <div className="h-[2px] w-full overflow-hidden bg-rule">
                    <div
                      className="h-full bg-root transition-all duration-300"
                      style={{ width: `${chapterPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[12px] text-ink-soft">
                    <span>
                      {suggestedCount > 0
                        ? `${suggestedCount} editable companion ritual`
                        : '5 guided practices'}
                    </span>
                    <span className="font-mono tabular-nums">{chapterPct}%</span>
                  </div>
                </div>
              </button>
            );
          })}

          {/* Editorial Grid Card: 1:1 Readings & Sanctuary with Sunny */}
          <button
            type="button"
            onClick={() => onNavigate('sanctuary')}
            className="group flex h-full cursor-pointer flex-col justify-between rounded-sm border border-rule bg-paper p-7 text-left transition-colors hover:border-root/40 sm:col-span-2"
          >
            <div>
              <p className="text-[12px] text-ink-soft">
                Work With Sunny · Medium &amp; Energy Healer
              </p>
              <h3 className="mt-3 font-serif text-[28px] leading-[1.2] font-medium text-ink transition-colors group-hover:text-root">
                When You Want a Spirit-Led Voice Beside Your Pages
              </h3>
              <p className="mt-3 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-muted">
                Sometimes deep journal work surfaces truths or loved ones you aren&rsquo;t meant to sit with alone. Explore 1:1 Spirit-Led Readings, Energy Clearings, and Private Healing Retreats with Sunny in Agoura Hills or virtually—alongside the live elemental breath pacer.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-2 text-[13px] font-medium text-root">
              <span>Explore Readings &amp; Sanctuary</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                strokeWidth={1.7}
              />
            </div>
          </button>
        </div>
      </section>

      {/* Quiet Editorial Prototype Note */}
      <section className="border-t border-rule pt-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div className="max-w-[70ch]">
            <p className="text-[12.5px] text-brass">
              Prototype Foundation Note
            </p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
              Every chapter now pairs one of the seven chakras with its element across all five pillars: Self-Discovery, Nourishing Food, Movement & Breathwork, Meditation & Ritual, and Journaling & Affirmations. Each prompt and ritual can be edited right inside the journal as you align it with your Canva pages. No payments are active and all entries stay privately in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('sanctuary')}
            className="shrink-0 cursor-pointer self-start border-b border-rule-strong pb-0.5 text-[13px] font-medium text-ink transition-colors hover:border-root hover:text-root whitespace-nowrap"
          >
            Review completion map
          </button>
        </div>
      </section>
    </div>
  );
}
