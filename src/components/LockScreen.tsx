import { useState } from 'react';
import { Delete, Lock } from 'lucide-react';
import { hashPasscode } from '../utils/crypto';

interface LockScreenProps {
  passcodeHash: string;
  onUnlock: () => void;
  onResetVault: () => void;
}

export function LockScreen({
  passcodeHash,
  onUnlock,
  onResetVault,
}: LockScreenProps) {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handlePress = async (num: string) => {
    if (digits.length >= 4) return;
    const next = digits + num;
    setDigits(next);
    setError('');

    if (next.length === 4) {
      const hashed = await hashPasscode(next);
      if (hashed === passcodeHash) {
        onUnlock();
      } else {
        setError('That passcode does not match. Please try again.');
        setTimeout(() => setDigits(''), 300);
      }
    }
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 py-12">
      <div className="w-full max-w-[360px] text-center">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-rule bg-paper text-root">
          <Lock className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <p className="text-[12px] tracking-[0.06em] text-ink-soft">
          Aether to Root · Private Sanctuary
        </p>
        <h1 className="mt-2 font-serif text-[36px] leading-[1.15] font-medium text-ink">
          The Alchemy of You
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
          Enter your four-digit passcode to reopen your saved reflections.
        </p>

        {/* Digit indicators */}
        <div className="mt-8 flex items-center justify-center gap-4" aria-label="Passcode progress">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`h-3 w-3 rounded-full border transition-all duration-150 ${
                digits.length > idx
                  ? 'border-root bg-root scale-110'
                  : 'border-rule-strong bg-transparent'
              }`}
            />
          ))}
        </div>

        <div className="mt-3 min-h-[20px]">
          {error && <p className="text-[13px] text-[#8B3A2E]">{error}</p>}
        </div>

        {/* Keypad */}
        <div className="mx-auto mt-5 grid max-w-[264px] grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handlePress(digit)}
              className="flex h-16 cursor-pointer items-center justify-center rounded-full border border-rule bg-paper font-serif text-[26px] text-ink transition-colors hover:border-root/40 hover:bg-mist active:scale-[0.97]"
            >
              {digit}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handlePress('0')}
            className="flex h-16 cursor-pointer items-center justify-center rounded-full border border-rule bg-paper font-serif text-[26px] text-ink transition-colors hover:border-root/40 hover:bg-mist active:scale-[0.97]"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Delete last digit"
            className="flex h-16 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-mist hover:text-ink"
          >
            <Delete className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>

        {/* Forgotten passcode reset */}
        <div className="mt-10 border-t border-rule pt-6">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="cursor-pointer text-[13px] text-ink-soft underline decoration-rule-strong underline-offset-4 transition-colors hover:text-ink"
            >
              Forgot passcode?
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-[12.5px] leading-relaxed text-ink-muted">
                Because passcodes stay strictly in this browser, resetting removes your lock and clears locally saved entries.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer rounded-sm border border-rule px-4 py-2 text-[12.5px] font-medium text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onResetVault}
                  className="cursor-pointer rounded-sm bg-[#7D362B] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#662B22]"
                >
                  Reset & Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
