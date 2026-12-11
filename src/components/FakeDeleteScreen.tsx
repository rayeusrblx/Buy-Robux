import React, { useEffect, useRef, useState } from 'react';

interface FakeDeleteScreenProps {
  onRestoreFromCorner: () => Promise<{ ok: boolean; needsSignIn?: boolean; error?: string }>;
  onSignInAndRestore: () => Promise<{ ok: boolean; error?: string }>;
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
  onSignInAndRestore,
}: FakeDeleteScreenProps) {
  const holdTimerRef = useRef<number | null>(null);
  const holdStartedAtRef = useRef<number | null>(null);
  const restoringRef = useRef<boolean>(false);

  const [verifyPromptOpen, setVerifyPromptOpen] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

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
          if (!res.ok && res.needsSignIn) {
            setVerifyError(null);
            setVerifyPromptOpen(true);
          } else if (!res.ok) {
            setVerifyError(res.error || 'Could not restore website.');
            setVerifyPromptOpen(true);
          }
        })
        .finally(() => {
          restoringRef.current = false;
        });
    }, RESTORE_HOLD_MS);
  };

  const handleVerifySignInClick = async () => {
    setVerifying(true);
    setVerifyError(null);
    try {
      const res = await onSignInAndRestore();
      if (!res.ok) {
        setVerifyError(res.error || 'Could not restore website.');
      } else {
        setVerifyPromptOpen(false);
      }
    } finally {
      setVerifying(false);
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

      {verifyPromptOpen && (
        <div
          className="fixed inset-0 z-[10001] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setVerifyPromptOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Restore Website"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-[16px] bg-[#111318] border border-[#272B36] text-white p-5 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
          >
            <div className="space-y-1">
              <h2 className="text-[16px] font-bold">Restore Website</h2>
              <p className="text-[12.5px] text-[#9CA3AF] leading-relaxed">
                Sign in with Google to restore access for everyone.
              </p>
            </div>

            {verifyError && (
              <p className="text-[12px] font-semibold text-[#ef4444]">{verifyError}</p>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVerifyPromptOpen(false)}
                className="flex-1 h-[40px] rounded-[10px] bg-[#1F2430] hover:bg-[#2A3142] text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={verifying}
                onClick={() => void handleVerifySignInClick()}
                className="flex-1 h-[40px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[13px] font-bold transition-colors cursor-pointer disabled:opacity-60"
              >
                {verifying ? 'Restoring...' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
