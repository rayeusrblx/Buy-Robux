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
