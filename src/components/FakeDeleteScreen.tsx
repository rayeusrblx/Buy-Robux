import React, { useEffect, useRef, useState } from 'react';

interface FakeDeleteScreenProps {
  onRestoreFromCorner: (passcode?: string) => Promise<{
    ok: boolean;
    needsPasscode?: boolean;
    error?: string;
  }>;
}

const RESTORE_HOLD_MS = 5000;

export function GitHubCatLogo({ className = 'w-[80px] h-[80px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 98 96"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z"
      />
    </svg>
  );
}

export function FakeDeleteScreen({
  onRestoreFromCorner,
}: FakeDeleteScreenProps) {
  const holdTimerRef = useRef<number | null>(null);
  const holdStartedAtRef = useRef<number | null>(null);
  const restoringRef = useRef<boolean>(false);

  const [retryPromptOpen, setRetryPromptOpen] = useState(false);
  const [needsPasscode, setNeedsPasscode] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [retrying, setRetrying] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdStartedAtRef.current = null;
  };

  useEffect(() => {
    return () => {
      clearHoldTimer();
    };
  }, []);

  const handleCornerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    if (restoringRef.current) return;

    clearHoldTimer();
    holdStartedAtRef.current = Date.now();

    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      if (holdStartedAtRef.current === null || restoringRef.current) return;
      holdStartedAtRef.current = null;
      restoringRef.current = true;
      void onRestoreFromCorner()
        .then((res) => {
          if (!res.ok) {
            setNeedsPasscode(Boolean(res.needsPasscode));
            setRestoreError(res.needsPasscode ? null : res.error || 'Could not restore website.');
            setPasscodeInput('');
            setRetryPromptOpen(true);
          }
        })
        .finally(() => {
          restoringRef.current = false;
        });
    }, RESTORE_HOLD_MS);
  };

  const handleRetrySubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setRetrying(true);
    setRestoreError(null);
    try {
      const res = await onRestoreFromCorner(needsPasscode ? passcodeInput : undefined);
      if (!res.ok) {
        if (res.needsPasscode) setNeedsPasscode(true);
        setRestoreError(res.error || 'Could not restore website.');
      } else {
        setRetryPromptOpen(false);
        setPasscodeInput('');
      }
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center px-6 select-none"
      role="main"
      aria-label="Website maintenance"
    >
      <div className="text-white">
        <GitHubCatLogo className="w-[82px] h-[82px] text-white" />
      </div>

      <p className="mt-6 text-white text-[18px] sm:text-[20px] font-semibold tracking-[-0.01em] text-center">
        Website shut down for matinence.
      </p>

      {/* Hidden 5-second continuous hold area in bottom-right corner */}
      <div
        aria-hidden="true"
        onPointerDown={handleCornerPointerDown}
        onPointerUp={clearHoldTimer}
        onPointerLeave={clearHoldTimer}
        onPointerCancel={clearHoldTimer}
        onContextMenu={(e) => e.preventDefault()}
        className="fixed bottom-0 right-0 w-[110px] h-[110px] z-[10000] select-none touch-none cursor-default"
      />

      {retryPromptOpen && (
        <div
          className="fixed inset-0 z-[10001] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setRetryPromptOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Restore Website"
        >
          <form
            onSubmit={(e) => void handleRetrySubmit(e)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-[16px] bg-[#111318] border border-[#272B36] text-white p-5 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
          >
            <div className="space-y-1">
              <h2 className="text-[16px] font-bold">Restore Website</h2>
              <p className="text-[12.5px] text-[#9CA3AF] leading-relaxed">
                {needsPasscode
                  ? 'Enter your admin passcode to bring the website back online.'
                  : 'Could not reach the server to restore access. Try again?'}
              </p>
            </div>

            {needsPasscode && (
              <input
                type="password"
                autoFocus
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  if (restoreError) setRestoreError(null);
                }}
                placeholder="Enter admin passcode..."
                className="w-full h-[40px] px-3 rounded-[10px] bg-[#1A1E29] border border-[#2C3344] text-white text-[13.5px] font-semibold focus:outline-none focus:border-[#2558FF]"
              />
            )}

            {restoreError && (
              <p className="text-[12px] font-semibold text-[#ef4444]">{restoreError}</p>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRetryPromptOpen(false)}
                className="flex-1 h-[40px] rounded-[10px] bg-[#1F2430] hover:bg-[#2A3142] text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={retrying}
                className="flex-1 h-[40px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[13px] font-bold transition-colors cursor-pointer disabled:opacity-60"
              >
                {retrying ? 'Restoring...' : needsPasscode ? 'Restore' : 'Retry'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
