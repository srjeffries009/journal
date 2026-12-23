import {
  BookOpen,
  Compass,
  Feather,
  Home,
  Lock,
  Sparkles,
} from 'lucide-react';
import type { AppView } from '../types';

interface HeaderNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onResume: () => void;
  hasPasscode: boolean;
  onLock: () => void;
}

const DESKTOP_LINKS: { id: AppView; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'checkin', label: 'Check-In' },
  { id: 'reflections', label: 'Archive' },
  { id: 'sanctuary', label: 'Sanctuary' },
];

const MOBILE_TABS: { id: AppView; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'chapters', label: 'Chapters', icon: BookOpen },
  { id: 'checkin', label: 'Check-In', icon: Compass },
  { id: 'reflections', label: 'Archive', icon: Feather },
  { id: 'sanctuary', label: 'Sanctuary', icon: Sparkles },
];

export function HeaderNav({
  activeView,
  onNavigate,
  onResume,
  hasPasscode,
  onLock,
}: HeaderNavProps) {
  return (
    <>
      {/* Desktop Top Bar: Strict 3-zone contract */}
      <header className="sticky top-0 z-30 hidden border-b border-rule bg-canvas/94 backdrop-blur-md md:block">
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-6 px-8 lg:px-12">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="whitespace-nowrap shrink-0 cursor-pointer font-serif text-[23px] font-medium tracking-[0.01em] text-ink transition-colors hover:text-root"
          >
            The Alchemy of You
          </button>

          {/* Zone 2: 6 concise single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-6 lg:gap-8"
          >
            {DESKTOP_LINKS.map((link) => {
              const isActive = activeView === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className={`relative whitespace-nowrap shrink-0 cursor-pointer py-1 text-[13.5px] font-medium transition-colors duration-150 ${
                    isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {link.label}
                  <span
                    className={`pointer-events-none absolute right-0 -bottom-[2px] left-0 h-[1.5px] bg-root transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={onResume}
              className="whitespace-nowrap shrink-0 cursor-pointer rounded-sm bg-root px-5 py-2.5 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-root-deep"
            >
              Resume Journal
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Sticky Header (52px) */}
      <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b border-rule bg-canvas/94 px-4 backdrop-blur-md md:hidden pt-safe">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="truncate whitespace-nowrap font-serif text-[20px] font-medium text-ink"
        >
          The Alchemy of You
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onNavigate('reflections')}
            aria-label="Open saved reflections archive"
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              activeView === 'reflections'
                ? 'bg-mist text-root'
                : 'text-ink-muted hover:bg-mist hover:text-ink'
            }`}
          >
            <Feather className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>

          {hasPasscode ? (
            <button
              type="button"
              onClick={onLock}
              aria-label="Lock journal"
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-mist hover:text-ink"
            >
              <Lock className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onResume}
              className="whitespace-nowrap shrink-0 rounded-sm bg-root px-3 py-1.5 text-[12px] font-medium text-white"
            >
              Resume
            </button>
          )}
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar (64px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-rule bg-paper/95 backdrop-blur-md md:hidden pb-safe"
      >
        <div className="grid h-16 grid-cols-5">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
                  isActive ? 'text-root' : 'text-ink-soft hover:text-ink'
                }`}
              >
                <Icon
                  className="h-[20px] w-[20px]"
                  strokeWidth={isActive ? 2 : 1.5}
                />
                <span className="text-[10.5px] font-medium tracking-[0.01em] whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
