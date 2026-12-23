import { useMemo, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { EMOTION_OPTIONS } from '../data/journalData';
import type { CheckInEntry, ElementKey } from '../types';
import {
  formatRelativeDay,
  formatTime,
  getTodayKey,
  normalizeElementBalance,
} from '../utils/storage';

interface CheckInViewProps {
  checkIns: CheckInEntry[];
  onSaveCheckIn: (entry: CheckInEntry) => void;
  onDeleteCheckIn: (id: string) => void;
}

const ELEMENT_META: { key: ElementKey; label: string; cue: string }[] = [
  { key: 'earth', label: 'Earth', cue: 'Root · Grounded & supported' },
  { key: 'water', label: 'Water', cue: 'Sacral · Emotional ease & flow' },
  { key: 'fire', label: 'Fire', cue: 'Solar Plexus · Vitality & clarity' },
  { key: 'air', label: 'Air', cue: 'Heart · Open breath & compassion' },
  { key: 'ether', label: 'Ether', cue: 'Throat–Crown · Truth & intuition' },
];

function getEnergyLabel(value: number): string {
  if (value <= 3) return 'Low reserves · Gentle rest favored';
  if (value <= 5) return 'Tender & conserving energy';
  if (value <= 7) return 'Steady & grounded';
  return 'Bright, open & expansive';
}

function ElementalPentagon({
  current,
  average,
}: {
  current: Record<ElementKey, number>;
  average: Record<ElementKey, number> | null;
}) {
  const cx = 140;
  const cy = 128;
  const maxR = 82;
  const keys: ElementKey[] = ['ether', 'air', 'fire', 'earth', 'water'];
  const labels = ['Ether', 'Air', 'Fire', 'Earth', 'Water'];

  const vertex = (idx: number, radius: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    };
  };

  const toPolygon = (values: Record<ElementKey, number>) =>
    keys
      .map((k, idx) => {
        const pt = vertex(idx, (values[k] / 5) * maxR);
        return `${pt.x},${pt.y}`;
      })
      .join(' ');

  return (
    <svg
      viewBox="0 0 280 250"
      className="mx-auto h-[240px] w-full max-w-[300px]"
      role="img"
      aria-label="Five-element balance pentagon for Ether, Air, Fire, Earth, and Water"
    >
      {/* Guide pentagons */}
      {[1, 2, 3, 4, 5].map((level) => {
        const r = (level / 5) * maxR;
        const pts = keys
          .map((_, idx) => {
            const p = vertex(idx, r);
            return `${p.x},${p.y}`;
          })
          .join(' ');
        return (
          <polygon
            key={level}
            points={pts}
            fill="none"
            stroke="#DDD4CD"
            strokeWidth="1"
          />
        );
      })}

      {/* Axes */}
      {keys.map((_, idx) => {
        const p = vertex(idx, maxR);
        return (
          <line
            key={idx}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke="#DDD4CD"
            strokeWidth="1"
          />
        );
      })}

      {/* Average polygon */}
      {average && (
        <polygon
          points={toPolygon(average)}
          fill="rgba(158, 168, 189, 0.1)"
          stroke="#7D8594"
          strokeWidth="1.25"
          strokeDasharray="4 3"
        />
      )}

      {/* Current polygon */}
      <polygon
        points={toPolygon(current)}
        fill="rgba(212, 179, 116, 0.2)"
        stroke="#8A5A60"
        strokeWidth="1.8"
      />

      {/* Vertex dots */}
      {keys.map((k, idx) => {
        const pt = vertex(idx, (current[k] / 5) * maxR);
        return <circle key={k} cx={pt.x} cy={pt.y} r="3.5" fill="#8A5A60" />;
      })}

      {/* Labels */}
      {keys.map((k, idx) => {
        const labelPt = vertex(idx, maxR + 24);
        const anchor =
          idx === 0 ? 'middle' : idx === 1 || idx === 2 ? 'start' : 'end';
        const dx = idx === 1 || idx === 2 ? -6 : idx === 3 || idx === 4 ? 6 : 0;
        const dy = idx === 0 ? 0 : idx === 2 || idx === 3 ? 6 : 3;
        return (
          <text
            key={k}
            x={labelPt.x + dx}
            y={labelPt.y + dy}
            textAnchor={anchor}
            className="fill-[#5C504A] text-[11px] font-medium"
          >
            {labels[idx]} ({current[k]})
          </text>
        );
      })}
    </svg>
  );
}

export function CheckInView({
  checkIns,
  onSaveCheckIn,
  onDeleteCheckIn,
}: CheckInViewProps) {
  const [emotions, setEmotions] = useState<string[]>([]);
  const [energy, setEnergy] = useState(6);
  const [elementBalance, setElementBalance] = useState<Record<ElementKey, number>>({
    earth: 3,
    water: 3,
    fire: 3,
    air: 3,
    ether: 3,
  });
  const [bodyNeed, setBodyNeed] = useState('');
  const [gentleStep, setGentleStep] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const toggleEmotion = (word: string) => {
    setEmotions((prev) =>
      prev.includes(word) ? prev.filter((e) => e !== word) : [...prev, word]
    );
  };

  const averageBalance = useMemo(() => {
    if (checkIns.length === 0) return null;
    const sum = checkIns.reduce(
      (acc, c) => {
        const bal = normalizeElementBalance(c.elementBalance);
        return {
          earth: acc.earth + bal.earth,
          water: acc.water + bal.water,
          fire: acc.fire + bal.fire,
          air: acc.air + bal.air,
          ether: acc.ether + bal.ether,
        };
      },
      { earth: 0, water: 0, fire: 0, air: 0, ether: 0 }
    );
    return {
      earth: Math.round((sum.earth / checkIns.length) * 10) / 10,
      water: Math.round((sum.water / checkIns.length) * 10) / 10,
      fire: Math.round((sum.fire / checkIns.length) * 10) / 10,
      air: Math.round((sum.air / checkIns.length) * 10) / 10,
      ether: Math.round((sum.ether / checkIns.length) * 10) / 10,
    };
  }, [checkIns]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: CheckInEntry = {
      id: `checkin-${Date.now()}`,
      createdAt: new Date().toISOString(),
      dateKey: getTodayKey(),
      emotions,
      energy,
      elementBalance: { ...elementBalance },
      bodyNeed: bodyNeed.trim(),
      gentleStep: gentleStep.trim(),
    };
    onSaveCheckIn(entry);
    setEmotions([]);
    setBodyNeed('');
    setGentleStep('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2600);
  };

  return (
    <div className="tab-fade space-y-12 pb-8">
      <div className="border-b border-rule pb-6">
        <p className="text-[12.5px] text-ink-soft">
          Emotional & Energetic Check-In · Five Elements
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] font-medium text-ink">
          Arrive Where You Actually Are
        </h1>
        <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-ink-muted">
          No right answer, no performance. Pause for two quiet minutes to notice your emotional weather across Earth, Water, Fire, Air, and Ether.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Check-In Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-9 rounded-sm border border-rule bg-paper p-6 sm:p-9 lg:col-span-7"
        >
          {/* Emotions */}
          <div>
            <p className="text-[13px] font-medium text-ink">
              1. Which words mirror your emotional state?
            </p>
            <p className="mt-1 text-[12.5px] text-ink-soft">
              Choose as many as feel honest.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {EMOTION_OPTIONS.map((word) => {
                const active = emotions.includes(word);
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => toggleEmotion(word)}
                    className={`min-h-[40px] cursor-pointer rounded-sm border px-4 py-2 text-[13px] font-medium transition-colors ${
                      active
                        ? 'border-root bg-root text-white'
                        : 'border-rule bg-canvas text-ink-muted hover:border-root/45 hover:text-ink'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Energy Level */}
          <div className="border-t border-rule pt-7">
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="energy-slider" className="text-[13px] font-medium text-ink">
                2. Overall Energy & Nervous System
              </label>
              <span className="font-mono text-[15px] text-root tabular-nums">
                {energy} / 10
              </span>
            </div>
            <input
              id="energy-slider"
              type="range"
              min={1}
              max={10}
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
              className="ritual-slider mt-5"
            />
            <p className="mt-3 text-[13px] text-ink-muted">
              {getEnergyLabel(energy)}
            </p>
          </div>

          {/* Five-Element Balance Sliders */}
          <div className="border-t border-rule pt-7">
            <p className="text-[13px] font-medium text-ink">
              3. Five-Element Balance (1 to 5)
            </p>
            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {ELEMENT_META.map((el) => (
                <div key={el.key}>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor={`el-${el.key}`}
                      className="text-[13.5px] font-medium text-ink"
                    >
                      {el.label}
                    </label>
                    <span className="font-mono text-[12.5px] text-ink-soft tabular-nums">
                      {elementBalance[el.key]} / 5
                    </span>
                  </div>
                  <p className="text-[12px] text-ink-soft">{el.cue}</p>
                  <input
                    id={`el-${el.key}`}
                    type="range"
                    min={1}
                    max={5}
                    value={elementBalance[el.key]}
                    onChange={(e) =>
                      setElementBalance((prev) => ({
                        ...prev,
                        [el.key]: Number(e.target.value),
                      }))
                    }
                    className="ritual-slider mt-3"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Gentle Prompts */}
          <div className="space-y-5 border-t border-rule pt-7">
            <div>
              <label
                htmlFor="body-need"
                className="mb-1.5 block text-[13px] font-medium text-ink"
              >
                4. What does my body need right now?
              </label>
              <input
                id="body-need"
                type="text"
                value={bodyNeed}
                onChange={(e) => setBodyNeed(e.target.value)}
                placeholder="Warm food, fresh air, gentle stretching, an early night..."
                maxLength={240}
                className="min-h-[46px] w-full rounded-sm border border-rule bg-canvas/55 px-4 text-[14.5px] text-ink placeholder:text-ink-soft/80 focus:border-root focus:bg-paper focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gentle-step"
                className="mb-1.5 block text-[13px] font-medium text-ink"
              >
                5. One gentle step for today
              </label>
              <input
                id="gentle-step"
                type="text"
                value={gentleStep}
                onChange={(e) => setGentleStep(e.target.value)}
                placeholder="Say no to one draining plan, take a ten-minute walk..."
                maxLength={240}
                className="min-h-[46px] w-full rounded-sm border border-rule bg-canvas/55 px-4 text-[14.5px] text-ink placeholder:text-ink-soft/80 focus:border-root focus:bg-paper focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="submit"
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-sm bg-root px-6 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-root-deep"
            >
              <Check className="h-4 w-4" strokeWidth={1.8} />
              <span>Save Check-In</span>
            </button>
            {justSaved && (
              <span className="text-[13px] text-root">
                Saved privately to your history.
              </span>
            )}
          </div>
        </form>

        {/* Right Live Five-Element Compass & History */}
        <aside className="space-y-8 lg:col-span-5">
          <div className="rounded-sm border border-rule bg-paper p-7">
            <p className="text-[12.5px] text-ink-soft">
              Live Snapshot
            </p>
            <h2 className="mt-1 font-serif text-[25px] font-medium text-ink">
              Five-Element Compass
            </h2>
            <div className="mt-4">
              <ElementalPentagon
                current={elementBalance}
                average={averageBalance}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-5 text-[12px] text-ink-soft">
              <span>Solid mauve · Current check-in</span>
              {averageBalance && <span>Dashed mist · Your average</span>}
            </div>
          </div>

          {/* Saved History */}
          <div>
            <div className="flex items-baseline justify-between border-b border-rule pb-3">
              <h2 className="font-serif text-[24px] font-medium text-ink">
                Recent Check-Ins
              </h2>
              <span className="font-mono text-[12px] text-ink-soft tabular-nums">
                {checkIns.length} saved
              </span>
            </div>

            {checkIns.length === 0 ? (
              <p className="py-6 font-serif text-[17px] italic text-ink-soft">
                Your saved check-ins will appear here as a gentle mirror of your energetic seasons.
              </p>
            ) : (
              <div className="divide-y divide-rule">
                {checkIns.slice(0, 8).map((entry) => (
                  <div key={entry.id} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-soft">
                          <span className="font-medium text-ink">
                            {formatRelativeDay(entry.dateKey)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatTime(entry.createdAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Energy {entry.energy}/10
                          </span>
                        </div>
                        {entry.emotions.length > 0 && (
                          <p className="text-[13.5px] text-ink-muted">
                            {entry.emotions.join(' · ')}
                          </p>
                        )}
                        {(entry.bodyNeed || entry.gentleStep) && (
                          <p className="font-serif text-[16px] leading-relaxed italic text-ink">
                            {entry.bodyNeed && `Need: ${entry.bodyNeed}`}
                            {entry.bodyNeed && entry.gentleStep ? ' — ' : ''}
                            {entry.gentleStep && `Step: ${entry.gentleStep}`}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCheckIn(entry.id)}
                        aria-label="Delete check-in"
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-soft hover:bg-mist hover:text-[#7D362B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
