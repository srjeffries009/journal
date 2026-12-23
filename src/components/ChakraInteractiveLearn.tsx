import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Shuffle } from 'lucide-react';
import { JOURNAL_CHAPTERS } from '../data/journalData';
import type { JournalChapter } from '../types';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

interface InteractiveChakraBodyMapProps {
  activeChapterId: string;
  getStartedCount: (chapterId: string) => number;
  onOpenGuide: (chapterId: string) => void;
  onOpenJournal: (chapterId: string) => void;
}

/**
 * Serene, interactive 7-chakra spine/silhouette map.
 * Tap any glowing center to preview its Element, Sanskrit name, balance cue,
 * and affirmation—or press "Draw a Chakra" for a playful daily pull.
 */
export function InteractiveChakraBodyMap({
  activeChapterId,
  getStartedCount,
  onOpenGuide,
  onOpenJournal,
}: InteractiveChakraBodyMapProps) {
  const [selectedId, setSelectedId] = useState(activeChapterId);
  const [justDrawn, setJustDrawn] = useState(false);

  useEffect(() => {
    setSelectedId(activeChapterId);
  }, [activeChapterId]);

  const selectedIndex = JOURNAL_CHAPTERS.findIndex((c) => c.id === selectedId);
  const selected =
    JOURNAL_CHAPTERS[selectedIndex >= 0 ? selectedIndex : 0];
  const started = getStartedCount(selected.id);

  // Evenly balanced vertical centers inside the SVG silhouette
  const mapPositions: Record<string, number> = {
    root: 196,
    sacral: 170,
    solar: 144,
    heart: 118,
    throat: 92,
    'third-eye': 62,
    crown: 36,
  };

  const handleDrawRandom = () => {
    const others = JOURNAL_CHAPTERS.filter((c) => c.id !== selected.id);
    const pool = others.length > 0 ? others : JOURNAL_CHAPTERS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSelectedId(pick.id);
    setJustDrawn(true);
    window.setTimeout(() => setJustDrawn(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 items-center gap-8 border-y border-rule py-8 md:grid-cols-12 md:gap-10">
      {/* Interactive SVG Silhouette */}
      <div className="flex flex-col items-center md:col-span-5">
        <div className="relative flex w-full max-w-[260px] items-center justify-center rounded-sm bg-paper/60 py-6">
          <svg
            viewBox="0 0 180 240"
            className="h-[260px] w-[200px]"
            role="img"
            aria-label="Interactive seven chakra body map"
          >
            {/* Calm outer geometry */}
            <circle
              cx="90"
              cy="126"
              r="86"
              fill="none"
              stroke="#DDD4CD"
              strokeWidth="0.9"
              strokeDasharray="2 4"
            />
            <line
              x1="90"
              y1="22"
              x2="90"
              y2="210"
              stroke="#C4B8B0"
              strokeWidth="0.9"
              strokeDasharray="2 3"
            />

            {/* Head */}
            <circle
              cx="90"
              cy="60"
              r="21"
              fill="#FDFCFB"
              stroke="#5C504A"
              strokeWidth="1.2"
              strokeOpacity="0.55"
            />

            {/* Shoulders & Meditating Torso */}
            <path
              d="M80 81 L80 90 C61 93 47 106 42 125 L26 168 C22 179 31 186 43 184 L57 180 L61 138 L63 186 L22 204 C12 209 16 222 30 222 L150 222 C164 222 168 209 158 204 L117 186 L119 138 L123 180 L137 184 C149 186 158 179 154 168 L138 125 C133 106 119 93 100 90 L100 81"
              fill="#FDFCFB"
              fillOpacity="0.88"
              stroke="#5C504A"
              strokeWidth="1.2"
              strokeOpacity="0.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Calm crossed knees line */}
            <path
              d="M48 198 Q90 214 132 198"
              fill="none"
              stroke="#5C504A"
              strokeWidth="0.9"
              strokeOpacity="0.32"
            />

            {/* Seven interactive chakra centers */}
            {JOURNAL_CHAPTERS.map((ch) => {
              const y = mapPositions[ch.id] ?? 120;
              const isSelected = ch.id === selected.id;
              const color = ch.chakraOverview.colorHex;
              return (
                <g
                  key={ch.id}
                  onClick={() => {
                    setSelectedId(ch.id);
                    setJustDrawn(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(ch.id);
                      setJustDrawn(false);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${ch.chakraName} (${ch.elementLabel})`}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Generous tap target */}
                  <circle cx="90" cy={y} r="15" fill="transparent" />
                  {/* Outer halo */}
                  <circle
                    cx="90"
                    cy={y}
                    r={isSelected ? 17 : 10}
                    fill={color}
                    fillOpacity={isSelected ? 0.34 : 0.14}
                    className="transition-all duration-200"
                  />
                  {/* Selection ring */}
                  {isSelected && (
                    <circle
                      cx="90"
                      cy={y}
                      r="12"
                      fill="none"
                      stroke="#8A5A60"
                      strokeWidth="1.2"
                      strokeOpacity="0.9"
                    />
                  )}
                  {/* Core dot */}
                  <circle
                    cx="90"
                    cy={y}
                    r={isSelected ? 6.5 : 4.5}
                    fill={color}
                    className="transition-all duration-200"
                  />
                  {/* Luminous pearl center */}
                  <circle
                    cx="90"
                    cy={y}
                    r={isSelected ? 2.2 : 1.4}
                    fill="#FDFCFB"
                    fillOpacity="0.95"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        <p className="mt-3 text-[12px] text-ink-soft">
          Tap any glowing point to explore
        </p>
      </div>

      {/* Selected Chakra Preview Panel */}
      <div className="space-y-5 md:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-ink-soft">
            <span className="font-mono text-brass tabular-nums">
              {ROMAN_NUMERALS[selectedIndex] ?? selected.number}
            </span>
            <span className="mx-2 text-rule-strong" aria-hidden="true">·</span>
            <span>{selected.sanskritName}</span>
            <span className="mx-2 text-rule-strong" aria-hidden="true">·</span>
            <span>{selected.elementLabel}</span>
            {justDrawn && (
              <>
                <span className="mx-2 text-rule-strong" aria-hidden="true">·</span>
                <span className="font-medium text-root">Today&rsquo;s draw</span>
              </>
            )}
          </p>

          <button
            type="button"
            onClick={handleDrawRandom}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-sm border border-rule px-3.5 py-1.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:border-root/50 hover:text-root whitespace-nowrap"
          >
            <Shuffle className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Draw a Chakra</span>
          </button>
        </div>

        <div>
          <h2 className="font-serif text-[34px] leading-[1.1] font-medium text-ink">
            {selected.chakraName}
          </h2>
          <p className="mt-1.5 text-[13.5px] text-root">{selected.subtitle}</p>
        </div>

        <blockquote className="font-serif text-[23px] leading-[1.35] italic text-ink">
          &ldquo;{selected.affirmation}&rdquo;
        </blockquote>

        <div className="grid grid-cols-1 gap-4 border-t border-rule pt-4 text-[13.5px] sm:grid-cols-2">
          <div>
            <p className="text-[11.5px] text-ink-soft">Where it lives</p>
            <p className="mt-1 text-ink">{selected.chakraOverview.placementLabel}</p>
          </div>
          <div>
            <p className="text-[11.5px] text-ink-soft">When in balance</p>
            <p className="mt-1 text-ink">{selected.balancedCue}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onOpenJournal(selected.id)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm bg-root px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap"
          >
            <span>Open Journal</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
          </button>
          <button
            type="button"
            onClick={() => onOpenGuide(selected.id)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm border border-rule px-5 py-2.5 text-[13px] font-medium text-ink-muted transition-colors hover:border-root/45 hover:text-ink whitespace-nowrap"
          >
            <span>Read Guide</span>
          </button>
          <span className="ml-auto font-mono text-[12px] text-ink-soft tabular-nums">
            {started} / {selected.exercises.length} started
          </span>
        </div>
      </div>
    </div>
  );
}

interface QuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string; isCorrect: boolean }[];
  insight: string;
}

function buildChapterQuiz(chapter: JournalChapter): QuizQuestion[] {
  const others = JOURNAL_CHAPTERS.filter((c) => c.id !== chapter.id);

  // Pick 2 deterministic distractors based on chapter number so options stay fresh per chapter
  const seed = Math.max(0, Number(chapter.number) - 1 || 0);
  const pickTwo = (list: JournalChapter[]) => [
    list[seed % list.length],
    list[(seed + 2) % list.length],
  ];

  // Q1: Element match (avoid duplicate element names by picking unique elements)
  const uniqueElementOthers = others.filter(
    (o) => o.elementLabel !== chapter.elementLabel
  );
  const uniqueElementsPool: string[] = [];
  for (const o of uniqueElementOthers) {
    if (!uniqueElementsPool.includes(o.elementLabel)) {
      uniqueElementsPool.push(o.elementLabel);
    }
  }
  const elDistractors = [
    uniqueElementsPool[seed % uniqueElementsPool.length] || 'Air',
    uniqueElementsPool[(seed + 1) % uniqueElementsPool.length] || 'Water',
  ];
  const q1Options = [
    { id: 'a', label: chapter.elementLabel, isCorrect: true },
    { id: 'b', label: elDistractors[0], isCorrect: false },
    { id: 'c', label: elDistractors[1], isCorrect: false },
  ];
  // Rotate option order deterministically
  const rotate = <T,>(arr: T[], by: number) =>
    arr.map((_, i) => arr[(i + by) % arr.length]);

  // Q2: Sanskrit name match
  const sanskritDistractors = pickTwo(others).map((o) => o.sanskritName);
  const q2Options = [
    { id: 'a', label: chapter.sanskritName, isCorrect: true },
    { id: 'b', label: sanskritDistractors[0], isCorrect: false },
    { id: 'c', label: sanskritDistractors[1], isCorrect: false },
  ];

  // Q3: Balanced cue match
  const cueDistractors = [
    others[(seed + 1) % others.length].balancedCue,
    others[(seed + 3) % others.length].balancedCue,
  ];
  const q3Options = [
    { id: 'a', label: chapter.balancedCue, isCorrect: true },
    { id: 'b', label: cueDistractors[0], isCorrect: false },
    { id: 'c', label: cueDistractors[1], isCorrect: false },
  ];

  return [
    {
      id: `${chapter.id}-element`,
      prompt: `Which element anchors the ${chapter.chakraName}?`,
      options: rotate(q1Options, seed % 3),
      insight: `${chapter.chakraName} pairs with ${chapter.elementLabel} — noticing how this element moves in your day helps you spot when it needs care.`,
    },
    {
      id: `${chapter.id}-sanskrit`,
      prompt: `What is the traditional Sanskrit name for ${chapter.chakraName}?`,
      options: rotate(q2Options, (seed + 1) % 3),
      insight: `${chapter.sanskritName} sits at the ${chapter.chakraOverview.placementLabel.toLowerCase()}. Knowing the name deepens the link between body and intention.`,
    },
    {
      id: `${chapter.id}-balance`,
      prompt: `When ${chapter.chakraName} feels in harmony, what do you most notice?`,
      options: rotate(q3Options, (seed + 2) % 3),
      insight: `In balance, ${chapter.chakraName} sounds like: “${chapter.affirmation}”`,
    },
  ];
}

interface ChapterQuickCheckProps {
  chapter: JournalChapter;
  onStartJournal: () => void;
}

/**
 * Calm, playful 3-question mini-check inside each Chapter Guide
 * so learning the chakras feels interactive and memorable—never like homework.
 */
export function ChapterQuickCheck({
  chapter,
  onStartJournal,
}: ChapterQuickCheckProps) {
  const questions = useMemo(() => buildChapterQuiz(chapter), [chapter]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setStep(0);
    setAnswers({});
    setFinished(false);
  }, [chapter.id]);

  const currentQ = questions[step];
  const chosenId = answers[currentQ.id];
  const chosenOpt = currentQ.options.find((o) => o.id === chosenId);

  const score = questions.reduce((acc, q) => {
    const picked = q.options.find((o) => o.id === answers[q.id]);
    return acc + (picked?.isCorrect ? 1 : 0);
  }, 0);

  const handleReset = () => {
    setStep(0);
    setAnswers({});
    setFinished(false);
  };

  return (
    <section
      aria-label={`${chapter.chakraName} interactive quick check`}
      className="mx-auto max-w-[780px] border-t border-rule pt-10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-[12px] text-brass">Play &amp; Learn · 1 min</p>
          <h2 className="mt-1 font-serif text-[28px] leading-[1.15] font-medium text-ink">
            Quick Check: {chapter.chakraName}
          </h2>
        </div>
        {!finished && (
          <span className="font-mono text-[12px] text-ink-soft tabular-nums">
            {step + 1} / {questions.length}
          </span>
        )}
      </div>

      {finished ? (
        <div className="mt-6 space-y-5 border-y border-rule py-8">
          <p className="font-serif text-[30px] leading-[1.2] font-medium text-ink">
            {score === 3
              ? `Three for three — you really know ${chapter.chakraName}.`
              : score === 2
              ? `Lovely work — ${score} of 3 landed naturally.`
              : `A gentle warm-up — ${score} of 3, and now it sticks.`}
          </p>
          <p className="max-w-[58ch] text-[14.5px] leading-relaxed text-ink-muted">
            Carry this line into your pages today:{' '}
            <span className="font-serif text-[18px] italic text-ink">
              &ldquo;{chapter.affirmation}&rdquo;
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onStartJournal}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm bg-root px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap"
            >
              <span>Open Journal Pages</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm border border-rule px-4 py-2.5 text-[13px] font-medium text-ink-muted transition-colors hover:border-root/45 hover:text-ink whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Play Again</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-5 border-y border-rule py-7">
          <p className="font-serif text-[23px] leading-[1.35] text-ink">
            {currentQ.prompt}
          </p>

          <div className="space-y-2.5">
            {currentQ.options.map((opt) => {
              const isPicked = chosenId === opt.id;
              const revealed = Boolean(chosenId);
              let styleClass =
                'border-rule bg-paper text-ink-muted hover:border-root/50 hover:text-ink';
              if (revealed) {
                if (opt.isCorrect) {
                  styleClass = 'border-root bg-root/12 text-ink';
                } else if (isPicked && !opt.isCorrect) {
                  styleClass = 'border-[#8B3A2E]/45 bg-[#8B3A2E]/8 text-ink';
                } else {
                  styleClass = 'border-rule/60 bg-paper/40 text-ink-soft opacity-65';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={revealed}
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.id }))
                  }
                  className={`flex min-h-[48px] w-full items-center justify-between gap-4 rounded-sm border px-4 py-3 text-left text-[14.5px] transition-colors ${styleClass} ${
                    revealed ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span className="leading-snug">{opt.label}</span>
                  {revealed && opt.isCorrect && (
                    <Check className="h-4 w-4 shrink-0 text-root" strokeWidth={2.2} />
                  )}
                </button>
              );
            })}
          </div>

          {chosenOpt && (
            <div className="flex flex-col justify-between gap-4 border-t border-rule pt-4 sm:flex-row sm:items-center">
              <p className="max-w-[54ch] text-[13.5px] leading-relaxed text-ink-muted">
                <span className="font-medium text-root">
                  {chosenOpt.isCorrect ? 'Yes — ' : 'Good guess — '}
                </span>
                {currentQ.insight}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (step < questions.length - 1) {
                    setStep((s) => s + 1);
                  } else {
                    setFinished(true);
                  }
                }}
                className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-sm bg-root px-5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-root-deep sm:self-auto whitespace-nowrap"
              >
                <span>{step < questions.length - 1 ? 'Next Question' : 'See Result'}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
