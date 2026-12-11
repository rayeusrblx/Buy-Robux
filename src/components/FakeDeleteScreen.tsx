import React, { useRef, useState } from 'react';
import { Lock, Power, X } from 'lucide-react';

interface FakeDeleteScreenProps {
  adminToken: string | null;
  authConfigured: boolean;
  persistent: boolean;
  onAuthenticated: (token: string) => void;
  onReactivate: (overrideToken?: string) => Promise<{ ok: boolean; error?: string }>;
}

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
  adminToken,
  authConfigured,
  persistent,
  onAuthenticated,
  onReactivate,
}: FakeDeleteScreenProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const logoClicksRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });

  const handleLogoClick = () => {
    const now = Date.now();
    if (now - logoClicksRef.current.lastAt > 1200) {
      logoClicksRef.current = { count: 1, lastAt: now };
    } else {
      logoClicksRef.current = { count: logoClicksRef.current.count + 1, lastAt: now };
    }
    if (logoClicksRef.current.count >= 3) {
      logoClicksRef.current = { count: 0, lastAt: 0 };
      setError(null);
      setPasscode('');
      setModalOpen(true);
    }
  };

  const handleReactivateDirect = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await onReactivate();
      if (!res.ok) {
        setError(res.error || 'Could not re-activate the website.');
      } else {
        setModalOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passcode.trim();
    if (!clean) {
      setError('Enter your admin passcode.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (!persistent) {
        const res = await onReactivate();
        if (!res.ok) {
          setError(res.error || 'Could not re-activate the website.');
        } else {
          setModalOpen(false);
        }
        return;
      }

      const endpoint = authConfigured ? '/api/admin/login' : '/api/admin/claim';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: clean }),
      });
      const json = (await resp.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!resp.ok || !json.token) {
        setError(json.error || 'Incorrect admin passcode.');
        return;
      }

      onAuthenticated(json.token);
      const res = await onReactivate(json.token);
      if (!res.ok) {
        setError(res.error || 'Could not re-activate the website.');
        return;
      }
      setPasscode('');
      setModalOpen(false);
    } catch {
      setError('Unable to reach server. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center px-6 select-none"
      role="main"
      aria-label="Website maintenance"
    >
      <button
        type="button"
        onClick={handleLogoClick}
        aria-label="Maintenance status"
        className="text-white focus:outline-none cursor-default"
      >
        <GitHubCatLogo className="w-[82px] h-[82px] text-white" />
      </button>

      <p className="mt-6 text-white text-[18px] sm:text-[20px] font-semibold tracking-[-0.01em] text-center">
        Website shut down for matinence.
      </p>

      {/* Subtle corner admin access trigger to re-activate */}
      <button
        type="button"
        onClick={() => {
          setError(null);
          setPasscode('');
          setModalOpen(true);
        }}
        aria-label="Admin access"
        title="Admin"
        className="fixed bottom-4 right-4 p-2 rounded-[8px] text-white/15 hover:text-white/60 transition-colors cursor-pointer"
      >
        <Lock className="w-4 h-4" />
      </button>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[10000] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Re-activate Website"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-[16px] bg-[#111318] border border-[#272B36] text-white p-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <Power className="w-4 h-4 text-[#10B981]" />
                <h2 className="text-[16px] font-bold">Re-activate Website</h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="p-1 rounded-[7px] text-[#9CA3AF] hover:text-white hover:bg-[#1E232E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {adminToken || !persistent ? (
              <div className="space-y-4">
                <p className="text-[13px] text-[#9CA3AF] leading-relaxed">
                  Turn off Fake Delete to restore the website for all visitors immediately.
                </p>
                {error && <p className="text-[12px] font-semibold text-[#ef4444]">{error}</p>}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleReactivateDirect()}
                  className="w-full h-[42px] rounded-[10px] bg-[#10B981] hover:bg-[#059669] text-white text-[14px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Re-activating...' : 'Re-activate Website'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitPasscode} className="space-y-3.5">
                <p className="text-[12.5px] text-[#9CA3AF] leading-relaxed">
                  Enter your admin passcode to turn off Fake Delete and restore access for everyone.
                </p>

                <div>
                  <input
                    type="password"
                    autoFocus
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter admin passcode..."
                    className="w-full h-[42px] px-3.5 rounded-[10px] bg-[#0B0D11] border border-[#2A3142] text-white text-[14px] font-semibold placeholder-[#6B7280] focus:outline-none focus:border-[#2558FF]"
                  />
                  {error && <p className="mt-1.5 text-[12px] font-semibold text-[#ef4444]">{error}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-[42px] rounded-[10px] bg-[#10B981] hover:bg-[#059669] text-white text-[14px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Verifying...' : 'Re-activate Website'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
