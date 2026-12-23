import type { ToolKey } from '../types';

export interface ChapterToolPairing {
  toolKey: ToolKey;
  label: string;
  shortLabel: string;
  pages: string;
  reason: string;
}

export const CHAPTER_TOOL_MAP: Record<string, ChapterToolPairing> = {
  root: {
    toolKey: 'somatic',
    label: 'Somatic Compass',
    shortLabel: 'Somatic Compass',
    pages: 'pp. 2–3',
    reason: 'Listen to your body’s physical Yes and No signals to build grounded safety.',
  },
  sacral: {
    toolKey: 'mandala',
    label: 'Color Me Mandala',
    shortLabel: 'Mandala',
    pages: 'p. 25',
    reason: 'Unwind into color, texture, and playful flow without needing to analyze.',
  },
  solar: {
    toolKey: 'goals',
    label: 'My Goals Tracker',
    shortLabel: 'My Goals',
    pages: 'p. 29',
    reason: 'Channel fire and willpower into clear, aligned goals you can actually follow.',
  },
  heart: {
    toolKey: 'selfcare',
    label: 'Self-Care Plan',
    shortLabel: 'Self-Care Plan',
    pages: 'p. 10',
    reason: 'Build ten gentle daily rituals that keep your heart nourished and open.',
  },
  throat: {
    toolKey: 'venn',
    label: 'Venn & Quadrant',
    shortLabel: 'Venn & Quadrant',
    pages: 'pp. 16–17',
    reason: 'Bring Soul, Mind, and Body into one honest conversation before you speak.',
  },
  'third-eye': {
    toolKey: 'wheel',
    label: 'Wheel of Life',
    shortLabel: 'Wheel of Life',
    pages: 'pp. 12–15',
    reason: 'Zoom out with clear vision across all eight areas of your life right now.',
  },
  crown: {
    toolKey: 'manifestation',
    label: 'Manifestation Planner',
    shortLabel: 'Manifestation',
    pages: 'p. 24',
    reason: 'Clarify your deepest intention, release old doubts, and co-create with Spirit.',
  },
};

export const TOOL_TO_CHAPTER_MAP: Record<ToolKey, string> = {
  somatic: 'root',
  mandala: 'sacral',
  goals: 'solar',
  selfcare: 'heart',
  venn: 'throat',
  wheel: 'third-eye',
  manifestation: 'crown',
};
