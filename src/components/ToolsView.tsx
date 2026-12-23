import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { SOMATIC_COMPASS_COPY } from '../data/journalData';
import type {
  GoalCategoryKey,
  GoalStatus,
  ToolKey,
  WheelCategoryKey,
  WorkbookToolsData,
} from '../types';
import { formatTime, hasWorkbookToolContent } from '../utils/storage';

interface ToolsViewProps {
  tools: WorkbookToolsData;
  activeTool: ToolKey;
  onSelectTool: (tool: ToolKey) => void;
  onUpdateTools: (next: WorkbookToolsData) => void;
  embedded?: boolean;
}

const TOOL_TABS: { id: ToolKey; label: string; pages: string }[] = [
  { id: 'somatic', label: 'Somatic Compass', pages: 'pp. 2–3' },
  { id: 'wheel', label: 'Wheel of Life', pages: 'pp. 12–15' },
  { id: 'selfcare', label: 'Self-Care Plan', pages: 'p. 10' },
  { id: 'manifestation', label: 'Manifestation', pages: 'p. 24' },
  { id: 'goals', label: 'My Goals', pages: 'p. 29' },
  { id: 'venn', label: 'Venn & Quadrant', pages: 'pp. 16–17' },
  { id: 'mandala', label: 'Mandala', pages: 'p. 25' },
];

const WHEEL_CATEGORIES: { key: WheelCategoryKey; label: string; color: string }[] = [
  { key: 'personalGrowth', label: 'Personal Growth', color: '#8A5A60' },
  { key: 'health', label: 'Health', color: '#8F6A52' },
  { key: 'friends', label: 'Friends', color: '#A38B6D' },
  { key: 'relationships', label: 'Relationships', color: '#9E736E' },
  { key: 'recreation', label: 'Recreation', color: '#7D8594' },
  { key: 'spirituality', label: 'Spirituality', color: '#6E474C' },
  { key: 'career', label: 'Career', color: '#7D8594' },
  { key: 'finance', label: 'Finance', color: '#876E48' },
];

const GOAL_CATEGORIES: { key: GoalCategoryKey; label: string }[] = [
  { key: 'professional', label: 'Professional' },
  { key: 'personal', label: 'Personal' },
  { key: 'health', label: 'Health' },
  { key: 'financial', label: 'Financial' },
  { key: 'love', label: 'Love' },
  { key: 'passion', label: 'Passion' },
];

const GOAL_STATUSES: { id: GoalStatus; label: string }[] = [
  { id: 'to-start', label: 'To Start' },
  { id: 'ok', label: 'Ok' },
  { id: 'delay', label: 'Delay' },
  { id: 'stuck', label: 'Stuck' },
  { id: 'cancel', label: 'Cancel' },
];

const MANDALA_SWATCHES = [
  { label: 'Alabaster', hex: '#FDFCFB' },
  { label: 'Dusty Mauve', hex: '#8A5A60' },
  { label: 'Deep Earth', hex: '#2B2320' },
  { label: 'Mist Slate', hex: '#7D8594' },
  { label: 'Deep Amethyst', hex: '#7C6BA8' },
  { label: 'Soft Violet', hex: '#A493C9' },
  { label: 'Starlight Blue', hex: '#6893B5' },
  { label: 'Emerald Leaf', hex: '#5D997E' },
  { label: 'Amber Flame', hex: '#D49257' },
  { label: 'Ruby Root', hex: '#B85D60' },
];

function WheelRadialSvg({
  ratings,
}: {
  ratings: Record<WheelCategoryKey, number>;
}) {
  const cx = 170;
  const cy = 170;
  const maxR = 112;
  const count = WHEEL_CATEGORIES.length;

  const wedgePath = (idx: number, radius: number) => {
    const startAngle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const endAngle = -Math.PI / 2 + ((idx + 1) * 2 * Math.PI) / count;
    const x1 = cx + Math.cos(startAngle) * radius;
    const y1 = cy + Math.sin(startAngle) * radius;
    const x2 = cx + Math.cos(endAngle) * radius;
    const y2 = cy + Math.sin(endAngle) * radius;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`;
  };

  return (
    <svg
      viewBox="0 0 340 340"
      className="mx-auto h-[300px] w-full max-w-[330px]"
      role="img"
      aria-label="Interactive eight-slice Wheel of Life diagram"
    >
      {/* Concentric rating rings */}
      {[2, 4, 6, 8, 10].map((lvl) => (
        <circle
          key={lvl}
          cx={cx}
          cy={cy}
          r={(lvl / 10) * maxR}
          fill="none"
          stroke="#DDD4CD"
          strokeWidth="0.9"
        />
      ))}

      {/* Filled rating wedges */}
      {WHEEL_CATEGORIES.map((cat, idx) => {
        const val = Math.max(1, Math.min(10, ratings[cat.key] || 5));
        const r = (val / 10) * maxR;
        return (
          <path
            key={cat.key}
            d={wedgePath(idx, r)}
            fill={cat.color}
            fillOpacity="0.34"
            stroke={cat.color}
            strokeWidth="1.2"
          />
        );
      })}

      {/* Outer spoke dividers */}
      {WHEEL_CATEGORIES.map((cat, idx) => {
        const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
        const x = cx + Math.cos(angle) * maxR;
        const y = cy + Math.sin(angle) * maxR;
        return (
          <line
            key={`${cat.key}-spoke`}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            stroke="#C4B8B0"
            strokeWidth="0.9"
          />
        );
      })}

      {/* Labels */}
      {WHEEL_CATEGORIES.map((cat, idx) => {
        const midAngle = -Math.PI / 2 + ((idx + 0.5) * 2 * Math.PI) / count;
        const lx = cx + Math.cos(midAngle) * (maxR + 30);
        const ly = cy + Math.sin(midAngle) * (maxR + 30);
        const anchor =
          Math.abs(Math.cos(midAngle)) < 0.25
            ? 'middle'
            : Math.cos(midAngle) > 0
            ? 'start'
            : 'end';
        const dx =
          Math.abs(Math.cos(midAngle)) < 0.25
            ? 0
            : Math.cos(midAngle) > 0
            ? -8
            : 8;
        return (
          <text
            key={`${cat.key}-label`}
            x={lx + dx}
            y={ly}
            textAnchor={anchor}
            dominantBaseline="middle"
            className="fill-[#5C504A] text-[10.5px] font-medium"
          >
            {cat.label} ({ratings[cat.key]})
          </text>
        );
      })}
    </svg>
  );
}

function InteractiveMandala({
  colors,
  activeHex,
  onPaint,
}: {
  colors: Record<string, string>;
  activeHex: string;
  onPaint: (partId: string) => void;
}) {
  const cx = 160;
  const cy = 160;
  const petalAngles = Array.from({ length: 12 }, (_, i) => i * 30);
  const innerAngles = Array.from({ length: 8 }, (_, i) => i * 45);

  const fillFor = (id: string, fallback = '#FDFCFB') => colors[id] || fallback;

  return (
    <svg
      viewBox="0 0 320 320"
      className="mx-auto h-[310px] w-full max-w-[330px] select-none"
      role="img"
      aria-label="Color Me Mandala interactive coloring page"
    >
      {/* Outer ring */}
      <circle
        cx={cx}
        cy={cy}
        r="142"
        fill={fillFor('outer-ring', '#F6F3F1')}
        stroke="#7D6E66"
        strokeWidth="1.15"
        className="cursor-pointer transition-colors"
        onClick={() => onPaint('outer-ring')}
      />
      <circle
        cx={cx}
        cy={cy}
        r="122"
        fill={fillFor('mid-halo', '#FDFCFB')}
        stroke="#7D6E66"
        strokeWidth="1"
        className="cursor-pointer transition-colors"
        onClick={() => onPaint('mid-halo')}
      />

      {/* 12 Outer lotus petals */}
      {petalAngles.map((deg) => {
        const id = `outer-petal-${deg}`;
        return (
          <g key={id} transform={`rotate(${deg} ${cx} ${cy})`}>
            <path
              d="M 160 40 C 176 62 178 88 160 112 C 142 88 144 62 160 40 Z"
              fill={fillFor(id)}
              stroke="#5C504A"
              strokeWidth="1"
              className="cursor-pointer transition-colors hover:opacity-85"
              onClick={() => onPaint(id)}
            />
          </g>
        );
      })}

      {/* 12 Outer diamonds */}
      {petalAngles.map((deg) => {
        const id = `diamond-${deg}`;
        return (
          <g key={id} transform={`rotate(${deg + 15} ${cx} ${cy})`}>
            <path
              d="M 160 66 L 170 86 L 160 104 L 150 86 Z"
              fill={fillFor(id, '#ECE6E2')}
              stroke="#5C504A"
              strokeWidth="0.9"
              className="cursor-pointer transition-colors hover:opacity-85"
              onClick={() => onPaint(id)}
            />
          </g>
        );
      })}

      {/* Inner circle base */}
      <circle
        cx={cx}
        cy={cy}
        r="58"
        fill={fillFor('inner-ring', '#FDFCFB')}
        stroke="#5C504A"
        strokeWidth="1.1"
        className="cursor-pointer transition-colors"
        onClick={() => onPaint('inner-ring')}
      />

      {/* 8 Inner petals */}
      {innerAngles.map((deg) => {
        const id = `inner-petal-${deg}`;
        return (
          <g key={id} transform={`rotate(${deg} ${cx} ${cy})`}>
            <path
              d="M 160 106 C 172 122 172 138 160 150 C 148 138 148 122 160 106 Z"
              fill={fillFor(id)}
              stroke="#5C504A"
              strokeWidth="1"
              className="cursor-pointer transition-colors hover:opacity-85"
              onClick={() => onPaint(id)}
            />
          </g>
        );
      })}

      {/* Center core */}
      <circle
        cx={cx}
        cy={cy}
        r="19"
        fill={fillFor('core', activeHex === '#FDFCFB' ? '#ECE6E2' : '#ECE6E2')}
        stroke="#8A5A60"
        strokeWidth="1.1"
        className="cursor-pointer transition-colors"
        onClick={() => onPaint('core')}
      />
      <circle
        cx={cx}
        cy={cy}
        r="7"
        fill={fillFor('seed', '#8A5A60')}
        stroke="#2B2320"
        strokeWidth="0.8"
        className="cursor-pointer transition-colors"
        onClick={() => onPaint('seed')}
      />
    </svg>
  );
}

export function ToolsView({
  tools,
  activeTool,
  onSelectTool,
  onUpdateTools,
  embedded = false,
}: ToolsViewProps) {
  const [selectedHex, setSelectedHex] = useState(MANDALA_SWATCHES[1].hex);

  const now = () => new Date().toISOString();

  const toggleSomaticCheck = (field: 'noChecks' | 'yesChecks', item: string) => {
    const cur = tools.somaticCompass[field];
    const next = cur.includes(item)
      ? cur.filter((x) => x !== item)
      : [...cur, item];
    onUpdateTools({
      ...tools,
      somaticCompass: {
        ...tools.somaticCompass,
        [field]: next,
        updatedAt: now(),
      },
    });
  };

  return (
    <div className={embedded ? 'tab-fade space-y-6' : 'tab-fade space-y-10 pb-8'}>
      {!embedded && (
        <div className="border-b border-rule pb-6">
          <p className="text-[12.5px] text-ink-soft">
            Interactive Worksheets from Your 46-Page Workbook
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] font-medium text-ink">
            Workbook Tools &amp; Maps
          </h1>
          <p className="mt-3 max-w-[66ch] text-[15px] leading-relaxed text-ink-muted">
            Every fillable chart, compass, planner, and coloring page from your Canva workbook—auto-saved privately in this browser.
          </p>

          {/* Horizontal Tool Selector */}
          <div className="mt-6 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {TOOL_TABS.map((tab) => {
              const active = activeTool === tab.id;
              const mapKey: Record<ToolKey, keyof WorkbookToolsData> = {
                somatic: 'somaticCompass',
                wheel: 'wheelOfLife',
                selfcare: 'selfCarePlan',
                manifestation: 'manifestation',
                goals: 'myGoals',
                venn: 'venn',
                mandala: 'mandalaColors',
              };
              const started = hasWorkbookToolContent(tools, mapKey[tab.id]);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTool(tab.id)}
                  className={`min-h-[40px] shrink-0 cursor-pointer rounded-sm border px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-root bg-root text-white'
                      : 'border-rule bg-paper text-ink-muted hover:border-root/45 hover:text-ink'
                  }`}
                >
                  <span>{tab.label}</span>
                  {started && !active && (
                    <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-root/70 align-middle" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 1. SOMATIC COMPASS (pp. 2-3) */}
      {activeTool === 'somatic' && (
        <section className="space-y-8 rounded-sm border border-rule bg-paper p-6 sm:p-9 md:p-11">
          <div className="max-w-[68ch]">
            <p className="font-mono text-[11.5px] text-ink-soft">
              Workbook pp. 2–3 · Core Exercise
            </p>
            <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
              {SOMATIC_COMPASS_COPY.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
              <strong className="font-medium text-ink">Purpose:</strong>{' '}
              {SOMATIC_COMPASS_COPY.purpose}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* NO SIGNATURE */}
            <div className="space-y-5 rounded-sm border border-rule bg-canvas/55 p-6">
              <div>
                <p className="text-[12px] font-medium text-root">
                  The &ldquo;No&rdquo; Signature
                </p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                  {SOMATIC_COMPASS_COPY.noPrompt}
                </p>
              </div>
              <div className="space-y-2.5">
                {SOMATIC_COMPASS_COPY.noOptions.map((opt) => {
                  const checked = tools.somaticCompass.noChecks.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleSomaticCheck('noChecks', opt)}
                      className="flex min-h-[42px] w-full cursor-pointer items-center gap-3 text-left text-[14px] text-ink"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                          checked
                            ? 'border-root bg-root text-white'
                            : 'border-rule-strong bg-paper'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.2} />}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              <div className="space-y-3 border-t border-rule pt-4">
                <input
                  type="text"
                  value={tools.somaticCompass.noOther}
                  onChange={(e) =>
                    onUpdateTools({
                      ...tools,
                      somaticCompass: {
                        ...tools.somaticCompass,
                        noOther: e.target.value,
                        updatedAt: now(),
                      },
                    })
                  }
                  placeholder="Other physical sensation..."
                  className="min-h-[42px] w-full rounded-sm border border-rule bg-paper px-3.5 text-[14px] text-ink placeholder:text-ink-soft/80 focus:border-root focus:outline-none"
                />
                <input
                  type="text"
                  value={tools.somaticCompass.noKeyword}
                  onChange={(e) =>
                    onUpdateTools({
                      ...tools,
                      somaticCompass: {
                        ...tools.somaticCompass,
                        noKeyword: e.target.value,
                        updatedAt: now(),
                      },
                    })
                  }
                  placeholder='One keyword for my "No" (e.g., Heavy, Tight, Closed)'
                  className="min-h-[42px] w-full rounded-sm border border-rule bg-paper px-3.5 text-[14px] text-ink placeholder:text-ink-soft/80 focus:border-root focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={tools.somaticCompass.noFeelsLike}
                  onChange={(e) =>
                    onUpdateTools({
                      ...tools,
                      somaticCompass: {
                        ...tools.somaticCompass,
                        noFeelsLike: e.target.value,
                        updatedAt: now(),
                      },
                    })
                  }
                  placeholder='My body&rsquo;s "No" feels like...'
                  className="w-full rounded-sm border border-rule bg-paper px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-soft/80 focus:border-root focus:outline-none"
                />
              </div>
            </div>

            {/* YES SIGNATURE */}
            <div className="space-y-5 rounded-sm border border-rule bg-canvas/55 p-6">
              <div>
                <p className="text-[12px] font-medium text-root">
                  The &ldquo;Yes&rdquo; Signature
                </p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                  {SOMATIC_COMPASS_COPY.yesPrompt}
                </p>
              </div>
              <div className="space-y-2.5">
                {SOMATIC_COMPASS_COPY.yesOptions.map((opt) => {
                  const checked = tools.somaticCompass.yesChecks.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleSomaticCheck('yesChecks', opt)}
                      className="flex min-h-[42px] w-full cursor-pointer items-center gap-3 text-left text-[14px] text-ink"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                          checked
                            ? 'border-root bg-root text-white'
                            : 'border-rule-strong bg-paper'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.2} />}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              <div className="space-y-3 border-t border-rule pt-4">
                <input
                  type="text"
                  value={tools.somaticCompass.yesOther}
                  onChange={(e) =>
                    onUpdateTools({
                      ...tools,
                      somaticCompass: {
                        ...tools.somaticCompass,
                        yesOther: e.target.value,
                        updatedAt: now(),
                      },
                    })
                  }
                  placeholder="Other physical sensation..."
                  className="min-h-[42px] w-full rounded-sm border border-rule bg-paper px-3.5 text-[14px] text-ink placeholder:text-ink-soft/80 focus:border-root focus:outline-none"
                />
                <input
                  type="text"
                  value={tools.somaticCompass.yesKeyword}
                  onChange={(e) =>
                    onUpdateTools({
                      ...tools,
                      somaticCompass: {
                        ...tools.somaticCompass,
                        yesKeyword: e.target.value,
                        updatedAt: now(),
                      },
                    })
                  }
                  placeholder='One keyword for my "Yes" (e.g., Bright, Light, Open, Warm)'
                  className="min-h-[42px] w-full rounded-sm border border-rule bg-paper px-3.5 text-[14px] text-ink placeholder:text-ink-soft/80 focus:border-root focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-sm border border-rule bg-canvas/70 p-6">
            <blockquote className="font-serif text-[23px] leading-[1.35] italic text-ink">
              &ldquo;{SOMATIC_COMPASS_COPY.ruleQuote}&rdquo;
            </blockquote>
            <p className="max-w-[70ch] text-[14.5px] leading-relaxed text-ink-muted">
              <strong className="font-medium text-ink">Integration Lab Work:</strong>{' '}
              {SOMATIC_COMPASS_COPY.labWork}
            </p>
            <textarea
              rows={2}
              value={tools.somaticCompass.labNote}
              onChange={(e) =>
                onUpdateTools({
                  ...tools,
                  somaticCompass: {
                    ...tools.somaticCompass,
                    labNote: e.target.value,
                    updatedAt: now(),
                  },
                })
              }
              placeholder="Record one moment today when you paused for 10 seconds and listened to your body..."
              className="w-full rounded-sm border border-rule bg-paper px-4 py-3 text-[14.5px] text-ink placeholder:text-ink-soft/80 focus:border-root focus:outline-none"
            />
            {tools.somaticCompass.updatedAt && (
              <p className="text-[12px] text-ink-soft">
                Saved locally · {formatTime(tools.somaticCompass.updatedAt)}
              </p>
            )}
          </div>
        </section>
      )}

      {/* 2. WHEEL OF LIFE (pp. 12-15) */}
      {activeTool === 'wheel' && (
        <section className="space-y-9 rounded-sm border border-rule bg-paper p-6 sm:p-9 md:p-11">
          <div className="max-w-[68ch]">
            <p className="font-mono text-[11.5px] text-ink-soft">
              Workbook pp. 12–15 · Suggested Instructions + Core Wheel Categories
            </p>
            <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
              Wheel of Life
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">
              Rate how supported and fulfilled each area of life feels right now from 1 (depleted) to 10 (thriving). Notice the overall shape without judgment—it simply shows where energy asks for gentle tending.
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
              {WHEEL_CATEGORIES.map((cat) => (
                <div key={cat.key} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor={`wheel-${cat.key}`}
                      className="text-[13.5px] font-medium text-ink"
                    >
                      {cat.label}
                    </label>
                    <span className="font-mono text-[13px] text-root tabular-nums">
                      {tools.wheelOfLife.ratings[cat.key]}/10
                    </span>
                  </div>
                  <input
                    id={`wheel-${cat.key}`}
                    type="range"
                    min={1}
                    max={10}
                    value={tools.wheelOfLife.ratings[cat.key]}
                    onChange={(e) =>
                      onUpdateTools({
                        ...tools,
                        wheelOfLife: {
                          ...tools.wheelOfLife,
                          ratings: {
                            ...tools.wheelOfLife.ratings,
                            [cat.key]: Number(e.target.value),
                          },
                          updatedAt: now(),
                        },
                      })
                    }
                    className="ritual-slider"
                  />
                </div>
              ))}
            </div>

            <div className="rounded-sm border border-rule bg-canvas/55 p-6 lg:col-span-6">
              <WheelRadialSvg ratings={tools.wheelOfLife.ratings} />
            </div>
          </div>

          {/* Assessment Questions */}
          <div className="grid grid-cols-1 gap-5 border-t border-rule pt-7 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-ink">
                1. Which area feels strongest right now?
              </label>
              <textarea
                rows={3}
                value={tools.wheelOfLife.assessmentMost}
                onChange={(e) =>
                  onUpdateTools({
                    ...tools,
                    wheelOfLife: {
                      ...tools.wheelOfLife,
                      assessmentMost: e.target.value,
                      updatedAt: now(),
                    },
                  })
                }
                placeholder="Notice what is already working..."
                className="w-full rounded-sm border border-rule bg-canvas/55 p-3 text-[14px] text-ink focus:border-root focus:bg-paper focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-ink">
                2. Which area feels lowest or craving attention?
              </label>
              <textarea
                rows={3}
                value={tools.wheelOfLife.assessmentLowest}
                onChange={(e) =>
                  onUpdateTools({
                    ...tools,
                    wheelOfLife: {
                      ...tools.wheelOfLife,
                      assessmentLowest: e.target.value,
                      updatedAt: now(),
                    },
                  })
                }
                placeholder="Name it honestly without shame..."
                className="w-full rounded-sm border border-rule bg-canvas/55 p-3 text-[14px] text-ink focus:border-root focus:bg-paper focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-ink">
                3. What one small shift would help balance the wheel?
              </label>
              <textarea
                rows={3}
                value={tools.wheelOfLife.assessmentAction}
                onChange={(e) =>
                  onUpdateTools({
                    ...tools,
                    wheelOfLife: {
                      ...tools.wheelOfLife,
                      assessmentAction: e.target.value,
                      updatedAt: now(),
                    },
                  })
                }
                placeholder="Keep it kind and doable..."
                className="w-full rounded-sm border border-rule bg-canvas/55 p-3 text-[14px] text-ink focus:border-root focus:bg-paper focus:outline-none"
              />
            </div>
          </div>

          {/* 8 Category To-Do Boxes */}
          <div className="border-t border-rule pt-7">
            <h3 className="font-serif text-[24px] font-medium text-ink">
              Category To-Do Notes
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WHEEL_CATEGORIES.map((cat) => (
                <div key={`todo-${cat.key}`} className="space-y-1.5">
                  <label className="block text-[12px] font-medium text-ink-muted">
                    {cat.label}
                  </label>
                  <textarea
                    rows={2}
                    value={tools.wheelOfLife.todos[cat.key]}
                    onChange={(e) =>
                      onUpdateTools({
                        ...tools,
                        wheelOfLife: {
                          ...tools.wheelOfLife,
                          todos: {
                            ...tools.wheelOfLife.todos,
                            [cat.key]: e.target.value,
                          },
                          updatedAt: now(),
                        },
                      })
                    }
                    placeholder="One gentle action..."
                    className="w-full rounded-sm border border-rule bg-canvas/55 p-2.5 text-[13.5px] text-ink focus:border-root focus:bg-paper focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. SELF-CARE PLAN (p. 10) */}
      {activeTool === 'selfcare' && (
        <section className="space-y-8 rounded-sm border border-rule bg-paper p-6 sm:p-9 md:p-11">
          <div className="max-w-[65ch]">
            <p className="font-mono text-[11.5px] text-ink-soft">
              Workbook p. 10 · Root Companion Worksheet
            </p>
            <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
              My Self-Care Plan
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">
              List ten grounding practices that genuinely restore your body, mind, and nervous system—then choose one Daily Goal and one Monthly Goal.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {tools.selfCarePlan.practices.map((val, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <span className="w-6 shrink-0 font-mono text-[12px] text-brass tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => {
                    const next = [...tools.selfCarePlan.practices];
                    next[idx] = e.target.value;
                    onUpdateTools({
                      ...tools,
                      selfCarePlan: {
                        ...tools.selfCarePlan,
                        practices: next,
                        updatedAt: now(),
                      },
                    });
                  }}
                  placeholder={`Restorative practice ${idx + 1}...`}
                  className="min-h-[44px] flex-1 border-b border-rule-strong bg-transparent px-1 text-[15px] text-ink placeholder:text-ink-soft/75 focus:border-root focus:outline-none"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-rule pt-7 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-root">
                Daily Self-Care Goal
              </label>
              <textarea
                rows={3}
                value={tools.selfCarePlan.dailyGoal}
                onChange={(e) =>
                  onUpdateTools({
                    ...tools,
                    selfCarePlan: {
                      ...tools.selfCarePlan,
                      dailyGoal: e.target.value,
                      updatedAt: now(),
                    },
                  })
                }
                placeholder="One small rhythm I honor every day..."
                className="w-full rounded-sm border border-rule bg-canvas/55 p-3.5 text-[14.5px] text-ink focus:border-root focus:bg-paper focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-root">
                Monthly Self-Care Goal
              </label>
              <textarea
                rows={3}
                value={tools.selfCarePlan.monthlyGoal}
                onChange={(e) =>
                  onUpdateTools({
                    ...tools,
                    selfCarePlan: {
                      ...tools.selfCarePlan,
                      monthlyGoal: e.target.value,
                      updatedAt: now(),
                    },
                  })
                }
                placeholder="One deeper reset I gift myself each month..."
                className="w-full rounded-sm border border-rule bg-canvas/55 p-3.5 text-[14.5px] text-ink focus:border-root focus:bg-paper focus:outline-none"
              />
            </div>
          </div>
        </section>
      )}

      {/* 4. MANIFESTATION PLANNER (p. 24) */}
      {activeTool === 'manifestation' && (
        <section className="space-y-8 rounded-sm border border-rule bg-paper p-6 sm:p-9 md:p-11">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
            <div>
              <p className="font-mono text-[11.5px] text-ink-soft">
                Workbook p. 24 · Sacral Companion Worksheet
              </p>
              <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
                Manifestation Planner
              </h2>
            </div>
            <div>
              <label className="mr-2 text-[12px] text-ink-soft">Date</label>
              <input
                type="date"
                value={tools.manifestation.date}
                onChange={(e) =>
                  onUpdateTools({
                    ...tools,
                    manifestation: {
                      ...tools.manifestation,
                      date: e.target.value,
                      updatedAt: now(),
                    },
                  })
                }
                className="rounded-sm border border-rule bg-canvas px-3 py-1.5 text-[13px] text-ink focus:border-root focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-sm border border-rule bg-canvas/55 p-6 text-center">
            <label className="block font-serif text-[22px] italic text-ink">
              I want to manifest...
            </label>
            <textarea
              rows={2}
              value={tools.manifestation.intent}
              onChange={(e) =>
                onUpdateTools({
                  ...tools,
                  manifestation: {
                    ...tools.manifestation,
                    intent: e.target.value,
                    updatedAt: now(),
                  },
                })
              }
              placeholder="Write your clear intention in present tense..."
              className="mx-auto mt-3 max-w-[60ch] w-full resize-none border-b border-rule-strong bg-transparent p-2 text-center font-serif text-[20px] text-ink placeholder:italic placeholder:text-ink-soft/75 focus:border-root focus:outline-none"
            />
          </div>

          {/* Visualization Trio */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {(
              [
                { key: 'see', label: 'Visualization · I See' },
                { key: 'have', label: 'Visualization · I Have' },
                { key: 'feel', label: 'Visualization · I Feel' },
              ] as const
            ).map((item) => (
              <div key={item.key} className="space-y-1.5">
                <label className="block text-[12.5px] font-medium text-ink-muted">
                  {item.label}
                </label>
                <textarea
                  rows={3}
                  value={tools.manifestation[item.key]}
                  onChange={(e) =>
                    onUpdateTools({
                      ...tools,
                      manifestation: {
                        ...tools.manifestation,
                        [item.key]: e.target.value,
                        updatedAt: now(),
                      },
                    })
                  }
                  placeholder="Describe vividly..."
                  className="w-full rounded-sm border border-rule bg-canvas/55 p-3 text-[14px] text-ink focus:border-root focus:bg-paper focus:outline-none"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-ink">
                Limiting Belief to Release
              </label>
              <textarea
                rows={3}
                value={tools.manifestation.limitingBelief}
                onChange={(e) =>
                  onUpdateTools({
                    ...tools,
                    manifestation: {
                      ...tools.manifestation,
                      limitingBelief: e.target.value,
                      updatedAt: now(),
                    },
                  })
                }
                placeholder="The old story I am gently laying down..."
                className="w-full rounded-sm border border-rule bg-canvas/55 p-3.5 text-[14.5px] text-ink focus:border-root focus:bg-paper focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-ink">
                Daily Affirmation
              </label>
              <textarea
                rows={3}
                value={tools.manifestation.affirmation}
                onChange={(e) =>
                  onUpdateTools({
                    ...tools,
                    manifestation: {
                      ...tools.manifestation,
                      affirmation: e.target.value,
                      updatedAt: now(),
                    },
                  })
                }
                placeholder="My grounding truth to repeat each morning..."
                className="w-full rounded-sm border border-rule bg-canvas/55 p-3.5 font-serif text-[18px] italic text-ink focus:border-root focus:bg-paper focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 border-t border-rule pt-7 md:grid-cols-12">
            <div className="space-y-4 md:col-span-6">
              <label className="block text-[13px] font-medium text-ink">
                Action Plan
              </label>
              <textarea
                rows={5}
                value={tools.manifestation.actionPlan}
                onChange={(e) =>
                  onUpdateTools({
                    ...tools,
                    manifestation: {
                      ...tools.manifestation,
                      actionPlan: e.target.value,
                      updatedAt: now(),
                    },
                  })
                }
                placeholder="Grounded steps that meet Spirit halfway..."
                className="w-full rounded-sm border border-rule bg-canvas/55 p-3.5 text-[14.5px] text-ink focus:border-root focus:bg-paper focus:outline-none"
              />
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-ink">
                  I Love
                </label>
                <textarea
                  rows={2}
                  value={tools.manifestation.love}
                  onChange={(e) =>
                    onUpdateTools({
                      ...tools,
                      manifestation: {
                        ...tools.manifestation,
                        love: e.target.value,
                        updatedAt: now(),
                      },
                    })
                  }
                  placeholder="Gratitude and things I already love right now..."
                  className="w-full rounded-sm border border-rule bg-canvas/55 p-3 text-[14px] text-ink focus:border-root focus:bg-paper focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-6">
              <p className="mb-3 text-[13px] font-medium text-ink">
                To-Do List (7 Aligned Steps)
              </p>
              <div className="space-y-2.5">
                {tools.manifestation.todos.map((todo, idx) => (
                  <div key={todo.id} className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const next = tools.manifestation.todos.map((t) =>
                          t.id === todo.id ? { ...t, done: !t.done } : t
                        );
                        onUpdateTools({
                          ...tools,
                          manifestation: {
                            ...tools.manifestation,
                            todos: next,
                            updatedAt: now(),
                          },
                        });
                      }}
                      aria-label={`Toggle step ${idx + 1}`}
                      className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors ${
                        todo.done
                          ? 'border-root bg-root text-white'
                          : 'border-rule-strong bg-paper'
                      }`}
                    >
                      {todo.done && <Check className="h-3.5 w-3.5" strokeWidth={2.2} />}
                    </button>
                    <input
                      type="text"
                      value={todo.text}
                      onChange={(e) => {
                        const next = tools.manifestation.todos.map((t) =>
                          t.id === todo.id ? { ...t, text: e.target.value } : t
                        );
                        onUpdateTools({
                          ...tools,
                          manifestation: {
                            ...tools.manifestation,
                            todos: next,
                            updatedAt: now(),
                          },
                        });
                      }}
                      placeholder={`Step ${idx + 1}...`}
                      className={`min-h-[38px] flex-1 border-b border-rule bg-transparent px-1 text-[14px] focus:border-root focus:outline-none ${
                        todo.done ? 'text-ink-soft line-through' : 'text-ink'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. MY GOALS (p. 29) */}
      {activeTool === 'goals' && (
        <section className="space-y-8 rounded-sm border border-rule bg-paper p-6 sm:p-9 md:p-11">
          <div className="max-w-[65ch]">
            <p className="font-mono text-[11.5px] text-ink-soft">
              Workbook p. 29 · Solar Plexus Companion Worksheet
            </p>
            <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
              My Goals
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">
              Track intentions across six life pillars using your workbook key: To Start, Ok, Delay, Stuck, or Cancel.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {GOAL_CATEGORIES.map((cat) => (
              <div
                key={cat.key}
                className="space-y-3 rounded-sm border border-rule bg-canvas/55 p-5"
              >
                <h3 className="font-serif text-[22px] font-medium text-ink">
                  {cat.label}
                </h3>
                <div className="space-y-2.5">
                  {tools.myGoals.categories[cat.key].map((item, idx) => (
                    <div key={item.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.text}
                        onChange={(e) => {
                          const list = tools.myGoals.categories[cat.key].map((g) =>
                            g.id === item.id ? { ...g, text: e.target.value } : g
                          );
                          onUpdateTools({
                            ...tools,
                            myGoals: {
                              ...tools.myGoals,
                              categories: {
                                ...tools.myGoals.categories,
                                [cat.key]: list,
                              },
                              updatedAt: now(),
                            },
                          });
                        }}
                        placeholder={`Goal ${idx + 1}...`}
                        className="min-h-[38px] flex-1 border-b border-rule-strong bg-transparent px-1 text-[13.5px] text-ink focus:border-root focus:outline-none"
                      />
                      <select
                        value={item.status}
                        onChange={(e) => {
                          const list = tools.myGoals.categories[cat.key].map((g) =>
                            g.id === item.id
                              ? { ...g, status: e.target.value as GoalStatus }
                              : g
                          );
                          onUpdateTools({
                            ...tools,
                            myGoals: {
                              ...tools.myGoals,
                              categories: {
                                ...tools.myGoals.categories,
                                [cat.key]: list,
                              },
                              updatedAt: now(),
                            },
                          });
                        }}
                        aria-label={`${cat.label} goal ${idx + 1} status`}
                        className="min-h-[36px] rounded-sm border border-rule bg-paper px-2 text-[12px] text-ink-muted focus:border-root focus:outline-none"
                      >
                        {GOAL_STATUSES.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. VENN & QUADRANT (pp. 16-17) */}
      {activeTool === 'venn' && (
        <section className="space-y-12 rounded-sm border border-rule bg-paper p-6 sm:p-9 md:p-11">
          {/* Venn Diagram */}
          <div className="space-y-6">
            <div className="max-w-[65ch]">
              <p className="font-mono text-[11.5px] text-ink-soft">
                Workbook p. 17 · Suggested Instructions
              </p>
              <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
                Mind · Body · Soul Venn Diagram
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">
                Reflect on what nourishes your Soul, steadies your Mind, and supports your Body—then name where all three meet as the truest version of you.
              </p>
            </div>

            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <svg
                  viewBox="0 0 280 260"
                  className="mx-auto h-[250px] w-full max-w-[300px]"
                  role="img"
                  aria-label="Venn diagram of Soul, Mind, and Body overlapping at You"
                >
                  <circle cx="140" cy="96" r="68" fill="#8A5A60" fillOpacity="0.14" stroke="#8A5A60" strokeWidth="1.2" />
                  <circle cx="102" cy="162" r="68" fill="#7D8594" fillOpacity="0.14" stroke="#7D8594" strokeWidth="1.2" />
                  <circle cx="178" cy="162" r="68" fill="#A493C9" fillOpacity="0.14" stroke="#A493C9" strokeWidth="1.2" />
                  <text x="140" y="64" textAnchor="middle" className="fill-[#6E474C] font-serif text-[15px] font-medium">Soul</text>
                  <text x="72" y="182" textAnchor="middle" className="fill-[#4E586B] font-serif text-[15px] font-medium">Mind</text>
                  <text x="208" y="182" textAnchor="middle" className="fill-[#6E5A7A] font-serif text-[15px] font-medium">Body</text>
                  <text x="140" y="144" textAnchor="middle" className="fill-[#2B2320] font-serif text-[15px] italic font-medium">You</text>
                </svg>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {(
                  [
                    { key: 'soul', label: 'Soul (Intuition & Spirit)' },
                    { key: 'mind', label: 'Mind (Clarity & Beliefs)' },
                    { key: 'body', label: 'Body (Sensation & Rest)' },
                    { key: 'center', label: 'You (Where All Three Meet)' },
                  ] as const
                ).map((field) => (
                  <div key={field.key} className="space-y-1.5">
                    <label className="block text-[12.5px] font-medium text-ink-muted">
                      {field.label}
                    </label>
                    <textarea
                      rows={3}
                      value={tools.venn[field.key]}
                      onChange={(e) =>
                        onUpdateTools({
                          ...tools,
                          venn: {
                            ...tools.venn,
                            [field.key]: e.target.value,
                            updatedAt: now(),
                          },
                        })
                      }
                      placeholder="Write briefly and honestly..."
                      className="w-full rounded-sm border border-rule bg-canvas/55 p-3 text-[14px] text-ink focus:border-root focus:bg-paper focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quadrant Worksheet */}
          <div className="space-y-6 border-t border-rule pt-10">
            <div className="max-w-[65ch]">
              <p className="font-mono text-[11.5px] text-ink-soft">
                Workbook p. 16 · Suggested Instructions
              </p>
              <h2 className="mt-1.5 font-serif text-[30px] leading-[1.15] font-medium text-ink">
                Energy &amp; Joy Quadrant
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">
                Sort daily tasks and gifts by skill and enjoyment. Notice where you pour energy out of habit instead of genuine joy.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {(
                [
                  { key: 'goodLike', label: 'Good At + Like Doing' },
                  { key: 'badLike', label: 'Still Learning + Like Doing' },
                  { key: 'goodDislike', label: 'Good At + Dislike Doing' },
                  { key: 'badDislike', label: 'Not My Strength + Dislike Doing' },
                ] as const
              ).map((q) => (
                <div key={q.key} className="space-y-2">
                  <label className="block text-[13px] font-medium text-ink-muted">
                    {q.label}
                  </label>
                  <textarea
                    rows={4}
                    value={tools.quadrant[q.key]}
                    onChange={(e) =>
                      onUpdateTools({
                        ...tools,
                        quadrant: {
                          ...tools.quadrant,
                          [q.key]: e.target.value,
                          updatedAt: now(),
                        },
                      })
                    }
                    placeholder="List activities, roles, or habits..."
                    className="w-full rounded-sm border border-rule bg-canvas/55 p-3.5 text-[14px] text-ink focus:border-root focus:bg-paper focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. COLOR ME MANDALA (p. 25) */}
      {activeTool === 'mandala' && (
        <section className="space-y-8 rounded-sm border border-rule bg-paper p-6 sm:p-9 md:p-11">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
            <div className="max-w-[60ch]">
              <p className="font-mono text-[11.5px] text-ink-soft">
                Workbook p. 25 · Sacral Creative Pause
              </p>
              <h2 className="mt-1.5 font-serif text-[32px] leading-[1.15] font-medium text-ink">
                Color Me Mandala
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">
                Choose a pigment below and tap any petal, diamond, or ring to rest your mind in quiet color. Your pattern saves locally.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateTools({
                  ...tools,
                  mandalaColors: {},
                })
              }
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-sm border border-rule px-4 py-2 text-[12.5px] font-medium text-ink-muted hover:border-root/40 hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Clear Colors</span>
            </button>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <InteractiveMandala
                colors={tools.mandalaColors}
                activeHex={selectedHex}
                onPaint={(partId) =>
                  onUpdateTools({
                    ...tools,
                    mandalaColors: {
                      ...tools.mandalaColors,
                      [partId]: selectedHex,
                    },
                  })
                }
              />
            </div>

            <div className="space-y-4 lg:col-span-5">
              <p className="text-[12.5px] font-medium text-ink-muted">
                Elemental &amp; Chakra Palette
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {MANDALA_SWATCHES.map((sw) => {
                  const selected = selectedHex === sw.hex;
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setSelectedHex(sw.hex)}
                      className={`flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-sm border px-3 py-2 text-left text-[12.5px] transition-colors ${
                        selected
                          ? 'border-ink bg-canvas font-medium text-ink'
                          : 'border-rule bg-paper text-ink-muted hover:border-rule-strong'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-rule-strong"
                        style={{ backgroundColor: sw.hex }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{sw.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="pt-2 font-serif text-[17px] italic text-ink-soft">
                Notice which colors your hand reaches for without thinking.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
