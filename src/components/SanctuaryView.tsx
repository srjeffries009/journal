import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  ExternalLink,
  Mail,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  JOURNAL_CHAPTERS,
  MEDITATION_PREVIEWS,
  OFFERING_PREVIEWS,
  PDF_AUDIT_ITEMS,
  SANCTUARY_IMAGES,
} from '../data/journalData';
import type { JournalState, SectionReviewStatus } from '../types';
import { SanctuaryImage } from './SanctuaryImage';

interface SanctuaryViewProps {
  state: JournalState;
  onToggleSavedOffering: (offeringId: string) => void;
  onOpenExercise: (chapterId: string, exerciseId: string) => void;
  onSetSectionStatus: (exerciseId: string, status: SectionReviewStatus) => void;
}

type BreathPhase = 'inhale' | 'holdTop' | 'exhale' | 'holdBottom';

const PHASE_LABELS: Record<BreathPhase, string> = {
  inhale: 'Breathe in softly',
  holdTop: 'Pause at the top',
  exhale: 'Exhale slowly',
  holdBottom: 'Rest in stillness',
};

export function SanctuaryView({
  state,
  onToggleSavedOffering,
  onOpenExercise,
  onSetSectionStatus,
}: SanctuaryViewProps) {
  const [selectedMedId, setSelectedMedId] = useState(MEDITATION_PREVIEWS[0].id);
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(
    MEDITATION_PREVIEWS[0].breathPattern.inhale
  );
  const [cycles, setCycles] = useState(0);

  const activeMed =
    MEDITATION_PREVIEWS.find((m) => m.id === selectedMedId) ??
    MEDITATION_PREVIEWS[0];

  useEffect(() => {
    setIsRunning(false);
    setPhase('inhale');
    setSecondsLeft(activeMed.breathPattern.inhale);
    setCycles(0);
  }, [activeMed.id, activeMed.breathPattern.inhale]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        const p = activeMed.breathPattern;
        if (phase === 'inhale') {
          if (p.holdTop > 0) {
            setPhase('holdTop');
            return p.holdTop;
          }
          setPhase('exhale');
          return p.exhale;
        }
        if (phase === 'holdTop') {
          setPhase('exhale');
          return p.exhale;
        }
        if (phase === 'exhale') {
          if (p.holdBottom > 0) {
            setPhase('holdBottom');
            return p.holdBottom;
          }
          setCycles((c) => c + 1);
          setPhase('inhale');
          return p.inhale;
        }
        setCycles((c) => c + 1);
        setPhase('inhale');
        return p.inhale;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, phase, activeMed.breathPattern]);

  const handleResetBreath = () => {
    setIsRunning(false);
    setPhase('inhale');
    setSecondsLeft(activeMed.breathPattern.inhale);
    setCycles(0);
  };

  const circleScale =
    !isRunning
      ? 'scale-100'
      : phase === 'inhale'
      ? 'scale-[1.22]'
      : phase === 'holdTop'
      ? 'scale-[1.22]'
      : 'scale-[0.92]';

  const suggestedExercises = JOURNAL_CHAPTERS.flatMap((chapter) =>
    chapter.exercises
      .filter((ex) => ex.origin === 'suggested')
      .map((exercise) => ({ chapter, exercise }))
  );

  return (
    <div className="tab-fade space-y-16 pb-8">
      {/* About Aether to Root & Sunny Split */}
      <section className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-[12.5px] text-ink-soft">
            Aether to Root · Agoura Hills, California
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.2rem,4vw,3.3rem)] leading-[1.08] font-medium text-ink">
            Stillness Between the Pages
          </h1>
          <p className="mt-4 max-w-[60ch] text-[15.5px] leading-[1.7] text-ink-muted">
            Founded by <span className="font-medium text-ink">Sunny</span>—Medium, Intuitive Healer, and Reiki Practitioner—Aether to Root weaves higher spiritual connection with grounded, earth-based healing. Breathe with the live pacer and preview virtual readings, energy clearings, and private retreats in Agoura Hills.
          </p>
        </div>

        <figure className="lg:col-span-5">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-mist lg:h-full lg:aspect-auto lg:min-h-[280px]">
            <SanctuaryImage
              src={SANCTUARY_IMAGES.crown}
              alt="Ceramic teacup with herbal infusion beside dried lavender, smoky quartz, and sage linen cloth"
              className="h-full w-full object-cover"
              fallbackTitle="Aether to Root Sanctuary"
            />
          </div>
        </figure>
      </section>

      {/* Guided Meditations Preview + Working Breathing Pacer */}
      <section className="space-y-8 border-t border-rule pt-12">
        <div>
          <p className="text-[12.5px] text-ink-soft">
            Guided Practices · Audio Coming Soon
          </p>
          <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
            Guided Meditations & Live Breath Pacer
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Interactive Pacer */}
          <div className="flex flex-col items-center justify-between rounded-sm border border-rule bg-paper p-8 text-center lg:col-span-5">
            <div>
              <p className="text-[12px] text-ink-soft">
                {activeMed.breathPattern.label}
              </p>
              <h3 className="mt-1 font-serif text-[26px] font-medium text-ink">
                {activeMed.title}
              </h3>
            </div>

            <div className="my-10 flex h-44 w-44 items-center justify-center">
              <div
                className={`flex h-32 w-32 items-center justify-center rounded-full border border-root/35 bg-root/10 transition-transform duration-1000 ease-in-out ${circleScale}`}
              >
                <div className="text-center">
                  <p className="font-mono text-[28px] text-ink tabular-nums">
                    {secondsLeft}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    {isRunning ? PHASE_LABELS[phase] : 'Ready'}
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full space-y-4">
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm bg-root px-6 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-root-deep"
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-4 w-4" strokeWidth={1.8} />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" strokeWidth={1.8} />
                      <span>Begin Breath</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleResetBreath}
                  aria-label="Reset breath pacer"
                  className="flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-sm border border-rule text-ink-muted transition-colors hover:border-root/40 hover:text-ink"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
              <p className="text-[12px] text-ink-soft tabular-nums">
                {cycles > 0
                  ? `${cycles} ${cycles === 1 ? 'cycle' : 'cycles'} completed`
                  : 'Audio narration will live here in a future release.'}
              </p>
            </div>
          </div>

          {/* Practice Cards */}
          <div className="divide-y divide-rule border-y border-rule lg:col-span-7">
            {MEDITATION_PREVIEWS.map((med) => {
              const selected = med.id === selectedMedId;
              return (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => setSelectedMedId(med.id)}
                  className="flex w-full cursor-pointer items-start justify-between gap-4 py-5 text-left transition-colors hover:bg-paper/70"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-soft">
                      <span className={selected ? 'font-medium text-root' : ''}>
                        {selected ? 'Selected' : med.breathPattern.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{med.duration}</span>
                    </div>
                    <h3 className="mt-1 font-serif text-[23px] font-medium text-ink">
                      {med.title}
                    </h3>
                    <p className="mt-1 max-w-[58ch] text-[14px] leading-relaxed text-ink-muted">
                      {med.description}
                    </p>
                  </div>
                  <span className="shrink-0 pt-2 text-[12.5px] font-medium text-root">
                    {selected ? 'Active' : 'Use Pacer'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Coaching & Sanctuary Offerings Preview */}
      <section className="space-y-8 border-t border-rule pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12.5px] text-ink-soft">
              Aether to Root · Readings, Reiki & Retreats
            </p>
            <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
              Sessions & Healing Containers
            </h2>
          </div>
          <p className="text-[13px] text-ink-soft">
            Book readings directly online, or email Sunny@aethertoroot.com for retreats and events.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {OFFERING_PREVIEWS.map((offering) => {
            const isSaved = state.savedOfferingIds.includes(offering.id);
            return (
              <article
                key={offering.id}
                className="flex h-full flex-col justify-between rounded-sm border border-rule bg-paper p-7"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-soft">
                    <span>{offering.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{offering.format}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-[26px] leading-[1.2] font-medium text-ink">
                    {offering.title}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">
                    {offering.description}
                  </p>
                  <ul className="mt-5 space-y-1.5 border-t border-rule pt-4 text-[13.5px] text-ink-muted">
                    {offering.includes.map((inc) => (
                      <li key={inc} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-root/60" aria-hidden="true" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 space-y-3 border-t border-rule pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[12px] text-ink-soft">
                      {offering.availability}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSavedOffering(offering.id)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark offering'}
                      className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-[12px] font-medium transition-colors whitespace-nowrap ${
                        isSaved
                          ? 'text-root'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={2} />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>Save</span>
                        </>
                      )}
                    </button>
                  </div>

                  {offering.actionUrl && (
                    <a
                      href={offering.actionUrl}
                      target={offering.actionType === 'booking' ? '_blank' : undefined}
                      rel={offering.actionType === 'booking' ? 'noopener noreferrer' : undefined}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm bg-root px-5 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap sm:w-auto"
                    >
                      {offering.actionType === 'email' ? (
                        <Mail className="h-4 w-4" strokeWidth={1.7} />
                      ) : (
                        <ExternalLink className="h-4 w-4" strokeWidth={1.7} />
                      )}
                      <span>{offering.actionLabel}</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Journal Completion & 46-Page PDF Audit Map */}
      <section className="space-y-10 border-t border-rule pt-12">
        <div>
          <p className="text-[12.5px] text-brass">
            Editorial Review Map · 46-Page Canva Workbook Audit
          </p>
          <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
            What Was Preserved, Polished &amp; Suggested
          </h2>
          <p className="mt-2 max-w-[68ch] text-[14.5px] leading-relaxed text-ink-muted">
            Every real affirmation, journal question, check-in, exercise, and worksheet from your uploaded PDF has been brought inside intact. Below is a clear audit of placeholder sections, typos, missing covers, and loose notes—so you can review and adjust anything easily.
          </p>
        </div>

        <div className="divide-y divide-rule border-y border-rule">
          {PDF_AUDIT_ITEMS.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:gap-6"
            >
              <div className="md:col-span-3">
                <p className="font-mono text-[12px] text-ink-soft tabular-nums">
                  {item.pages}
                </p>
                <p className="mt-0.5 text-[12px] font-medium text-brass capitalize">
                  {item.category === 'lorem'
                    ? 'Placeholder Copy'
                    : item.category === 'typo'
                    ? 'Typo / Label'
                    : item.category === 'missing'
                    ? 'Missing / Layout'
                    : 'Loose Notes'}
                </p>
              </div>
              <div className="space-y-1 md:col-span-5">
                <p className="text-[14px] leading-relaxed text-ink">
                  {item.issue}
                </p>
              </div>
              <div className="md:col-span-4">
                <p className="text-[13.5px] leading-relaxed text-ink-muted">
                  {item.resolution}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-5 pt-2">
          <div>
            <h3 className="font-serif text-[25px] font-medium text-ink">
              Suggested Sections Ready for Your Review
            </h3>
            <p className="mt-1 max-w-[64ch] text-[14px] text-ink-muted">
              Open any nourishment guide marked as suggested to edit its wording directly, or approve it once it matches your voice.
            </p>
          </div>

          <div className="divide-y divide-rule border-y border-rule">
            {suggestedExercises.map(({ chapter, exercise }) => {
              const override = state.promptOverrides[exercise.id];
              const status = override?.status ?? 'draft';
              const title = override?.title || exercise.title;
              return (
                <div
                  key={exercise.id}
                  className="flex flex-col justify-between gap-4 py-5 md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-soft">
                      <span className="font-mono tabular-nums">
                        Ch {chapter.number} · {exercise.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{chapter.chakraName}</span>
                      <span aria-hidden="true">·</span>
                      <span className={status === 'approved' ? 'text-root' : 'text-brass'}>
                        {status === 'approved' ? 'Approved' : 'Draft suggestion'}
                      </span>
                    </div>
                    <h4 className="mt-1 font-serif text-[22px] font-medium text-ink">
                      {title}
                    </h4>
                    <p className="mt-1 max-w-[62ch] text-[13.5px] text-ink-muted">
                      {override?.prompt || exercise.prompt}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onSetSectionStatus(
                          exercise.id,
                          status === 'approved' ? 'draft' : 'approved'
                        )
                      }
                      className={`min-h-[38px] cursor-pointer rounded-sm border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                        status === 'approved'
                          ? 'border-root/40 text-root hover:bg-root/5'
                          : 'border-rule text-ink-muted hover:border-root/40 hover:text-ink'
                      }`}
                    >
                      {status === 'approved' ? 'Revert to Draft' : 'Approve Section'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenExercise(chapter.id, exercise.id)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 text-[13px] font-medium text-root hover:underline whitespace-nowrap"
                    >
                      <span>Edit</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
