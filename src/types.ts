export type AppView =
  | 'dashboard'
  | 'chapters'
  | 'checkin'
  | 'reflections'
  | 'sanctuary';

export type ToolKey =
  | 'somatic'
  | 'wheel'
  | 'selfcare'
  | 'manifestation'
  | 'goals'
  | 'venn'
  | 'mandala';

export type ElementKey = 'earth' | 'water' | 'fire' | 'air' | 'ether';

export type PracticePillar =
  | 'self-discovery'
  | 'nourishment'
  | 'movement'
  | 'ritual'
  | 'journaling';

export type ExerciseKind =
  | 'reflection'
  | 'multi_prompts'
  | 'list'
  | 'dual'
  | 'dialogue'
  | 'commitments'
  | 'quadrant'
  | 'log'
  | 'nourishment'
  | 'movement'
  | 'ritual'
  | 'affirmation_journal';

export type SectionOrigin = 'core' | 'suggested';

export type SectionReviewStatus = 'core' | 'draft' | 'approved';

export interface DualPair {
  id: string;
  left: string;
  right: string;
}

export interface CommitmentItem {
  id: string;
  text: string;
  done: boolean;
}

export interface LogEntryItem {
  id: string;
  date: string;
  note: string;
}

export interface QuadrantValue {
  q1: string;
  q2: string;
  q3: string;
  q4: string;
}

export interface ExercisePromptItem {
  id: string;
  question: string;
  placeholder?: string;
  origin?: SectionOrigin;
  note?: string;
}

export interface ExerciseResponse {
  text?: string;
  promptAnswers?: Record<string, string>;
  items?: string[];
  pairs?: DualPair[];
  question?: string;
  answer?: string;
  commitments?: CommitmentItem[];
  quadrant?: QuadrantValue;
  logs?: LogEntryItem[];
  selectedTags?: string[];
  checkedItems?: string[];
  updatedAt: string;
}

export interface BreathPattern {
  label: string;
  inhale: number;
  holdTop: number;
  exhale: number;
  holdBottom: number;
}

export interface NourishmentGuide {
  foods: { name: string; benefit: string }[];
  herbalNote: string;
  sensoryCue: string;
}

export interface MovementGuide {
  practiceTitle: string;
  duration: string;
  steps: string[];
  breathPattern: BreathPattern;
}

export interface RitualGuide {
  practiceTitle: string;
  duration: string;
  steps: string[];
  altarNote: string;
}

export interface JournalExercise {
  id: string;
  chapterId: string;
  number: string;
  pillar: PracticePillar;
  pillarLabel: string;
  title: string;
  prompt: string;
  guidance: string;
  kind: ExerciseKind;
  origin: SectionOrigin;
  durationLabel: string;
  placeholder?: string;
  leftLabel?: string;
  rightLabel?: string;
  quadrantLabels?: [string, string, string, string];
  suggestedTags?: string[];
  affirmation?: string;
  promptItems?: ExercisePromptItem[];
  extraExercises?: { title: string; detail: string; origin?: SectionOrigin }[];
  nourishment?: NourishmentGuide;
  movement?: MovementGuide;
  ritual?: RitualGuide;
}

export interface ChakraOverview {
  /** Vertical position on meditating silhouette (percentage 0-100 from top) */
  placementY: number;
  placementLabel: string;
  colorHex: string;
  intro: string;
  introOrigin: SectionOrigin;
  food: string;
  meditation: string;
  yogaPose: string;
  crystal: string;
  companionTool?: { toolKey: ToolKey; label: string; description: string };
}

export interface JournalChapter {
  id: string;
  number: string;
  title: string;
  chakraName: string;
  sanskritName: string;
  element: ElementKey;
  elementLabel: string;
  themeLabel: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  openingQuote: string;
  overview: string;
  affirmation: string;
  balancedCue: string;
  chakraOverview: ChakraOverview;
  exercises: JournalExercise[];
}

export interface CheckInEntry {
  id: string;
  createdAt: string;
  dateKey: string;
  emotions: string[];
  energy: number;
  elementBalance: Record<ElementKey, number>;
  bodyNeed: string;
  gentleStep: string;
}

export interface DailyIntention {
  dateKey: string;
  text: string;
  affirmationId: string;
  updatedAt: string;
}

export interface PromptOverride {
  prompt?: string;
  title?: string;
  guidance?: string;
  status?: SectionReviewStatus;
}

export interface OverviewOverride {
  intro?: string;
  food?: string;
  meditation?: string;
  yogaPose?: string;
  crystal?: string;
}

/* --- Interactive Workbook Worksheets --- */

export interface SomaticCompassData {
  noChecks: string[];
  noOther: string;
  noKeyword: string;
  noFeelsLike: string;
  yesChecks: string[];
  yesOther: string;
  yesKeyword: string;
  labNote: string;
  updatedAt: string;
}

export type WheelCategoryKey =
  | 'personalGrowth'
  | 'health'
  | 'friends'
  | 'relationships'
  | 'recreation'
  | 'spirituality'
  | 'career'
  | 'finance';

export interface WheelOfLifeData {
  ratings: Record<WheelCategoryKey, number>;
  assessmentMost: string;
  assessmentLowest: string;
  assessmentAction: string;
  todos: Record<WheelCategoryKey, string>;
  updatedAt: string;
}

export interface SelfCarePlanData {
  practices: string[];
  dailyGoal: string;
  monthlyGoal: string;
  updatedAt: string;
}

export interface ManifestationData {
  date: string;
  intent: string;
  see: string;
  have: string;
  feel: string;
  limitingBelief: string;
  affirmation: string;
  actionPlan: string;
  todos: { id: string; text: string; done: boolean }[];
  love: string;
  updatedAt: string;
}

export type GoalStatus = 'to-start' | 'ok' | 'delay' | 'stuck' | 'cancel';

export type GoalCategoryKey =
  | 'professional'
  | 'personal'
  | 'health'
  | 'financial'
  | 'love'
  | 'passion';

export interface GoalItem {
  id: string;
  text: string;
  status: GoalStatus;
}

export interface MyGoalsData {
  categories: Record<GoalCategoryKey, GoalItem[]>;
  updatedAt: string;
}

export interface VennData {
  soul: string;
  mind: string;
  body: string;
  center: string;
  updatedAt: string;
}

export interface QuadrantWorksheetData {
  goodLike: string;
  badLike: string;
  goodDislike: string;
  badDislike: string;
  updatedAt: string;
}

export interface WorkbookToolsData {
  somaticCompass: SomaticCompassData;
  wheelOfLife: WheelOfLifeData;
  selfCarePlan: SelfCarePlanData;
  manifestation: ManifestationData;
  myGoals: MyGoalsData;
  venn: VennData;
  quadrant: QuadrantWorksheetData;
  mandalaColors: Record<string, string>;
}

export interface JournalState {
  readerName: string;
  responses: Record<string, ExerciseResponse>;
  completedExercises: string[];
  checkIns: CheckInEntry[];
  intentions: Record<string, DailyIntention>;
  lastVisited: {
    chapterId: string;
    exerciseId: string;
    visitedAt: string;
  };
  promptOverrides: Record<string, PromptOverride>;
  overviewOverrides: Record<string, OverviewOverride>;
  workbookTools: WorkbookToolsData;
  savedOfferingIds: string[];
  passcodeHash: string | null;
}

export interface AffirmationItem {
  id: string;
  text: string;
  element: ElementKey;
  theme: string;
}

export interface MeditationPreview {
  id: string;
  title: string;
  duration: string;
  element: ElementKey;
  description: string;
  breathPattern: BreathPattern;
}

export interface OfferingPreview {
  id: string;
  title: string;
  duration: string;
  format: string;
  description: string;
  includes: string[];
  availability: string;
  actionUrl?: string;
  actionLabel?: string;
  actionType?: 'booking' | 'email';
}

export interface WorkbookAuditItem {
  id: string;
  category: 'lorem' | 'typo' | 'missing' | 'placement';
  pages: string;
  issue: string;
  resolution: string;
}
