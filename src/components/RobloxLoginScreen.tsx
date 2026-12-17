import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { RobloxTiltLogo } from './RobloxIcons';

export interface LoggedInRobloxUser {
  id: number;
  username: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
}

interface RobloxLoginScreenProps {
  audioLocked: boolean;
  onUnlockAudioAttempt?: () => void;
  onLoginSuccess: (user: LoggedInRobloxUser) => void;
}

const COLLAGE_TILES = [
  '/assets/aistudio/IMG_20261214_192918_3bbf362f.jpg',
  '/assets/aistudio/IMG_20261214_193243_0fd62010.jpg',
  '/assets/aistudio/IMG_20261214_193308_b3ed524f.jpg',
  '/assets/aistudio/IMG_20261214_193342_9c24b0df.jpg',
  '/assets/aistudio/IMG_20261217_174801_0de9bcd1.jpg',
  '/assets/aistudio/Screenshot_2026-12-11_161732_06029ab5.png',
  '/assets/ui/space-promo.png',
  '/assets/ui/creator-studio-preview.png',
  '/assets/aistudio/IMG_20261214_192918_3bbf362f.jpg',
  '/assets/aistudio/IMG_20261214_193243_0fd62010.jpg',
  '/assets/aistudio/IMG_20261214_193308_b3ed524f.jpg',
  '/assets/aistudio/IMG_20261214_193342_9c24b0df.jpg',
  '/assets/aistudio/IMG_20261217_174801_0de9bcd1.jpg',
  '/assets/ui/space-promo.png',
  '/assets/aistudio/Screenshot_2026-12-11_161732_06029ab5.png',
  '/assets/ui/creator-studio-preview.png',
];

export function RobloxLoginScreen({
  audioLocked,
  onUnlockAudioAttempt,
  onLoginSuccess,
}: RobloxLoginScreenProps) {
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (audioLocked || submitting) return;

    const cleanUser = usernameInput.replace(/^@/, '').trim();
    if (!cleanUser) {
      setErrorMsg('Please enter your Roblox username.');
      return;
    }
    if (!passwordInput.trim()) {
      setErrorMsg('Please enter a password.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const resp = await fetch(`/api/roblox/user?query=${encodeURIComponent(cleanUser)}`);
      if (!resp.ok) {
        const body = (await resp.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(body.error || 'Incorrect username or Roblox account not found.');
        setSubmitting(false);
        return;
      }
      const data = (await resp.json()) as LoggedInRobloxUser;
      onLoginSuccess(data);
    } catch {
      setErrorMsg('Could not reach Roblox servers right now. Try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[105] flex flex-col bg-[#0B0D12] text-white select-none overflow-y-auto">
      {/* Dark Roblox Top Header */}
      <header className="relative z-20 bg-[#191B1F] border-b border-[#272A30] shrink-0">
        <div className="px-3 sm:px-5 h-[48px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0 max-w-[460px]">
            <RobloxTiltLogo className="w-[26px] h-[26px] text-white shrink-0" />
            <div className="flex-1 h-[34px] rounded-[8px] bg-[#22252A] border border-[#383B42] px-3 flex items-center gap-2 text-[#B8BCC4]">
              <Search className="w-4 h-4 shrink-0 text-[#9EA3AE]" strokeWidth={2} />
              <span className="text-[14px] truncate">Search</span>
            </div>
          </div>

          <button
            type="button"
            disabled={audioLocked}
            className="h-[34px] px-4 rounded-[8px] bg-[#335FFF] hover:bg-[#2950E0] text-white text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            Sign Up
          </button>
        </div>

        {/* Sub-Nav Bar (Charts, Marketplace, Create, Robux) */}
        <nav className="h-[36px] px-4 flex items-center justify-around sm:justify-center sm:gap-14 text-[13.5px] font-semibold text-[#F3F4F6]">
          <span className="whitespace-nowrap">Charts</span>
          <span className="whitespace-nowrap">Marketplace</span>
          <span className="whitespace-nowrap">Create</span>
          <span className="whitespace-nowrap">Robux</span>
        </nav>
      </header>

      {/* Collage Backdrop + Centered Login Card */}
      <main className="relative flex-1 flex items-center justify-center px-4 py-8 overflow-hidden">
        {/* Tilted Experience Tile Grid Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-18%] grid grid-cols-4 gap-5 -rotate-[14deg] opacity-45"
        >
          {COLLAGE_TILES.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="rounded-[18px] overflow-hidden bg-[#171A21] border border-white/10 shadow-xl aspect-[4/3]"
            >
              <img
                src={src}
                alt=""
                className="w-full h-full object-cover"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Dark Vignette Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(11,13,18,0.45)_0%,rgba(8,10,14,0.82)_100%)]"
        />

        {/* Login to Roblox Card */}
        <div className="relative z-10 w-full max-w-[390px] bg-[#23252A] border border-[#32353D] rounded-[4px] sm:rounded-[6px] px-6 sm:px-7 py-7 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
          <h1 className="text-[24px] sm:text-[26px] font-extrabold text-white text-center tracking-[-0.02em] mb-5">
            Login to Roblox
          </h1>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              value={usernameInput}
              disabled={audioLocked || submitting}
              onChange={(e) => {
                setUsernameInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Username/Email/Phone"
              aria-label="Username/Email/Phone"
              autoComplete="username"
              className="w-full h-[42px] px-3.5 rounded-[8px] bg-[#2D3036] border border-[#444852] focus:border-[#8D929C] text-[14.5px] text-white placeholder-[#B4B8C0] focus:outline-none transition-colors"
            />

            <input
              type="password"
              value={passwordInput}
              disabled={audioLocked || submitting}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Password"
              aria-label="Password"
              autoComplete="current-password"
              className="w-full h-[42px] px-3.5 rounded-[8px] bg-[#2D3036] border border-[#444852] focus:border-[#8D929C] text-[14.5px] text-white placeholder-[#B4B8C0] focus:outline-none transition-colors"
            />

            {errorMsg && (
              <p className="text-[12.5px] text-[#F87171] font-medium text-center pt-0.5">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={audioLocked || submitting}
              className="w-full h-[40px] rounded-[8px] border border-[#8D929C] bg-transparent hover:bg-white/10 text-white text-[15px] font-medium transition-colors cursor-pointer disabled:opacity-70"
            >
              {submitting ? 'Logging In...' : 'Log In'}
            </button>
          </form>

          <div className="text-center mt-4 mb-6">
            <button
              type="button"
              disabled={audioLocked}
              className="text-[13.5px] font-medium text-[#E5E7EB] hover:underline cursor-pointer"
            >
              Forgot Password or Username?
            </button>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={audioLocked}
              className="w-full h-[40px] rounded-[8px] bg-[#393C43] hover:bg-[#444852] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Email Me a One-Time Code
            </button>

            <button
              type="button"
              disabled={audioLocked}
              className="w-full h-[40px] rounded-[8px] bg-[#393C43] hover:bg-[#444852] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Quick Sign-in
            </button>

            <button
              type="button"
              disabled={audioLocked}
              className="w-full h-[40px] rounded-[8px] bg-[#393C43] hover:bg-[#444852] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Other sign-in options
            </button>
          </div>

          <p className="mt-6 text-center text-[13px] text-[#D1D5DB]">
            Don&rsquo;t have an account?{' '}
            <span className="font-bold text-white cursor-pointer hover:underline">
              Sign Up
            </span>
          </p>
        </div>
      </main>

      {/* Transparent Interaction Lock While Intro Audio Plays */}
      {audioLocked && (
        <div
          onPointerDown={() => onUnlockAudioAttempt?.()}
          className="fixed inset-0 z-50 bg-transparent cursor-wait"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
