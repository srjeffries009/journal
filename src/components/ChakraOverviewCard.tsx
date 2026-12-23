import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Edit3 } from 'lucide-react';
import type { JournalChapter, OverviewOverride, ToolKey } from '../types';

interface ChakraOverviewCardProps {
  chapter: JournalChapter;
  override?: OverviewOverride;
  onSaveOverride: (chapterId: string, next: OverviewOverride) => void;
  onOpenTool?: (toolKey: ToolKey) => void;
}

function MeditatingSilhouette({
  placementY,
  colorHex,
  chakraName,
}: {
  placementY: number;
  colorHex: string;
  chakraName: string;
}) {
  // Convert percentage (0-100) into SVG y coordinate (viewBox 0 0 120 128)
  const dotY = Math.round((placementY / 100) * 124);

  return (
    <svg
      viewBox="0 0 120 128"
      className="mx-auto h-[132px] w-[124px]"
      role="img"
      aria-label={`Chakra placement diagram showing ${chakraName}`}
    >
      {/* Subtle lotus arc lines */}
      <circle
        cx="60"
        cy="66"
        r="52"
        fill="none"
        stroke="#DDD4CD"
        strokeWidth="0.9"
        strokeDasharray="2 3"
      />
      {/* Head */}
      <circle
        cx="60"
        cy="26"
        r="12"
        fill="none"
        stroke="#5C504A"
        strokeWidth="1.3"
      />
      {/* Neck & Shoulders / Torso */}
      <path
        d="M54 38 L54 44 C44 46 37 52 34 62 L24 85 C22 90 27 94 33 93 L42 91 L44 69 L45 94 L20 105 C14 108 16 115 24 115 L96 115 C104 115 106 108 100 105 L75 94 L76 69 L78 91 L87 93 C93 94 98 90 96 85 L86 62 C83 52 76 46 66 44 L66 38"
        fill="#ECE6E2"
        fillOpacity="0.9"
        stroke="#5C504A"
        strokeWidth="1.3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Crossed knees calm arc */}
      <path
        d="M36 102 Q60 112 84 102"
        fill="none"
        stroke="#5C504A"
        strokeWidth="1"
        strokeOpacity="0.5"
      />
      {/* Central channel axis */}
      <line
        x1="60"
        y1="14"
        x2="60"
        y2="104"
        stroke="#C4B8B0"
        strokeWidth="0.8"
        strokeDasharray="2 2"
      />
      {/* Positioned Chakra Glow + Core */}
      <circle cx="60" cy={dotY} r="12" fill={colorHex} fillOpacity="0.32" />
      <circle cx="60" cy={dotY} r="5.5" fill={colorHex} />
      <circle cx="60" cy={dotY} r="2" fill="#FDFCFB" fillOpacity="0.95" />
    </svg>
  );
}

export function ChakraOverviewCard({
  chapter,
  override,
  onSaveOverride,
  onOpenTool,
}: ChakraOverviewCardProps) {
  const ov = chapter.chakraOverview;
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  const effectiveIntro = override?.intro || ov.intro;
  const effectiveFood = override?.food || ov.food;
  const effectiveMeditation = override?.meditation || ov.meditation;
  const effectiveYoga = override?.yogaPose || ov.yogaPose;
  const effectiveCrystal = override?.crystal || ov.crystal;

  const [draft, setDraft] = useState({
    intro: effectiveIntro,
    food: effectiveFood,
    meditation: effectiveMeditation,
    yogaPose: effectiveYoga,
    crystal: effectiveCrystal,
  });

  useEffect(() => {
    setEditing(false);
    setCopied(false);
    setDraft({
      intro: override?.intro || ov.intro,
      food: override?.food || ov.food,
      meditation: override?.meditation || ov.meditation,
      yogaPose: override?.yogaPose || ov.yogaPose,
      crystal: override?.crystal || ov.crystal,
    });
  }, [chapter.id, ov, override]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(chapter.affirmation);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSave = () => {
    onSaveOverride(chapter.id, {
      intro: draft.intro.trim() || ov.intro,
      food: draft.food.trim() || ov.food,
      meditation: draft.meditation.trim() || ov.meditation,
      yogaPose: draft.yogaPose.trim() || ov.yogaPose,
      crystal: draft.crystal.trim() || ov.crystal,
    });
    setEditing(false);
  };

  return (
    <section
      aria-label={`${chapter.chakraName} 6-part overview`}
      className="rounded-sm border border-rule bg-paper p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-5">
        <div className="max-w-[66ch]">
          <p className="text-[12px] text-ink-soft">
            Chakra Overview · Chapter {chapter.number} · {chapter.sanskritName}
          </p>
          <h2 className="mt-1 font-serif text-[28px] leading-[1.15] font-medium text-ink">
            {chapter.chakraName}
          </h2>
          <p className="mt-1 text-[13.5px] font-medium text-root">
            {chapter.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-ink-soft transition-colors hover:text-ink"
        >
          <Edit3 className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>{editing ? 'Close Editor' : 'Edit Overview'}</span>
        </button>
      </div>

      {editing ? (
        <div className="mt-6 space-y-4">
          <p className="text-[12.5px] text-ink-muted">
            Your PDF had placeholder text in these overview slots. Edit any wording below to match your final vision.
          </p>
          <div>
            <label className="mb-1 block text-[12px] text-ink-soft">
              Chakra Intro
            </label>
            <textarea
              rows={2}
              value={draft.intro}
              onChange={(e) => setDraft((d) => ({ ...d, intro: e.target.value }))}
              className="w-full rounded-sm border border-rule bg-canvas px-3 py-2 text-[14px] text-ink focus:border-root focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] text-ink-soft">
                3. Food
              </label>
              <textarea
                rows={2}
                value={draft.food}
                onChange={(e) => setDraft((d) => ({ ...d, food: e.target.value }))}
                className="w-full rounded-sm border border-rule bg-canvas px-3 py-2 text-[14px] text-ink focus:border-root focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-ink-soft">
                4. Meditation
              </label>
              <textarea
                rows={2}
                value={draft.meditation}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, meditation: e.target.value }))
                }
                className="w-full rounded-sm border border-rule bg-canvas px-3 py-2 text-[14px] text-ink focus:border-root focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-ink-soft">
                5. Yoga Pose
              </label>
              <textarea
                rows={2}
                value={draft.yogaPose}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, yogaPose: e.target.value }))
                }
                className="w-full rounded-sm border border-rule bg-canvas px-3 py-2 text-[14px] text-ink focus:border-root focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-ink-soft">
                6. Crystal
              </label>
              <textarea
                rows={2}
                value={draft.crystal}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, crystal: e.target.value }))
                }
                className="w-full rounded-sm border border-rule bg-canvas px-3 py-2 text-[14px] text-ink focus:border-root focus:outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleSave}
              className="cursor-pointer rounded-sm bg-root px-4 py-2 text-[13px] font-medium text-white hover:bg-root-deep"
            >
              Save Overview
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="cursor-pointer px-2 py-2 text-[13px] text-ink-muted hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-5 max-w-[70ch] text-[14.5px] leading-relaxed text-ink-muted">
            {effectiveIntro}{' '}
            <span className="text-[12px] text-brass">
              {override?.intro ? '· Edited' : '· Suggested draft'}
            </span>
          </p>

          {/* 6-Part Hairline Grid (no nested cards inside cards) */}
          <div className="mt-7 grid grid-cols-1 divide-y divide-rule border-y border-rule sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
            {/* 1. Placement */}
            <div className="flex flex-col justify-between py-6 sm:border-b sm:border-rule sm:pr-6 lg:border-r">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-mono text-[11.5px] text-ink-soft">01. Placement</p>
                <span className="text-[11.5px] text-ink-muted">
                  {ov.placementLabel}
                </span>
              </div>
              <div className="py-3">
                <MeditatingSilhouette
                  placementY={ov.placementY}
                  colorHex={ov.colorHex}
                  chakraName={chapter.chakraName}
                />
              </div>
            </div>

            {/* 2. Affirmation */}
            <div className="flex flex-col justify-between py-6 sm:border-b sm:border-rule sm:pl-6 lg:border-r lg:px-6">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[11.5px] text-ink-soft">02. Affirmation</p>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy chakra affirmation"
                  className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] text-ink-soft hover:text-root"
                >
                  {copied ? (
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
              <blockquote className="my-auto py-4 font-serif text-[22px] leading-[1.35] italic text-ink">
                &ldquo;{chapter.affirmation}&rdquo;
              </blockquote>
              <p className="text-[11.5px] text-ink-soft">Core workbook line</p>
            </div>

            {/* 3. Food */}
            <div className="flex flex-col justify-between py-6 sm:border-b sm:border-rule sm:pr-6 lg:pl-6 lg:pr-0">
              <p className="font-mono text-[11.5px] text-ink-soft">03. Food</p>
              <p className="mt-3 flex-1 text-[14px] leading-relaxed text-ink">
                {effectiveFood}
              </p>
              <p className="mt-3 text-[11.5px] text-brass">
                {override?.food ? 'Edited' : 'Suggested · Editable'}
              </p>
            </div>

            {/* 4. Meditation */}
            <div className="flex flex-col justify-between py-6 sm:border-b sm:border-rule sm:pl-6 lg:border-b-0 lg:border-r lg:pl-0 lg:pr-6">
              <p className="font-mono text-[11.5px] text-ink-soft">04. Meditation</p>
              <p className="mt-3 flex-1 text-[14px] leading-relaxed text-ink">
                {effectiveMeditation}
              </p>
              <p className="mt-3 text-[11.5px] text-brass">
                {override?.meditation ? 'Edited' : 'Suggested · Editable'}
              </p>
            </div>

            {/* 5. Yoga Pose */}
            <div className="flex flex-col justify-between py-6 sm:pr-6 lg:border-r lg:px-6">
              <p className="font-mono text-[11.5px] text-ink-soft">05. Yoga Pose</p>
              <p className="mt-3 flex-1 text-[14px] leading-relaxed text-ink">
                {effectiveYoga}
              </p>
              <p className="mt-3 text-[11.5px] text-brass">
                {override?.yogaPose ? 'Edited' : 'Suggested · Editable'}
              </p>
            </div>

            {/* 6. Crystal */}
            <div className="flex flex-col justify-between py-6 sm:pl-6">
              <p className="font-mono text-[11.5px] text-ink-soft">06. Crystal</p>
              <p className="mt-3 flex-1 text-[14px] leading-relaxed text-ink">
                {effectiveCrystal}
              </p>
              <p className="mt-3 text-[11.5px] text-brass">
                {override?.crystal ? 'Edited' : 'Suggested · Editable'}
              </p>
            </div>
          </div>

          {ov.companionTool && onOpenTool && (
            <div className="mt-6 flex flex-col justify-between gap-2 text-[13px] sm:flex-row sm:items-center">
              <p className="text-ink-muted">{ov.companionTool.description}</p>
              <button
                type="button"
                onClick={() => onOpenTool(ov.companionTool!.toolKey)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-root hover:underline whitespace-nowrap"
              >
                <span>Open {ov.companionTool.label}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
