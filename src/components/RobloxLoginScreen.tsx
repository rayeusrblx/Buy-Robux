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
  onSkipAudio?: () => void;
  onLoginSuccess: (user: LoggedInRobloxUser) => void;
}

// Ordered to match the dark Roblox login collage layout (SharkBite 2, 99 Nights deer, Driving Empire, Adopt Me, BedWars, etc.)
const COLLAGE_TILES = [
  '/assets/ui/login-tiles/3365661357.png',
  '/assets/ui/login-tiles/7326934954.png',
  '/assets/ui/login-tiles/4777817887.png',
  '/assets/ui/login-tiles/6035872082.png',
  '/assets/ui/login-tiles/1202096104.png',
  '/assets/ui/login-tiles/383310974.png',
  '/assets/ui/login-tiles/994732206.png',
  '/assets/ui/login-tiles/66654135.png',
  '/assets/ui/login-tiles/5203828273.png',
  '/assets/ui/login-tiles/2619619496.png',
  '/assets/ui/login-tiles/1686885941.png',
  '/assets/ui/login-tiles/3102144307.png',
  '/assets/ui/login-tiles/3365661357.png',
  '/assets/ui/login-tiles/7326934954.png',
  '/assets/ui/login-tiles/383310974.png',
  '/assets/ui/login-tiles/1202096104.png',
  '/assets/ui/login-tiles/6035872082.png',
  '/assets/ui/login-tiles/2619619496.png',
  '/assets/ui/login-tiles/994732206.png',
  '/assets/ui/login-tiles/4777817887.png',
  '/assets/ui/login-tiles/66654135.png',
  '/assets/ui/login-tiles/5203828273.png',
  '/assets/ui/login-tiles/1686885941.png',
  '/assets/ui/login-tiles/3102144307.png',
];

export function RobloxLoginScreen({
  audioLocked,
  onUnlockAudioAttempt,
  onSkipAudio,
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
    <div className="fixed inset-0 z-[105] flex flex-col bg-[#000000] text-white select-none overflow-y-auto">
      {/* Dark Roblox Top Header */}
      <header className="relative z-20 bg-[#121316] shrink-0">
        <div className="px-3 sm:px-5 h-[46px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0 sm:max-w-[430px]">
            <RobloxTiltLogo className="w-[25px] h-[25px] text-white shrink-0" />
            <div className="flex-1 h-[32px] rounded-[8px] bg-[#1A1B1F] border border-[#454850] px-3 flex items-center gap-2 text-[#C4C7CE]">
              <Search className="w-[15px] h-[15px] shrink-0 text-[#B4B7BF]" strokeWidth={2} />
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
        <nav className="h-[36px] px-2 grid grid-cols-4 items-center text-center text-[13.5px] font-semibold text-[#F3F4F6]">
          <span className="whitespace-nowrap">Charts</span>
          <span className="whitespace-nowrap">Marketplace</span>
          <span className="whitespace-nowrap">Create</span>
          <span className="whitespace-nowrap">Robux</span>
        </nav>
      </header>

      {/* Tilted Square Game Tile Collage Backdrop + Centered Login Card */}
      <main className="relative flex-1 flex items-center justify-center px-4 py-7 overflow-hidden bg-[#000000]">
        {/* Tilted Roblox Game Icons Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-20%] grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-6 gap-5 sm:gap-6 -rotate-[14deg] opacity-75"
        >
          {COLLAGE_TILES.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="rounded-[18px] overflow-hidden bg-[#101216] shadow-[0_10px_28px_rgba(0,0,0,0.75)] aspect-square"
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

        {/* Subtle Dark Scrim Matching Reference */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.22)_0%,rgba(0,0,0,0.68)_100%)]"
        />

        {/* Centered Login to Roblox Card */}
        <div className="relative z-10 w-full max-w-[376px] bg-[#24262B] rounded-[2px] px-6 sm:px-7 py-7 shadow-[0_24px_60px_rgba(0,0,0,0.72)]">
          <h1 className="text-[26px] font-extrabold text-white text-center tracking-[-0.02em] mb-5">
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
              className="w-full h-[40px] px-3.5 rounded-[7px] bg-[#2D2F35] border border-[#5D6068] focus:border-[#9CA0A8] text-[14.5px] text-white placeholder-[#C5C8CE] focus:outline-none transition-colors"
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
              className="w-full h-[40px] px-3.5 rounded-[7px] bg-[#2D2F35] border border-[#5D6068] focus:border-[#9CA0A8] text-[14.5px] text-white placeholder-[#C5C8CE] focus:outline-none transition-colors"
            />

            {errorMsg && (
              <p className="text-[12.5px] text-[#F87171] font-medium text-center pt-0.5">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={audioLocked || submitting}
              className="w-full h-[38px] rounded-[7px] border border-[#B0B3BA] bg-transparent hover:bg-white/10 text-white text-[15px] font-medium transition-colors cursor-pointer disabled:opacity-70"
            >
              {submitting ? 'Logging In...' : 'Log In'}
            </button>
          </form>

          <div className="text-center mt-4 mb-7">
            <button
              type="button"
              disabled={audioLocked}
              className="text-[14px] font-medium text-white hover:underline cursor-pointer"
            >
              Forgot Password or Username?
            </button>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={audioLocked}
              className="w-full h-[38px] rounded-[7px] bg-[#3E4148] hover:bg-[#494D55] text-white text-[14.5px] font-semibold transition-colors cursor-pointer"
            >
              Email Me a One-Time Code
            </button>

            <button
              type="button"
              disabled={audioLocked}
              className="w-full h-[38px] rounded-[7px] bg-[#3E4148] hover:bg-[#494D55] text-white text-[14.5px] font-semibold transition-colors cursor-pointer"
            >
              Quick Sign-in
            </button>

            <button
              type="button"
              disabled={audioLocked}
              className="w-full h-[38px] rounded-[7px] bg-[#3E4148] hover:bg-[#494D55] text-white text-[14.5px] font-semibold transition-colors cursor-pointer"
            >
              Other sign-in options
            </button>
          </div>

          <p className="mt-7 mb-1 text-center text-[13px] text-[#E5E7EB]">
            Don&rsquo;t have an account?{' '}
            <span className="font-bold text-white cursor-pointer hover:underline">
              Sign Up
            </span>
          </p>
        </div>
      </main>

      {/* Transparent Interaction Lock While Intro Audio Plays + Blue Skip Button */}
      {audioLocked && (
        <>
          <div
            onPointerDown={() => onUnlockAudioAttempt?.()}
            className="fixed inset-0 z-50 bg-transparent cursor-wait"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => onSkipAudio?.()}
            className="fixed bottom-5 right-5 z-[60] h-[40px] px-6 rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] active:bg-[#193FC0] text-white text-[14.5px] font-bold shadow-[0_10px_28px_rgba(37,88,255,0.45)] transition-colors cursor-pointer"
          >
            Skip
          </button>
        </>
      )}
    </div>
  );
}
