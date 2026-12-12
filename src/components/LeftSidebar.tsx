import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { DevicePreviewMode, SidebarProfileStyle, UiDesignMode } from '../data/themes';
import { RobloxPlusHexIcon, UserAvatar, VerifiedBadgeIcon } from './RobloxIcons';
import type { TopTab } from './TopNavBar';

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
  username: string;
  avatarUrl: string;
  verifiedBadge: boolean;
  robloxPlusBadge: boolean;
  sidebarProfileStyle?: SidebarProfileStyle;
  colorTheme: 'light' | 'dark';
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  activeTopTab?: TopTab;
  onSelectTopTab?: (tab: TopTab) => void;
  deviceMode?: DevicePreviewMode;
  uiDesignMode?: UiDesignMode;
}

const MOBILE_TOP_TABS: TopTab[] = ['Charts', 'Marketplace', 'Create', 'Robux'];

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
  username,
  avatarUrl,
  verifiedBadge,
  robloxPlusBadge,
  sidebarProfileStyle = 'compact',
  colorTheme,
  mobileOpen = false,
  onCloseMobile,
  activeTopTab,
  onSelectTopTab,
  deviceMode = 'pc',
  uiDesignMode = 'normal',
}: LeftSidebarProps) {
  const isDark = colorTheme === 'dark';
  const isForceMobile = deviceMode === 'mobile';
  const isForceIpad = deviceMode === 'ipad';
  const isMali = uiDesignMode === 'mali';

  const renderSidebarInner = (isMobileDrawer: boolean) => (
    <div className="pt-[10px] px-4 pb-6">
      {isMobileDrawer && (
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-black/10 dark:border-white/10">
          <div className="flex items-center gap-1.5 flex-wrap">
            {MOBILE_TOP_TABS.map((tab) => {
              const selected = activeTopTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    onSelectTopTab?.(tab);
                    onCloseMobile?.();
                  }}
                  className={`px-2.5 py-1 rounded-[7px] text-[12px] font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#335FFF] text-white'
                      : isDark
                        ? 'bg-[#1D222E] text-[#D1D5DB] hover:bg-[#262C3A]'
                        : 'bg-[#eceef2] text-[#232527] hover:bg-[#dfe2e8]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => onCloseMobile?.()}
            aria-label="Close sidebar"
            className={`p-1.5 rounded-[7px] shrink-0 cursor-pointer ${
              isDark ? 'text-[#9CA3AF] hover:bg-[#1F2533] hover:text-white' : 'text-[#606266] hover:bg-[#eceef2]'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* User row */}
      {sidebarProfileStyle === 'detailed' ? (
        <button
          type="button"
          onClick={() => {
            onSelectNav('profile');
            if (isMobileDrawer) onCloseMobile?.();
          }}
          className={`w-full flex items-center gap-3 px-2.5 py-2 mb-[8px] rounded-[10px] transition-colors cursor-pointer text-left ${
            isDark ? 'hover:bg-[#1B202C]' : 'hover:bg-[var(--rblx-hover-bg)]'
          }`}
        >
          <UserAvatar size={44} src={avatarUrl} alt={displayName} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 min-w-0">
              <span
                className={`text-[15px] font-bold leading-tight truncate ${
                  isDark ? 'text-[#F3F4F6]' : 'text-[#232527]'
                }`}
              >
                {displayName}
              </span>
              {(verifiedBadge || robloxPlusBadge) && (
                <span className="inline-flex items-center gap-[2px] shrink-0">
                  {verifiedBadge && <VerifiedBadgeIcon className="w-[17px] h-[17px]" />}
                  {robloxPlusBadge && (
                    <RobloxPlusHexIcon
                      className={`w-[17px] h-[17px] ${isDark ? 'invert brightness-200' : ''}`}
                    />
                  )}
                </span>
              )}
            </div>
            <div
              className={`text-[13px] leading-tight truncate mt-0.5 ${
                isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
              }`}
            >
              @{username}
            </div>
          </div>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            onSelectNav('profile');
            if (isMobileDrawer) onCloseMobile?.();
          }}
          className={`w-full h-[42px] flex items-center gap-2.5 px-2.5 mb-[6px] rounded-[8px] transition-colors cursor-pointer text-left ${
            isDark ? 'hover:bg-[#1B202C]' : 'hover:bg-[var(--rblx-hover-bg)]'
          }`}
        >
          <UserAvatar size={24} src={avatarUrl} alt={displayName} />
          <span className="flex items-center gap-1 min-w-0">
            <span
              className={`text-[14.5px] font-semibold truncate ${
                isDark ? 'text-[#F3F4F6]' : 'text-[#232527]'
              }`}
            >
              {displayName}
            </span>
            {(verifiedBadge || robloxPlusBadge) && (
              <span className="inline-flex items-center gap-[2px] shrink-0">
                {verifiedBadge && <VerifiedBadgeIcon className="w-[18px] h-[18px]" />}
                {robloxPlusBadge && (
                  <RobloxPlusHexIcon
                    className={`w-[18px] h-[18px] ${isDark ? 'invert brightness-200' : ''}`}
                  />
                )}
              </span>
            )}
          </span>
        </button>
      )}

      {/* Primary vertical nav list */}
      <nav className={isMali ? 'space-y-1' : ''}>
        {NAV_ITEMS.map((item) => {
          const isExplicitNonDefault = activeNav !== 'roblox-plus' && activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectNav(item.id);
                if (isMobileDrawer) onCloseMobile?.();
              }}
              className={`w-full flex items-center justify-between transition-all cursor-pointer text-left ${
                isMali ? 'h-[40px] px-3 rounded-[14px]' : 'h-[38px] px-2.5 rounded-[8px]'
              } ${
                isMali
                  ? isDark
                    ? isExplicitNonDefault
                      ? 'bg-[#10B981]/20 text-[#34D399] font-bold shadow-[inset_0_0_0_1px_rgba(52,211,153,0.3)]'
                      : 'hover:bg-[#1B2230] hover:translate-x-0.5 font-medium text-[#E5E7EB]'
                    : isExplicitNonDefault
                      ? 'bg-[#00B06F]/12 text-[#047857] font-bold shadow-[inset_0_0_0_1px_rgba(5,150,105,0.28)]'
                      : 'hover:bg-[#eef5f2] hover:translate-x-0.5 font-medium text-[#232527]'
                  : isDark
                    ? isExplicitNonDefault
                      ? 'bg-[#1F2533] font-semibold text-white'
                      : 'hover:bg-[#1B202C] font-medium text-[#E5E7EB]'
                    : isExplicitNonDefault
                      ? 'bg-[var(--rblx-pill-bg)] font-semibold text-[#111213]'
                      : 'hover:bg-[var(--rblx-hover-bg)] font-medium text-[#232527]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <img
                  src={item.iconSrc}
                  alt=""
                  className={`w-[22px] h-[22px] object-contain shrink-0 select-none ${
                    isDark ? 'invert brightness-200' : ''
                  }`}
                  draggable={false}
                />
                <span className="text-[14.5px] leading-tight truncate">{item.label}</span>
              </span>

              {item.id === 'friends' && friendRequestCount > 0 && (
                <span
                  className={`w-[20px] h-[20px] rounded-full text-white text-[11.5px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    isMali ? 'bg-[#059669]' : 'bg-[#335fff]'
                  }`}
                >
                  {friendRequestCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Promo card */}
      <div
        className={`mt-3 border transition-all ${
          isMali
            ? isDark
              ? 'rblx-mali-card-dark p-4 bg-[#171C26] border-[#293244]'
              : 'rblx-mali-card p-4 bg-white border-[#dce6e0]'
            : isDark
              ? 'rounded-[10px] p-3.5 bg-[#171B24] border-[#262B38]'
              : 'rounded-[10px] p-3.5 bg-[var(--rblx-soft-card-bg)] border-[var(--rblx-card-border)]'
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
          onClick={() => {
            onSubscribeClick();
            if (isMobileDrawer) onCloseMobile?.();
          }}
          className={
            isMali
              ? 'rblx-mali-btn-primary mt-3.5 w-full h-[36px] text-[12.5px] font-bold flex items-center justify-center cursor-pointer'
              : `mt-3.5 text-[12.5px] font-medium underline underline-offset-2 transition-colors cursor-pointer ${
                  isDark
                    ? 'text-[#F3F4F6] hover:text-[#6B93FF]'
                    : 'text-[#232527] hover:text-[#335fff]'
                }`
          }
        >
          Subscribe
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop / PC & iPad fixed sidebar */}
      <aside
        aria-label="Sidebar navigation"
        className={`${
          isForceMobile
            ? 'hidden'
            : isForceIpad
              ? 'flex w-[205px] h-full'
              : 'hidden md:flex w-[244px] lg:w-[274px] h-[calc(100vh-40px)]'
        } shrink-0 overflow-y-scroll roblox-sidebar-scroll flex-col select-none transition-colors ${
          isDark ? 'bg-[#11141B] text-[#F3F4F6]' : 'bg-[var(--rblx-page-bg)] text-[#232527]'
        }`}
      >
        {renderSidebarInner(false)}
      </aside>

      {/* Mobile slide-in sidebar drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className={`fixed inset-0 top-[40px] z-[80] ${isForceMobile ? 'flex' : 'md:hidden flex'}`}>
            <motion.div
              key="mobile-sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => onCloseMobile?.()}
              className="fixed inset-0 top-[40px] bg-black/45"
              aria-hidden="true"
            />
            <motion.aside
              key="mobile-sidebar-drawer"
              aria-label="Mobile sidebar navigation"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              className={`relative z-10 w-[268px] max-w-[82vw] h-full overflow-y-auto shadow-[8px_0_28px_rgba(0,0,0,0.22)] flex flex-col select-none ${
                isDark ? 'bg-[#11141B] text-[#F3F4F6]' : 'bg-white text-[#232527]'
              }`}
            >
              {renderSidebarInner(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
