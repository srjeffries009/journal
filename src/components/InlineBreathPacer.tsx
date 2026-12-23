import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { BreathPattern } from '../types';

type BreathPhase = 'inhale' | 'holdTop' | 'exhale' | 'holdBottom';

const PHASE_LABELS: Record<BreathPhase, string> = {
  inhale: 'Breathe in softly',
  holdTop: 'Pause gently',
  exhale: 'Exhale slowly',
  holdBottom: 'Rest in stillness',
};

interface InlineBreathPacerProps {
  pattern: BreathPattern;
}

export function InlineBreathPacer({ pattern }: InlineBreathPacerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(pattern.inhale);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    setIsRunning(false);
    setPhase('inhale');
    setSecondsLeft(pattern.inhale);
    setCycles(0);
  }, [pattern.label, pattern.inhale]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        if (phase === 'inhale') {
          if (pattern.holdTop > 0) {
            setPhase('holdTop');
            return pattern.holdTop;
          }
          setPhase('exhale');
          return pattern.exhale;
        }
        if (phase === 'holdTop') {
          setPhase('exhale');
          return pattern.exhale;
        }
        if (phase === 'exhale') {
          if (pattern.holdBottom > 0) {
            setPhase('holdBottom');
            return pattern.holdBottom;
          }
          setCycles((c) => c + 1);
          setPhase('inhale');
          return pattern.inhale;
        }
        setCycles((c) => c + 1);
        setPhase('inhale');
        return pattern.inhale;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, phase, pattern]);

  const handleReset = () => {
    setIsRunning(false);
    setPhase('inhale');
    setSecondsLeft(pattern.inhale);
    setCycles(0);
  };

  const scaleClass = !isRunning
    ? 'scale-100'
    : phase === 'inhale' || phase === 'holdTop'
    ? 'scale-[1.18]'
    : 'scale-[0.9]';

  return (
    <div className="flex flex-col items-center gap-6 rounded-sm border border-rule bg-canvas/70 px-6 py-7 sm:flex-row sm:justify-between">
      <div className="flex items-center gap-5">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full border border-root/35 bg-root/10 transition-transform duration-1000 ease-in-out ${scaleClass}`}
          >
            <span className="font-mono text-[22px] text-ink tabular-nums">
              {secondsLeft}
            </span>
          </div>
        </div>
        <div>
          <p className="text-[12px] text-ink-soft">{pattern.label}</p>
          <p className="mt-1 font-serif text-[21px] text-ink">
            {isRunning ? PHASE_LABELS[phase] : 'Ready when you are'}
          </p>
          <p className="mt-1 text-[12px] text-ink-soft tabular-nums">
            {cycles > 0
              ? `${cycles} ${cycles === 1 ? 'cycle' : 'cycles'} completed`
              : 'Follow the gentle circle for 3–5 unhurried rounds'}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={() => setIsRunning((r) => !r)}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-sm bg-root px-5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-root-deep whitespace-nowrap"
        >
          {isRunning ? (
            <>
              <Pause className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Begin Breath</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset breath pacer"
          className="flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-sm border border-rule bg-paper text-ink-muted hover:border-root/40 hover:text-ink"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
