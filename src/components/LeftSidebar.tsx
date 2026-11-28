import React from 'react';
import { RobloxPlusHexIcon, SpaceSidebarPeek, UserAvatar, VerifiedBadgeIcon } from './RobloxIcons';

export type SidebarNavId =
  | 'home'
  | 'profile'
  | 'roblox-plus'
  | 'messages'
  | 'friends'
  | 'avatar'
  | 'inventory'
  | 'trade'
  | 'communities'
  | 'newsroom'
  | 'official-store'
  | 'gift-cards';

interface LeftSidebarProps {
  activeNav: SidebarNavId;
  onSelectNav: (id: SidebarNavId) => void;
  friendRequestCount: number;
  onSubscribeClick: () => void;
  displayName: string;
  avatarUrl: string;
  verifiedBadge: boolean;
  robloxPlusBadge: boolean;
  colorTheme: 'light' | 'dark';
}

const NAV_ITEMS: { id: SidebarNavId; label: string; iconSrc: string }[] = [
  { id: 'home', label: 'Home', iconSrc: '/assets/ui/icon-home.png' },
  { id: 'profile', label: 'Profile', iconSrc: '/assets/ui/icon-profile.png' },
  { id: 'roblox-plus', label: 'Roblox Plus', iconSrc: '/assets/ui/icon-plus.png' },
  { id: 'messages', label: 'Messages', iconSrc: '/assets/ui/icon-messages.png' },
  { id: 'friends', label: 'Friends', iconSrc: '/assets/ui/icon-friends.png' },
  { id: 'avatar', label: 'Avatar', iconSrc: '/assets/ui/icon-avatar.png' },
  { id: 'inventory', label: 'Inventory', iconSrc: '/assets/ui/icon-inventory.png' },
  { id: 'trade', label: 'Trade', iconSrc: '/assets/ui/icon-trade.png' },
  { id: 'communities', label: 'Communities', iconSrc: '/assets/ui/icon-communities.png' },
  { id: 'newsroom', label: 'Newsroom', iconSrc: '/assets/ui/icon-newsroom.png' },
  { id: 'official-store', label: 'Official Store', iconSrc: '/assets/ui/icon-store.png' },
  { id: 'gift-cards', label: 'Buy Gift Cards', iconSrc: '/assets/ui/icon-gift.png' },
];

export function LeftSidebar({
  activeNav,
  onSelectNav,
  friendRequestCount,
  onSubscribeClick,
  displayName,
  avatarUrl,
  verifiedBadge,
  robloxPlusBadge,
  colorTheme,
}: LeftSidebarProps) {
  const isDark = colorTheme === 'dark';

  return (
    <aside
      aria-label="Sidebar navigation"
      className={`w-[244px] lg:w-[274px] shrink-0 h-[calc(100vh-40px)] overflow-y-scroll roblox-sidebar-scroll flex flex-col justify-between select-none transition-colors ${
        isDark ? 'bg-[#11141B] text-[#F3F4F6]' : 'bg-white text-[#232527]'
      }`}
    >
      <div className="pt-[14px] px-4 pb-2">
        {/* User row */}
        <button
          type="button"
          onClick={() => onSelectNav('profile')}
          className={`w-full h-[42px] flex items-center gap-2.5 px-2.5 mb-[6px] rounded-[8px] transition-colors cursor-pointer text-left ${
            isDark ? 'hover:bg-[#1B202C]' : 'hover:bg-[#f5f6f7]'
          }`}
        >
          <UserAvatar size={24} src={avatarUrl} alt={displayName} />
          <span
            className={`text-[14.5px] font-semibold truncate ${
              isDark ? 'text-[#F3F4F6]' : 'text-[#232527]'
            }`}
          >
            {displayName}
          </span>
          {verifiedBadge && (
            <VerifiedBadgeIcon className="w-[18px] h-[18px]" />
          )}
          {robloxPlusBadge && (
            <RobloxPlusHexIcon
              className={`w-[18px] h-[18px] ${isDark ? 'invert brightness-200' : ''}`}
            />
          )}
        </button>

        {/* Primary vertical nav list */}
        <nav>
          {NAV_ITEMS.map((item) => {
            const isExplicitNonDefault = activeNav !== 'roblox-plus' && activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`w-full h-[48px] flex items-center justify-between px-2.5 rounded-[8px] transition-colors cursor-pointer text-left ${
                  isDark
                    ? isExplicitNonDefault
                      ? 'bg-[#1F2533] font-semibold text-white'
                      : 'hover:bg-[#1B202C] font-medium text-[#E5E7EB]'
                    : isExplicitNonDefault
                      ? 'bg-[#f2f4f5] font-semibold text-[#111213]'
                      : 'hover:bg-[#f5f6f7] font-medium text-[#232527]'
                }`}
              >
                <span className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.iconSrc}
                    alt=""
                    className={`w-[24px] h-[24px] object-contain shrink-0 select-none ${
                      isDark ? 'invert brightness-200' : ''
                    }`}
                    draggable={false}
                  />
                  <span className="text-[15px] leading-tight truncate">{item.label}</span>
                </span>

                {item.id === 'friends' && friendRequestCount > 0 && (
                  <span className="w-[20px] h-[20px] rounded-full bg-[#335fff] text-white text-[11.5px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {friendRequestCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Promo card */}
        <div
          className={`mt-3 border rounded-[10px] p-3.5 ${
            isDark
              ? 'bg-[#171B24] border-[#262B38]'
              : 'bg-[#f6f6f8] border-[#dcdde3]'
          }`}
        >
          <img
            src="/assets/ui/promo-plus.png"
            alt=""
            className={`w-[22px] h-[22px] object-contain select-none ${
              isDark ? 'invert brightness-200' : ''
            }`}
            draggable={false}
          />
          <p
            className={`mt-2.5 text-[12px] leading-[1.38] font-normal ${
              isDark ? 'text-[#D1D5DB]' : 'text-[#232527]'
            }`}
          >
            More fun for less Robux.
            <br />
            Subscribe to Roblox Plus.
          </p>
          <button
            type="button"
            onClick={onSubscribeClick}
            className={`mt-3.5 text-[12.5px] font-medium underline underline-offset-2 transition-colors cursor-pointer ${
              isDark
                ? 'text-[#F3F4F6] hover:text-[#6B93FF]'
                : 'text-[#232527] hover:text-[#335fff]'
            }`}
          >
            Subscribe
          </button>
        </div>
      </div>

      {/* Bottom starry space card peek */}
      <div className="px-4 pt-1">
        <button
          type="button"
          onClick={() => onSelectNav('roblox-plus')}
          aria-label="Featured space experience"
          className="w-full h-[42px] rounded-t-[8px] overflow-hidden block cursor-pointer hover:brightness-110 transition-all"
        >
          <SpaceSidebarPeek />
        </button>
      </div>
    </aside>
  );
}
