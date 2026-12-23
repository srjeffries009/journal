import { useEffect, useState } from 'react';
import { ChaptersView, type ChapterViewMode } from './components/ChaptersView';
import { CheckInView } from './components/CheckInView';
import { DashboardView } from './components/DashboardView';
import { HeaderNav } from './components/HeaderNav';
import { LockScreen } from './components/LockScreen';
import { ReflectionsView } from './components/ReflectionsView';
import { SanctuaryView } from './components/SanctuaryView';
import { TOOL_TO_CHAPTER_MAP } from './data/chapterToolMap';
import { getChapterById } from './data/journalData';
import type {
  AppView,
  CheckInEntry,
  ExerciseResponse,
  JournalState,
  OverviewOverride,
  PromptOverride,
  SectionReviewStatus,
  ToolKey,
  WorkbookToolsData,
} from './types';
import {
  createEmptyState,
  getTodayKey,
  loadJournalState,
  saveJournalState,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<JournalState>(() => loadJournalState());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [activeChapterId, setActiveChapterId] = useState<string>(
    () => state.lastVisited.chapterId
  );
  const [activeExerciseId, setActiveExerciseId] = useState<string>(
    () => state.lastVisited.exerciseId
  );
  const [requestedChapterMode, setRequestedChapterMode] = useState<{
    mode: ChapterViewMode;
    nonce: number;
  } | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(() =>
    Boolean(state.passcodeHash)
  );

  // Persist to localStorage whenever state updates
  useEffect(() => {
    saveJournalState(state);
  }, [state]);

  const handleNavigate = (view: AppView) => {
    if (view === 'chapters') {
      setRequestedChapterMode({ mode: 'guide', nonce: Date.now() });
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTool = (toolKey: ToolKey) => {
    const targetChapterId = TOOL_TO_CHAPTER_MAP[toolKey] || 'root';
    const targetChapter = getChapterById(targetChapterId);
    setActiveChapterId(targetChapter.id);
    setActiveExerciseId(targetChapter.exercises[0].id);
    setRequestedChapterMode({ mode: 'tool', nonce: Date.now() });
    setActiveView('chapters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenExercise = (
    chapterId: string,
    exerciseId: string,
    scrollToTop = true
  ) => {
    setActiveChapterId(chapterId);
    setActiveExerciseId(exerciseId);
    setState((prev) => ({
      ...prev,
      lastVisited: {
        chapterId,
        exerciseId,
        visitedAt: new Date().toISOString(),
      },
    }));
    setActiveView('chapters');
    if (scrollToTop) {
      setRequestedChapterMode({ mode: 'journal', nonce: Date.now() });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectExerciseInChapters = (
    chapterId: string,
    exerciseId: string
  ) => {
    handleOpenExercise(chapterId, exerciseId, false);
  };

  const handleResume = () => {
    handleOpenExercise(
      state.lastVisited.chapterId,
      state.lastVisited.exerciseId
    );
  };

  const handleSaveResponse = (exerciseId: string, response: ExerciseResponse) => {
    setState((prev) => ({
      ...prev,
      responses: {
        ...prev.responses,
        [exerciseId]: response,
      },
      lastVisited: {
        chapterId: activeChapterId,
        exerciseId,
        visitedAt: new Date().toISOString(),
      },
    }));
  };

  const handleToggleComplete = (exerciseId: string) => {
    setState((prev) => {
      const exists = prev.completedExercises.includes(exerciseId);
      return {
        ...prev,
        completedExercises: exists
          ? prev.completedExercises.filter((id) => id !== exerciseId)
          : [...prev.completedExercises, exerciseId],
      };
    });
  };

  const handleUpdatePromptOverride = (
    exerciseId: string,
    override: PromptOverride
  ) => {
    setState((prev) => ({
      ...prev,
      promptOverrides: {
        ...prev.promptOverrides,
        [exerciseId]: override,
      },
    }));
  };

  const handleSaveOverviewOverride = (
    chapterId: string,
    override: OverviewOverride
  ) => {
    setState((prev) => ({
      ...prev,
      overviewOverrides: {
        ...prev.overviewOverrides,
        [chapterId]: override,
      },
    }));
  };

  const handleUpdateTools = (next: WorkbookToolsData) => {
    setState((prev) => ({
      ...prev,
      workbookTools: next,
    }));
  };

  const handleSetSectionStatus = (
    exerciseId: string,
    status: SectionReviewStatus
  ) => {
    setState((prev) => ({
      ...prev,
      promptOverrides: {
        ...prev.promptOverrides,
        [exerciseId]: {
          ...(prev.promptOverrides[exerciseId] ?? {}),
          status,
        },
      },
    }));
  };

  const handleUpdateIntention = (text: string, affirmationId: string) => {
    const todayKey = getTodayKey();
    setState((prev) => ({
      ...prev,
      intentions: {
        ...prev.intentions,
        [todayKey]: {
          dateKey: todayKey,
          text,
          affirmationId,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  };

  const handleUpdateReaderName = (name: string) => {
    setState((prev) => ({ ...prev, readerName: name }));
  };

  const handleSaveCheckIn = (entry: CheckInEntry) => {
    setState((prev) => ({
      ...prev,
      checkIns: [entry, ...prev.checkIns],
    }));
  };

  const handleDeleteCheckIn = (id: string) => {
    setState((prev) => ({
      ...prev,
      checkIns: prev.checkIns.filter((c) => c.id !== id),
    }));
  };

  const handleToggleSavedOffering = (offeringId: string) => {
    setState((prev) => {
      const exists = prev.savedOfferingIds.includes(offeringId);
      return {
        ...prev,
        savedOfferingIds: exists
          ? prev.savedOfferingIds.filter((id) => id !== offeringId)
          : [...prev.savedOfferingIds, offeringId],
      };
    });
  };

  const handleSetPasscodeHash = (hash: string | null) => {
    setState((prev) => ({ ...prev, passcodeHash: hash }));
    if (!hash) setIsLocked(false);
  };

  const handleResetVault = () => {
    const fresh = createEmptyState();
    setState(fresh);
    setActiveChapterId(fresh.lastVisited.chapterId);
    setActiveExerciseId(fresh.lastVisited.exerciseId);
    setIsLocked(false);
  };

  const handleImportState = (next: JournalState) => {
    setState(next);
    if (next.lastVisited?.chapterId && next.lastVisited?.exerciseId) {
      setActiveChapterId(next.lastVisited.chapterId);
      setActiveExerciseId(next.lastVisited.exerciseId);
    }
  };

  if (isLocked && state.passcodeHash) {
    return (
      <LockScreen
        passcodeHash={state.passcodeHash}
        onUnlock={() => setIsLocked(false)}
        onResetVault={handleResetVault}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <HeaderNav
        activeView={activeView}
        onNavigate={handleNavigate}
        onResume={handleResume}
        hasPasscode={Boolean(state.passcodeHash)}
        onLock={() => setIsLocked(true)}
      />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-8 pb-24 sm:px-8 md:pt-12 md:pb-16 lg:px-12">
        {activeView === 'dashboard' && (
          <DashboardView
            state={state}
            onNavigate={handleNavigate}
            onOpenExercise={handleOpenExercise}
            onOpenTool={handleOpenTool}
            onUpdateIntention={handleUpdateIntention}
            onUpdateReaderName={handleUpdateReaderName}
          />
        )}

        {activeView === 'chapters' && (
          <ChaptersView
            state={state}
            activeChapterId={activeChapterId}
            activeExerciseId={activeExerciseId}
            requestedMode={requestedChapterMode}
            onSelectExercise={handleSelectExerciseInChapters}
            onSaveResponse={handleSaveResponse}
            onToggleComplete={handleToggleComplete}
            onUpdatePromptOverride={handleUpdatePromptOverride}
            onSaveOverviewOverride={handleSaveOverviewOverride}
            onUpdateTools={handleUpdateTools}
            onOpenTool={handleOpenTool}
            onOpenReadings={() => handleNavigate('sanctuary')}
          />
        )}

        {activeView === 'checkin' && (
          <CheckInView
            checkIns={state.checkIns}
            onSaveCheckIn={handleSaveCheckIn}
            onDeleteCheckIn={handleDeleteCheckIn}
          />
        )}

        {activeView === 'reflections' && (
          <ReflectionsView
            state={state}
            onOpenExercise={handleOpenExercise}
            onOpenTool={handleOpenTool}
            onSetPasscodeHash={handleSetPasscodeHash}
            onLockNow={() => setIsLocked(true)}
            onImportState={handleImportState}
            onClearAll={handleResetVault}
          />
        )}

        {activeView === 'sanctuary' && (
          <SanctuaryView
            state={state}
            onToggleSavedOffering={handleToggleSavedOffering}
            onOpenExercise={handleOpenExercise}
            onSetSectionStatus={handleSetSectionStatus}
          />
        )}
      </main>

      <footer className="hidden border-t border-rule bg-canvas md:block">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-8 py-6 text-[12.5px] text-ink-soft lg:px-12">
          <div className="flex items-center gap-2">
            <span className="font-serif text-[16px] text-ink">
              The Alchemy of You
            </span>
            <span aria-hidden="true">·</span>
            <span>Aether to Root</span>
          </div>
          <div className="flex items-center gap-6">
            <span>Prototype · Saved locally on this device</span>
            {state.passcodeHash && (
              <button
                type="button"
                onClick={() => setIsLocked(true)}
                className="cursor-pointer font-medium text-ink-muted hover:text-root"
              >
                Lock Journal
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
