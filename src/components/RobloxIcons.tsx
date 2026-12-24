import React from 'react';

export function RobloxSelectLogo({ className = '' }: { className?: string }) {
  return (
    <img
      src="/assets/ui/roblox-select-logo.png"
      alt="ROBLOX SELECT"
      className={`h-[22px] w-auto select-none block ${className}`}
      draggable={false}
    />
  );
}

export function RobloxTiltLogo({ className = 'w-[22px] h-[22px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        transform="rotate(14 12 12)"
        d="M4 4H20V20H4V4ZM9.6 9.6V14.4H14.4V9.6H9.6Z"
      />
    </svg>
  );
}

export function RobloxWordmark({ className = '' }: { className?: string }) {
  const hasHeight = /\bh-\[|\bh-\d|\bh-full/.test(className);
  const needsInvert = /\btext-white\b/.test(className) && !/\binvert\b/.test(className);
  return (
    <img
      src="/assets/ui/roblox-wordmark.png"
      alt="ROBLOX"
      draggable={false}
      className={`inline-block w-auto object-contain select-none shrink-0 ${
        hasHeight ? '' : 'h-[17px]'
      } ${needsInvert ? 'brightness-0 invert' : ''} ${className}`}
    />
  );
}

export function RobloxKidsBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[5px] bg-white text-[#4E6591] font-['Plus_Jakarta_Sans',sans-serif] font-extrabold uppercase leading-none tracking-[0.04em] shadow-[0_1px_2px_rgba(15,35,95,0.16)] select-none shrink-0 ${
        compact ? 'px-[5px] py-[2.5px] text-[8.5px]' : 'px-[7px] py-[3px] text-[10px]'
      }`}
    >
      KIDS
    </span>
  );
}

export function RobloxSelectBadge({
  compact = false,
  isDark = false,
}: {
  compact?: boolean;
  isDark?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[5px] font-['Plus_Jakarta_Sans',sans-serif] font-extrabold uppercase leading-none tracking-[0.04em] select-none shrink-0 ${
        isDark
          ? 'bg-white text-[#14171F]'
          : 'bg-[#1B1D21] text-white'
      } ${compact ? 'px-[5px] py-[2.5px] text-[8.5px]' : 'px-[7px] py-[3px] text-[10px]'}`}
    >
      SELECT
    </span>
  );
}

export function UserAvatar({
  size = 24,
  src = '/assets/ui/flanguh-pfp.png',
  alt = 'flanguh',
}: {
  size?: number;
  src?: string;
  alt?: string;
}) {
  return (
    <img
      src={src || '/assets/ui/flanguh-pfp.png'}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="rounded-full shrink-0 block object-cover select-none bg-[#eceef2]"
      draggable={false}
    />
  );
}

export function HeroWireframeMesh() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-[2px] flex items-center justify-center overflow-hidden"
    >
      <img
        src="/assets/ui/hero-mesh.png"
        alt=""
        className="w-[901px] max-w-none h-[299px] object-contain select-none"
        draggable={false}
      />
    </div>
  );
}

export function SpaceSidebarPeek() {
  return (
    <img
      src="/assets/ui/space-promo.png"
      alt="Featured space experience"
      className="w-full h-full object-cover block select-none"
      draggable={false}
    />
  );
}

export function AdoptMeIconTile() {
  return (
    <div className="w-[74px] h-[74px] rounded-[12px] overflow-hidden relative shrink-0 shadow-md border border-white/15 bg-gradient-to-br from-[#2E86FF] via-[#1C5AE0] to-[#0D3292]">
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <circle cx="40" cy="36" r="30" fill="#60B2FF" opacity="0.35" />
        <rect x="13" y="13" width="44" height="36" rx="5" fill="#70C5FF" stroke="#FFFFFF" strokeWidth="2.4" />
        <rect x="18" y="18" width="34" height="26" rx="2.5" fill="#A5E4FF" />
        <path d="M18 36 Q27 29 35 35 T52 33 V44 H18 Z" fill="#4ADE80" />
        <circle cx="27" cy="25" r="3.5" fill="#FDE047" />
        <path d="M15 48 L30 36 L45 48 V64 H15 Z" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12 49 L30 34 L48 49" stroke="#B91C1C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="25" y="51" width="10" height="13" rx="5" fill="#7F1D1D" />
        <text
          x="48"
          y="69"
          fill="#FFFFFF"
          fontSize="24"
          fontWeight="900"
          fontFamily="Plus Jakarta Sans, sans-serif"
          stroke="#1E3A8A"
          strokeWidth="3.2"
          paintOrder="stroke"
        >
          +1
        </text>
      </svg>
    </div>
  );
}

export function RobloxPlusHexIcon({ className = 'w-[22px] h-[22px]' }: { className?: string }) {
  return (
    <img
      src="/assets/ui/header-plus.png"
      alt=""
      className={`${className} object-contain shrink-0 select-none`}
      draggable={false}
    />
  );
}

export function RobuxCoinIcon({ className = 'w-[20px] h-[20px]' }: { className?: string }) {
  return (
    <img
      src="/assets/ui/pill-robux.png"
      alt=""
      className={`${className} object-contain shrink-0 select-none`}
      draggable={false}
    />
  );
}

export function VerifiedBadgeIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <img
      src="/assets/ui/verified-badge.png"
      alt="Verified"
      className={`${className} object-contain shrink-0 select-none`}
      draggable={false}
    />
  );
}

export function BlueExplosionIcon({ className = 'w-[48px] h-[48px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} rounded-[8px] shrink-0 select-none overflow-hidden`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="ctrlDome" cx="50%" cy="62%" r="55%">
          <stop offset="0%" stopColor="#E0F7FF" />
          <stop offset="35%" stopColor="#38BDF8" />
          <stop offset="72%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0C192C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ctrlBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0A1322" />
          <stop offset="100%" stopColor="#142338" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="10" fill="url(#ctrlBg)" />
      <circle cx="32" cy="36" r="24" fill="url(#ctrlDome)" />
      {/* Energy dome rays & sparkles */}
      <path d="M16 39 C16 24, 48 24, 48 39 Z" fill="#38BDF8" fillOpacity="0.55" />
      <path d="M21 40 C21 28, 43 28, 43 40 Z" fill="#BAE6FD" fillOpacity="0.85" />
      <path d="M12 18 L17 23 M52 18 L47 23 M32 10 L32 17 M10 29 L16 31 M54 29 L48 31" stroke="#7DD3FC" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
      <circle cx="19" cy="14" r="1.4" fill="#E0F2FE" />
      <circle cx="46" cy="13" r="1.6" fill="#BAE6FD" />
      <circle cx="53" cy="24" r="1.2" fill="#7DD3FC" />
      {/* White smoke clouds along the base */}
      <circle cx="14" cy="45" r="7" fill="#E2E8F0" />
      <circle cx="22" cy="43" r="7.5" fill="#F8FAFC" />
      <circle cx="32" cy="45" r="8" fill="#FFFFFF" />
      <circle cx="42" cy="43" r="7.5" fill="#F8FAFC" />
      <circle cx="50" cy="45" r="7" fill="#E2E8F0" />
      <rect x="6" y="45" width="52" height="10" rx="5" fill="#F1F5F9" />
    </svg>
  );
}
