import type {
  CheckInEntry,
  ElementKey,
  ExerciseResponse,
  GoalCategoryKey,
  GoalItem,
  JournalState,
  WheelCategoryKey,
  WorkbookToolsData,
} from '../types';
import { JOURNAL_CHAPTERS, DAILY_AFFIRMATIONS } from '../data/journalData';

export const STORAGE_KEY = 'aether_to_root_alchemy_journal_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeDay(dateKey: string): string {
  const today = getTodayKey();
  if (dateKey === today) return 'Today';
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function normalizeElementBalance(
  raw?: Partial<Record<ElementKey | 'aether', number>>
): Record<ElementKey, number> {
  return {
    earth: typeof raw?.earth === 'number' ? raw.earth : 3,
    water: typeof raw?.water === 'number' ? raw.water : 3,
    fire: typeof raw?.fire === 'number' ? raw.fire : 3,
    air: typeof raw?.air === 'number' ? raw.air : 3,
    ether:
      typeof raw?.ether === 'number'
        ? raw.ether
        : typeof raw?.aether === 'number'
        ? raw.aether
        : 3,
  };
}

function makeGoalRows(prefix: string): GoalItem[] {
  return Array.from({ length: 5 }, (_, idx) => ({
    id: `${prefix}-${idx + 1}`,
    text: '',
    status: 'to-start',
  }));
}

export function createEmptyWorkbookTools(): WorkbookToolsData {
  const emptyWheelTodos: Record<WheelCategoryKey, string> = {
    personalGrowth: '',
    health: '',
    friends: '',
    relationships: '',
    recreation: '',
    spirituality: '',
    career: '',
    finance: '',
  };

  const emptyGoalCategories: Record<GoalCategoryKey, GoalItem[]> = {
    professional: makeGoalRows('prof'),
    personal: makeGoalRows('pers'),
    health: makeGoalRows('hlth'),
    financial: makeGoalRows('fin'),
    love: makeGoalRows('love'),
    passion: makeGoalRows('pass'),
  };

  return {
    somaticCompass: {
      noChecks: [],
      noOther: '',
      noKeyword: '',
      noFeelsLike: '',
      yesChecks: [],
      yesOther: '',
      yesKeyword: '',
      labNote: '',
      updatedAt: '',
    },
    wheelOfLife: {
      ratings: {
        personalGrowth: 5,
        health: 5,
        friends: 5,
        relationships: 5,
        recreation: 5,
        spirituality: 5,
        career: 5,
        finance: 5,
      },
      assessmentMost: '',
      assessmentLowest: '',
      assessmentAction: '',
      todos: emptyWheelTodos,
      updatedAt: '',
    },
    selfCarePlan: {
      practices: Array.from({ length: 10 }, () => ''),
      dailyGoal: '',
      monthlyGoal: '',
      updatedAt: '',
    },
    manifestation: {
      date: getTodayKey(),
      intent: '',
      see: '',
      have: '',
      feel: '',
      limitingBelief: '',
      affirmation: '',
      actionPlan: '',
      todos: Array.from({ length: 7 }, (_, idx) => ({
        id: `man-todo-${idx + 1}`,
        text: '',
        done: false,
      })),
      love: '',
      updatedAt: '',
    },
    myGoals: {
      categories: emptyGoalCategories,
      updatedAt: '',
    },
    venn: {
      soul: '',
      mind: '',
      body: '',
      center: '',
      updatedAt: '',
    },
    quadrant: {
      goodLike: '',
      badLike: '',
      goodDislike: '',
      badDislike: '',
      updatedAt: '',
    },
    mandalaColors: {},
  };
}

export function normalizeWorkbookTools(
  raw?: Partial<WorkbookToolsData>
): WorkbookToolsData {
  const empty = createEmptyWorkbookTools();
  if (!raw || typeof raw !== 'object') return empty;

  return {
    somaticCompass: {
      ...empty.somaticCompass,
      ...(raw.somaticCompass ?? {}),
      noChecks: Array.isArray(raw.somaticCompass?.noChecks)
        ? raw.somaticCompass.noChecks
        : [],
      yesChecks: Array.isArray(raw.somaticCompass?.yesChecks)
        ? raw.somaticCompass.yesChecks
        : [],
    },
    wheelOfLife: {
      ...empty.wheelOfLife,
      ...(raw.wheelOfLife ?? {}),
      ratings: {
        ...empty.wheelOfLife.ratings,
        ...(raw.wheelOfLife?.ratings ?? {}),
      },
      todos: {
        ...empty.wheelOfLife.todos,
        ...(raw.wheelOfLife?.todos ?? {}),
      },
    },
    selfCarePlan: {
      ...empty.selfCarePlan,
      ...(raw.selfCarePlan ?? {}),
      practices:
        Array.isArray(raw.selfCarePlan?.practices) &&
        raw.selfCarePlan.practices.length === 10
          ? raw.selfCarePlan.practices
          : empty.selfCarePlan.practices,
    },
    manifestation: {
      ...empty.manifestation,
      ...(raw.manifestation ?? {}),
      todos:
        Array.isArray(raw.manifestation?.todos) &&
        raw.manifestation.todos.length > 0
          ? raw.manifestation.todos
          : empty.manifestation.todos,
    },
    myGoals: {
      ...empty.myGoals,
      ...(raw.myGoals ?? {}),
      categories: {
        ...empty.myGoals.categories,
        ...(raw.myGoals?.categories ?? {}),
      },
    },
    venn: {
      ...empty.venn,
      ...(raw.venn ?? {}),
    },
    quadrant: {
      ...empty.quadrant,
      ...(raw.quadrant ?? {}),
    },
    mandalaColors:
      raw.mandalaColors && typeof raw.mandalaColors === 'object'
        ? raw.mandalaColors
        : {},
  };
}

export function createEmptyState(): JournalState {
  const today = getTodayKey();
  return {
    readerName: '',
    responses: {},
    completedExercises: [],
    checkIns: [],
    intentions: {
      [today]: {
        dateKey: today,
        text: '',
        affirmationId: DAILY_AFFIRMATIONS[0].id,
        updatedAt: new Date().toISOString(),
      },
    },
    lastVisited: {
      chapterId: JOURNAL_CHAPTERS[0].id,
      exerciseId: JOURNAL_CHAPTERS[0].exercises[0].id,
      visitedAt: new Date().toISOString(),
    },
    promptOverrides: {},
    overviewOverrides: {},
    workbookTools: createEmptyWorkbookTools(),
    savedOfferingIds: [],
    passcodeHash: null,
  };
}

export function loadJournalState(): JournalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<JournalState>;
    const fallback = createEmptyState();

    const normalizedCheckIns: CheckInEntry[] = Array.isArray(parsed.checkIns)
      ? parsed.checkIns.map((ci) => ({
          ...ci,
          elementBalance: normalizeElementBalance(
            ci?.elementBalance as Partial<Record<ElementKey | 'aether', number>>
          ),
        }))
      : [];

    const savedChapter =
      parsed.lastVisited?.chapterId &&
      JOURNAL_CHAPTERS.some((c) => c.id === parsed.lastVisited?.chapterId)
        ? JOURNAL_CHAPTERS.find((c) => c.id === parsed.lastVisited?.chapterId)!
        : JOURNAL_CHAPTERS[0];
    const savedExercise =
      parsed.lastVisited?.exerciseId &&
      savedChapter.exercises.some((e) => e.id === parsed.lastVisited?.exerciseId)
        ? savedChapter.exercises.find(
            (e) => e.id === parsed.lastVisited?.exerciseId
          )!
        : savedChapter.exercises[0];

    return {
      readerName:
        typeof parsed.readerName === 'string'
          ? parsed.readerName
          : fallback.readerName,
      responses:
        parsed.responses && typeof parsed.responses === 'object'
          ? parsed.responses
          : {},
      completedExercises: Array.isArray(parsed.completedExercises)
        ? parsed.completedExercises
        : [],
      checkIns: normalizedCheckIns,
      intentions:
        parsed.intentions && typeof parsed.intentions === 'object'
          ? parsed.intentions
          : fallback.intentions,
      lastVisited: {
        chapterId: savedChapter.id,
        exerciseId: savedExercise.id,
        visitedAt:
          parsed.lastVisited?.visitedAt || fallback.lastVisited.visitedAt,
      },
      promptOverrides:
        parsed.promptOverrides && typeof parsed.promptOverrides === 'object'
          ? parsed.promptOverrides
          : {},
      overviewOverrides:
        parsed.overviewOverrides && typeof parsed.overviewOverrides === 'object'
          ? parsed.overviewOverrides
          : {},
      workbookTools: normalizeWorkbookTools(parsed.workbookTools),
      savedOfferingIds: Array.isArray(parsed.savedOfferingIds)
        ? parsed.savedOfferingIds
        : [],
      passcodeHash:
        typeof parsed.passcodeHash === 'string' ? parsed.passcodeHash : null,
    };
  } catch {
    return createEmptyState();
  }
}

export function saveJournalState(state: JournalState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota issues in prototype mode
  }
}

export function hasResponseContent(resp?: ExerciseResponse): boolean {
  if (!resp) return false;
  if (resp.text && resp.text.trim().length > 0) return true;
  if (
    resp.promptAnswers &&
    Object.values(resp.promptAnswers).some((v) => v && v.trim().length > 0)
  ) {
    return true;
  }
  if (resp.question && resp.question.trim().length > 0) return true;
  if (resp.answer && resp.answer.trim().length > 0) return true;
  if (resp.items && resp.items.some((i) => i.trim().length > 0)) return true;
  if (
    resp.pairs &&
    resp.pairs.some((p) => p.left.trim().length > 0 || p.right.trim().length > 0)
  ) {
    return true;
  }
  if (resp.commitments && resp.commitments.some((c) => c.text.trim().length > 0)) {
    return true;
  }
  if (
    resp.quadrant &&
    (resp.quadrant.q1.trim() ||
      resp.quadrant.q2.trim() ||
      resp.quadrant.q3.trim() ||
      resp.quadrant.q4.trim())
  ) {
    return true;
  }
  if (resp.logs && resp.logs.some((l) => l.note.trim().length > 0)) return true;
  if (resp.selectedTags && resp.selectedTags.length > 0) return true;
  if (resp.checkedItems && resp.checkedItems.length > 0) return true;
  return false;
}

export function getResponsePreview(resp?: ExerciseResponse): string {
  if (!resp) return '';
  if (resp.text?.trim()) return resp.text.trim();
  if (resp.promptAnswers) {
    const first = Object.values(resp.promptAnswers).find((v) => v && v.trim());
    if (first) return first.trim();
  }
  if (resp.answer?.trim()) return resp.answer.trim();
  if (resp.question?.trim()) return resp.question.trim();
  if (resp.items?.length) return resp.items.filter(Boolean).join(' · ');
  if (resp.pairs?.length) {
    const first = resp.pairs.find((p) => p.left.trim() || p.right.trim());
    if (first) return `${first.left || '—'} → ${first.right || '—'}`;
  }
  if (resp.commitments?.length) {
    return resp.commitments.map((c) => c.text).filter(Boolean).join(' · ');
  }
  if (resp.quadrant) {
    return [
      resp.quadrant.q1,
      resp.quadrant.q2,
      resp.quadrant.q3,
      resp.quadrant.q4,
    ]
      .filter((v) => v.trim())
      .join(' · ');
  }
  if (resp.logs?.length) return resp.logs[0].note;
  if (resp.checkedItems?.length) return resp.checkedItems.join(' · ');
  if (resp.selectedTags?.length) return resp.selectedTags.join(' · ');
  return '';
}

export function hasWorkbookToolContent(
  tools: WorkbookToolsData,
  tool: keyof WorkbookToolsData
): boolean {
  switch (tool) {
    case 'somaticCompass': {
      const s = tools.somaticCompass;
      return Boolean(
        s.noChecks.length ||
          s.yesChecks.length ||
          s.noOther.trim() ||
          s.noKeyword.trim() ||
          s.noFeelsLike.trim() ||
          s.yesOther.trim() ||
          s.yesKeyword.trim() ||
          s.labNote.trim()
      );
    }
    case 'wheelOfLife': {
      const w = tools.wheelOfLife;
      return Boolean(
        w.updatedAt ||
          w.assessmentMost.trim() ||
          w.assessmentLowest.trim() ||
          w.assessmentAction.trim() ||
          Object.values(w.todos).some((v) => v.trim())
      );
    }
    case 'selfCarePlan': {
      const s = tools.selfCarePlan;
      return Boolean(
        s.practices.some((p) => p.trim()) ||
          s.dailyGoal.trim() ||
          s.monthlyGoal.trim()
      );
    }
    case 'manifestation': {
      const m = tools.manifestation;
      return Boolean(
        m.intent.trim() ||
          m.see.trim() ||
          m.have.trim() ||
          m.feel.trim() ||
          m.limitingBelief.trim() ||
          m.affirmation.trim() ||
          m.actionPlan.trim() ||
          m.todos.some((t) => t.text.trim()) ||
          m.love.trim()
      );
    }
    case 'myGoals':
      return Object.values(tools.myGoals.categories).some((list) =>
        list.some((g) => g.text.trim())
      );
    case 'venn':
      return Boolean(
        tools.venn.soul.trim() ||
          tools.venn.mind.trim() ||
          tools.venn.body.trim() ||
          tools.venn.center.trim()
      );
    case 'quadrant':
      return Boolean(
        tools.quadrant.goodLike.trim() ||
          tools.quadrant.badLike.trim() ||
          tools.quadrant.goodDislike.trim() ||
          tools.quadrant.badDislike.trim()
      );
    case 'mandalaColors':
      return Object.keys(tools.mandalaColors).length > 0;
  }
}

export function calculateStreakDays(checkInDateKeys: string[]): number {
  const unique = new Set(checkInDateKeys);
  if (unique.size === 0) return 0;
  let streak = 0;
  const cursor = new Date();
  while (true) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    if (unique.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (streak === 0) {
      cursor.setDate(cursor.getDate() - 1);
      const y2 = cursor.getFullYear();
      const m2 = String(cursor.getMonth() + 1).padStart(2, '0');
      const d2 = String(cursor.getDate()).padStart(2, '0');
      const key2 = `${y2}-${m2}-${d2}`;
      if (unique.has(key2)) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    } else {
      break;
    }
  }
  return streak;
}

export function buildMarkdownExport(state: JournalState): string {
  const lines: string[] = [
    '# The Alchemy of You — Aether to Root',
    `Exported ${new Date().toLocaleDateString()}`,
    '',
  ];

  const intentionEntries = Object.values(state.intentions).filter((i) =>
    i.text.trim()
  );
  if (intentionEntries.length > 0) {
    lines.push('## Daily Intentions', '');
    intentionEntries
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
      .forEach((item) => {
        lines.push(`- **${item.dateKey}**: ${item.text.trim()}`);
      });
    lines.push('');
  }

  JOURNAL_CHAPTERS.forEach((chapter) => {
    const chapterHasContent = chapter.exercises.some((ex) =>
      hasResponseContent(state.responses[ex.id])
    );
    if (!chapterHasContent) return;
    lines.push(`## Chapter ${chapter.number}: ${chapter.title}`, '');
    chapter.exercises.forEach((ex) => {
      const resp = state.responses[ex.id];
      if (!hasResponseContent(resp)) return;
      const title = state.promptOverrides[ex.id]?.title || ex.title;
      const prompt = state.promptOverrides[ex.id]?.prompt || ex.prompt;
      lines.push(`### ${ex.number} ${ex.pillarLabel} — ${title}`, `*${prompt}*`, '');
      if (resp.selectedTags?.length) {
        lines.push(`Noted: ${resp.selectedTags.join(', ')}`, '');
      }
      if (resp.checkedItems?.length) {
        resp.checkedItems.forEach((c) => lines.push(`- [x] ${c}`));
        lines.push('');
      }
      if (resp.promptAnswers && ex.promptItems) {
        ex.promptItems.forEach((pi, idx) => {
          const val = resp.promptAnswers?.[pi.id];
          if (val?.trim()) {
            lines.push(`**${idx + 1}. ${pi.question}**`, val.trim(), '');
          }
        });
      }
      if (resp.text?.trim()) {
        lines.push(resp.text.trim(), '');
      }
      if (resp.items?.length) {
        resp.items.filter(Boolean).forEach((item) => lines.push(`- ${item}`));
        lines.push('');
      }
      if (resp.pairs?.length) {
        resp.pairs.forEach((p) => {
          lines.push(
            `- **${ex.leftLabel || 'From'}:** ${p.left || '—'}  |  **${ex.rightLabel || 'To'}:** ${p.right || '—'}`
          );
        });
        lines.push('');
      }
      if (resp.question || resp.answer) {
        lines.push(`**${ex.leftLabel || 'Question'}:** ${resp.question || '—'}`);
        lines.push(`**${ex.rightLabel || 'Answer'}:** ${resp.answer || '—'}`, '');
      }
      if (resp.commitments?.length) {
        resp.commitments.forEach((c) => {
          lines.push(`- [${c.done ? 'x' : ' '}] ${c.text}`);
        });
        lines.push('');
      }
      if (resp.quadrant && ex.quadrantLabels) {
        const vals = [
          resp.quadrant.q1,
          resp.quadrant.q2,
          resp.quadrant.q3,
          resp.quadrant.q4,
        ];
        ex.quadrantLabels.forEach((label, idx) => {
          if (vals[idx]?.trim()) {
            lines.push(`**${label}:** ${vals[idx].trim()}`, '');
          }
        });
      }
      if (resp.logs?.length) {
        resp.logs.forEach((l) => {
          lines.push(`- *${l.date}:* ${l.note}`);
        });
        lines.push('');
      }
    });
  });

  // Workbook Worksheets Export
  const tools = state.workbookTools;
  if (hasWorkbookToolContent(tools, 'somaticCompass')) {
    const s = tools.somaticCompass;
    lines.push('## Somatic Compass: Mapping Your Yes & No', '');
    if (s.noChecks.length || s.noOther) {
      lines.push(`**"No" Sensations:** ${[...s.noChecks, s.noOther].filter(Boolean).join(', ')}`);
    }
    if (s.noKeyword) lines.push(`**"No" Keyword:** ${s.noKeyword}`);
    if (s.noFeelsLike) lines.push(`**My body's "No" feels like:** ${s.noFeelsLike}`);
    if (s.yesChecks.length || s.yesOther) {
      lines.push(`**"Yes" Sensations:** ${[...s.yesChecks, s.yesOther].filter(Boolean).join(', ')}`);
    }
    if (s.yesKeyword) lines.push(`**"Yes" Keyword:** ${s.yesKeyword}`);
    if (s.labNote) lines.push(`**Practice Lab Note:** ${s.labNote}`);
    lines.push('');
  }

  if (hasWorkbookToolContent(tools, 'selfCarePlan')) {
    const sc = tools.selfCarePlan;
    lines.push('## Self-Care Plan', '');
    sc.practices.filter(Boolean).forEach((p, idx) => {
      lines.push(`${idx + 1}. ${p}`);
    });
    if (sc.dailyGoal) lines.push(`- **Daily Goal:** ${sc.dailyGoal}`);
    if (sc.monthlyGoal) lines.push(`- **Monthly Goal:** ${sc.monthlyGoal}`);
    lines.push('');
  }

  if (hasWorkbookToolContent(tools, 'manifestation')) {
    const m = tools.manifestation;
    lines.push('## Manifestation Planner', '');
    if (m.intent) lines.push(`**I want to manifest:** ${m.intent}`);
    if (m.see) lines.push(`**I see:** ${m.see}`);
    if (m.have) lines.push(`**I have:** ${m.have}`);
    if (m.feel) lines.push(`**I feel:** ${m.feel}`);
    if (m.limitingBelief) lines.push(`**Limiting Belief:** ${m.limitingBelief}`);
    if (m.affirmation) lines.push(`**Daily Affirmation:** ${m.affirmation}`);
    if (m.actionPlan) lines.push(`**Action Plan:** ${m.actionPlan}`);
    if (m.love) lines.push(`**I Love:** ${m.love}`);
    lines.push('');
  }

  if (state.checkIns.length > 0) {
    lines.push('## Emotional & Energetic Check-Ins', '');
    state.checkIns.forEach((c) => {
      const bal = normalizeElementBalance(c.elementBalance);
      lines.push(
        `### ${c.dateKey} (Energy ${c.energy}/10)`,
        c.emotions.length ? `Emotions: ${c.emotions.join(', ')}` : '',
        `Balance — Earth: ${bal.earth}/5, Water: ${bal.water}/5, Fire: ${bal.fire}/5, Air: ${bal.air}/5, Ether: ${bal.ether}/5`,
        c.bodyNeed ? `Body need: ${c.bodyNeed}` : '',
        c.gentleStep ? `Gentle step: ${c.gentleStep}` : '',
        ''
      );
    });
  }

  return lines.filter((l, i, arr) => !(l === '' && arr[i - 1] === '')).join('\n');
}

export function triggerDownload(
  filename: string,
  content: string,
  mimeType: string
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
