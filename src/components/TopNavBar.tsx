import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CirclePlay, Menu, Search, ShoppingBag, Store, Users, X } from 'lucide-react';
import {
  RobloxKidsBadge,
  RobloxPlusHexIcon,
  RobloxSelectBadge,
  RobloxSelectLogo,
  RobloxTiltLogo,
  RobloxWordmark,
  UserAvatar,
  VerifiedBadgeIcon,
} from './RobloxIcons';
import { formatRobuxDisplay } from './AdminPanelModal';
import { AgeCheckMode, DevicePreviewMode, UiDesignMode } from '../data/themes';

export type TopTab = 'Charts' | 'Marketplace' | 'Create' | 'Robux';

export type SearchCategory = 'games' | 'people' | 'marketplace' | 'communities' | 'creator-store';

export type GearMenuAction =
  | 'settings'
  | 'admin-panel'
  | 'quick-sign-in'
  | 'help-safety'
  | 'switch-accounts'
  | 'logout';

export type RobuxMenuAction = 'buy-robux' | 'transactions' | 'redeem-codes';

interface TopNavBarProps {
  activeTopTab: TopTab;
  onSelectTopTab: (tab: TopTab) => void;
  robuxBalance: number;
  compactBalance: boolean;
  displayName: string;
  avatarUrl: string;
  verifiedBadge: boolean;
  robloxPlusBadge: boolean;
  colorTheme: 'light' | 'dark';
  friendRequestCount: number;
  gearMenuOpen: boolean;
  onGearMenuOpenChange: (open: boolean) => void;
  tourActive: boolean;
  onOpenNotifications: () => void;
  onRobuxMenuAction: (action: RobuxMenuAction) => void;
  onGearMenuAction: (action: GearMenuAction) => void;
  onOpenDownload: () => void;
  onSearchAction?: (action: 'plus' | 'plus-500' | 'plus-1000' | 'adopt-me' | 'send-robux') => void;
  searchQueryValue?: string | null;
  onSearchCategory: (category: SearchCategory, query: string) => void;
  mobileSidebarOpen?: boolean;
  onToggleMobileSidebar?: () => void;
  deviceMode?: DevicePreviewMode;
  uiDesignMode?: UiDesignMode;
  ageCheckMode?: AgeCheckMode;
  onOpenProfile?: () => void;
}

const TOP_LINKS: TopTab[] = ['Charts', 'Marketplace', 'Create', 'Robux'];

const ROBUX_MENU_ITEMS: { id: RobuxMenuAction; label: string }[] = [
  { id: 'buy-robux', label: 'Buy Robux' },
  { id: 'transactions', label: 'My Transactions' },
  { id: 'redeem-codes', label: 'Redeem Roblox Codes' },
];

const GEAR_MENU_ITEMS: { id: GearMenuAction; label: string }[] = [
  { id: 'settings', label: 'Settings' },
  { id: 'admin-panel', label: 'Admin Panel' },
  { id: 'quick-sign-in', label: 'Quick Sign In' },
  { id: 'help-safety', label: 'Help & Safety' },
  { id: 'switch-accounts', label: 'Switch Accounts' },
  { id: 'logout', label: 'Logout' },
];

export function TopNavBar({
  activeTopTab,
  onSelectTopTab,
  robuxBalance,
  compactBalance,
  displayName,
  avatarUrl,
  verifiedBadge,
  robloxPlusBadge,
  colorTheme,
  friendRequestCount,
  gearMenuOpen,
  onGearMenuOpenChange,
  tourActive,
  onOpenNotifications,
  onRobuxMenuAction,
  onGearMenuAction,
  onOpenDownload,
  searchQueryValue,
  onSearchCategory,
  mobileSidebarOpen = false,
  onToggleMobileSidebar,
  deviceMode = 'pc',
  uiDesignMode = 'normal',
  ageCheckMode = 'select',
  onOpenProfile,
}: TopNavBarProps) {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [robuxMenuOpen, setRobuxMenuOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const mobileSearchWrapRef = useRef<HTMLDivElement>(null);
  const robuxWrapRef = useRef<HTMLDivElement>(null);
  const gearWrapRef = useRef<HTMLDivElement>(null);
  const isKids = ageCheckMode === 'kids';
  const isDark = !isKids && colorTheme === 'dark';
  const isForceMobile = deviceMode === 'mobile';
  const isForceIpad = deviceMode === 'ipad';
  const isMali = uiDesignMode === 'mali';

  useEffect(() => {
    if (typeof searchQueryValue === 'string') {
      setQuery(searchQueryValue);
    }
  }, [searchQueryValue]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (robuxWrapRef.current && !robuxWrapRef.current.contains(e.target as Node)) {
        setRobuxMenuOpen(false);
      }
      if (!tourActive && gearWrapRef.current && !gearWrapRef.current.contains(e.target as Node)) {
        onGearMenuOpenChange(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!tourActive) onGearMenuOpenChange(false);
        setRobuxMenuOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [tourActive, onGearMenuOpenChange]);

  const trimmedQuery = query.trim();

  const triggerCategorySearch = (category: SearchCategory) => {
    if (!trimmedQuery) return;
    setSearchFocused(false);
    setMobileSearchOpen(false);
    onSearchCategory(category, trimmedQuery);
  };

  return (
    <header
      className={`${isMali ? 'h-[46px] backdrop-blur-md shadow-[0_4px_18px_rgba(15,23,42,0.06)]' : 'h-[40px]'} w-full border-b ${
        isForceMobile ? 'px-3 gap-2' : isForceIpad ? 'px-4 gap-3' : 'px-3 md:px-5 gap-2 md:gap-4'
      } flex items-center shrink-0 z-50 relative transition-all ${
        isKids
          ? 'bg-[#2A60FF] border-[#1D4EE0] text-white'
          : isMali
            ? isDark
              ? 'bg-[#121620]/90 border-[#263042] text-[#F3F4F6]'
              : 'bg-white/90 border-[#dce4e0] text-[#202225]'
            : isDark
              ? 'bg-[#14171F] border-[#252A36] text-[#F3F4F6]'
              : 'bg-[var(--rblx-topbar-bg)] border-[var(--rblx-topbar-border)] text-[#232527]'
      }`}
    >
      {/* Left: Mobile (3 lines + tilted block icon) / PC (logo by ageCheckMode) + 4 nav links */}
      <div
        className={`flex items-center ${
          isForceMobile ? 'gap-2' : isForceIpad ? 'gap-3' : 'gap-2 md:gap-4 lg:gap-6'
        } min-w-0 shrink-0`}
      >
        {/* Mobile-only 3-lines menu button + sideways tilted Roblox block icon (+ ageCheck badge) */}
        <div
          className={`${
            isForceMobile ? 'flex' : isForceIpad ? 'hidden' : 'flex md:hidden'
          } items-center gap-1.5 shrink-0`}
        >
          <button
            type="button"
            onClick={() => onToggleMobileSidebar?.()}
            aria-expanded={mobileSidebarOpen}
            aria-label={mobileSidebarOpen ? 'Close sidebar menu' : 'Open sidebar menu'}
            className={`p-1 -ml-1 rounded-[6px] transition-colors cursor-pointer ${
              isKids
                ? 'text-white hover:bg-white/15'
                : isDark
                  ? 'text-[#F3F4F6] hover:bg-[#222836]'
                  : 'text-[#232527] hover:bg-[#e8eaee]'
            }`}
          >
            <Menu className="w-[22px] h-[22px]" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={() => onSelectTopTab('Robux')}
            aria-label="Roblox Home"
            className={`inline-flex items-center gap-1.5 p-0.5 rounded-[6px] transition-colors cursor-pointer ${
              isKids
                ? 'text-white hover:bg-white/15'
                : isDark
                  ? 'text-[#F3F4F6] hover:bg-[#222836]'
                  : 'text-[#232527] hover:bg-[#e8eaee]'
            }`}
          >
            <RobloxTiltLogo className="w-[23px] h-[23px]" />
            {isKids && <RobloxKidsBadge compact />}
            {ageCheckMode === 'select' && <RobloxSelectBadge compact isDark={isDark} />}
          </button>
        </div>

        {/* Desktop/PC logo based on ageCheckMode */}
        <button
          type="button"
          onClick={() => onSelectTopTab('Robux')}
          className={`${
            isForceMobile ? 'hidden' : isForceIpad ? 'inline-flex' : 'hidden md:inline-flex'
          } items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b5fff] rounded shrink-0`}
          aria-label={
            isKids
              ? 'Roblox Kids Home'
              : ageCheckMode === 'select'
                ? 'Roblox Select Home'
                : 'Roblox Home'
          }
        >
          {isKids ? (
            <span className="inline-flex items-center gap-2 text-white">
              <RobloxWordmark className="h-[17px] text-white" />
              <RobloxKidsBadge />
            </span>
          ) : ageCheckMode === 'select' ? (
            <span className={isDark ? 'brightness-0 invert inline-block' : 'inline-block'}>
              <RobloxSelectLogo />
            </span>
          ) : (
            <RobloxWordmark className={`h-[17px] ${isDark ? 'text-white' : 'opacity-90'}`} />
          )}
        </button>

        <nav
          className={`${
            isForceMobile
              ? 'hidden'
              : isForceIpad
                ? 'flex items-center gap-3 ml-1'
                : isMali
                  ? 'hidden md:flex items-center gap-2 lg:gap-4 ml-1 lg:ml-2'
                  : 'hidden md:flex items-center gap-6 lg:gap-11 xl:gap-[58px] ml-1 lg:ml-2'
          }`}
          aria-label="Primary navigation"
        >
          {TOP_LINKS.map((link) => {
            const isActive = activeTopTab === link;
            return (
              <button
                key={link}
                type="button"
                onClick={() => onSelectTopTab(link)}
                className={`${isForceIpad ? 'text-[13px]' : 'text-[14px]'} leading-none whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  isKids
                    ? isMali
                      ? isActive
                        ? 'px-3.5 py-1.5 rounded-full font-bold text-[#2A60FF] bg-white shadow-xs'
                        : 'px-3 py-1.5 rounded-full font-semibold text-white/95 hover:bg-white/15 hover:text-white'
                      : isActive
                        ? 'py-1 font-bold text-white'
                        : 'py-1 font-medium text-white/90 hover:text-white'
                    : isMali
                      ? isActive
                        ? 'px-3.5 py-1.5 rounded-full font-bold text-white bg-gradient-to-b from-[#10b981] to-[#059669] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_0_#047857]'
                        : isDark
                          ? 'px-3 py-1.5 rounded-full font-semibold text-[#D1D5DB] hover:bg-[#1E2534] hover:text-white'
                          : 'px-3 py-1.5 rounded-full font-semibold text-[#232527] hover:bg-[#eaf3ef] hover:text-[#047857]'
                      : isDark
                        ? isActive
                          ? 'py-1 font-medium text-white'
                          : 'py-1 font-medium text-[#D1D5DB] hover:text-[#6B93FF]'
                        : isActive
                          ? 'py-1 font-medium text-[#202225]'
                          : 'py-1 font-medium text-[#232527] hover:text-[#3b5fff]'
                }`}
              >
                {link}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Center: Search bar */}
      <div
        ref={searchWrapRef}
        className={`relative flex-1 ${
          isForceMobile
            ? 'hidden'
            : isForceIpad
              ? 'max-w-[200px] ml-2 block'
              : 'max-w-[376px] ml-2 lg:ml-7 hidden sm:block'
        }`}
      >
        <div
          className={`flex items-center w-full border transition-all ${
            isMali
              ? 'h-[32px] rounded-full px-3.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)]'
              : 'h-[28px] rounded-[8px] px-2.5'
          } ${
            isKids
              ? 'bg-white/95 border-transparent focus-within:bg-white focus-within:border-white'
              : isDark
                ? isMali
                  ? 'bg-[#1D2330] border-[#2D374B] focus-within:border-[#10B981] focus-within:bg-[#161B25]'
                  : 'bg-[#1D222E] border-[#2C3344] focus-within:border-[#4D77FF] focus-within:bg-[#161A23]'
                : isMali
                  ? 'bg-[#f1f5f3] border-[#d6e2dc] focus-within:border-[#10B981] focus-within:bg-white'
                  : 'bg-[var(--rblx-input-bg)] border-[var(--rblx-topbar-border)] focus-within:border-[#b8bcc4] focus-within:bg-white'
          }`}
        >
          <Search
            className={`w-3.5 h-3.5 shrink-0 mr-2 ${isDark ? 'text-[#9CA3AF]' : 'text-[#65676b]'}`}
            strokeWidth={2}
          />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchFocused(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && trimmedQuery) {
                e.preventDefault();
                triggerCategorySearch('people');
              }
            }}
            placeholder="Search"
            aria-label="Search Roblox"
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            className={`w-full bg-transparent text-[13px] focus:outline-none ${
              isDark
                ? 'text-white placeholder-[#9CA3AF]'
                : 'text-[#232527] placeholder-[#65676b]'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearchFocused(true);
              }}
              aria-label="Clear search"
              className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ml-1.5 cursor-pointer transition-colors ${
                isDark
                  ? 'bg-[#363E52] hover:bg-[#47516B] text-white'
                  : 'bg-[#4b4d50] hover:bg-[#333538] text-white'
              }`}
            >
              <X className="w-2.5 h-2.5" strokeWidth={2.8} />
            </button>
          )}
        </div>

        <AnimatePresence>
          {searchFocused && trimmedQuery.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.99 }}
              transition={{ duration: 0.14 }}
              className={`absolute left-0 top-[33px] min-w-full w-[420px] max-w-[calc(100vw-32px)] border rounded-[8px] shadow-[0_10px_28px_rgba(0,0,0,0.16)] overflow-hidden z-50 ${
                isDark
                  ? 'bg-[#171B24] border-[#2A3142] divide-[#252B3B]'
                  : 'bg-white border-[#dcdfe4] divide-[#eceef2]'
              }`}
            >
              <div className={`divide-y ${isDark ? 'divide-[#252B3B]' : 'divide-[#eceef2]'}`}>
                  {/* in Games */}
                  <button
                    type="button"
                    onClick={() => triggerCategorySearch('games')}
                    className={`w-full px-4 py-3 text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#f2f4f7]'
                    }`}
                  >
                    <CirclePlay
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                      strokeWidth={1.8}
                    />
                    <span className="text-[14px] truncate">
                      <span className={isDark ? 'font-medium text-white' : 'font-medium text-[#202225]'}>
                        {trimmedQuery}
                      </span>{' '}
                      <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#8e9297]'}>in Games</span>
                    </span>
                  </button>

                  {/* in People */}
                  <button
                    type="button"
                    onClick={() => triggerCategorySearch('people')}
                    className={`w-full px-4 py-3 text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#f2f4f7]'
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      <rect
                        x="8.2"
                        y="3.5"
                        width="7.8"
                        height="7.8"
                        rx="1.4"
                        transform="rotate(-8 12.1 7.4)"
                        stroke="currentColor"
                        strokeWidth="1.75"
                      />
                      <path
                        d="M5.5 20.5c0-3.2 2.9-5.3 6.5-5.3s6.5 2.1 6.5 5.3"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="text-[14px] truncate">
                      <span className={isDark ? 'font-medium text-white' : 'font-medium text-[#202225]'}>
                        {trimmedQuery}
                      </span>{' '}
                      <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#8e9297]'}>in People</span>
                    </span>
                  </button>

                  {/* in Marketplace */}
                  <button
                    type="button"
                    onClick={() => triggerCategorySearch('marketplace')}
                    className={`w-full px-4 py-3 text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#f2f4f7]'
                    }`}
                  >
                    <ShoppingBag
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                      strokeWidth={1.8}
                    />
                    <span className="text-[14px] truncate">
                      <span className={isDark ? 'font-medium text-white' : 'font-medium text-[#202225]'}>
                        {trimmedQuery}
                      </span>{' '}
                      <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#8e9297]'}>
                        in Marketplace
                      </span>
                    </span>
                  </button>

                  {/* in Communities */}
                  <button
                    type="button"
                    onClick={() => triggerCategorySearch('communities')}
                    className={`w-full px-4 py-3 text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#f2f4f7]'
                    }`}
                  >
                    <Users
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                      strokeWidth={1.8}
                    />
                    <span className="text-[14px] truncate">
                      <span className={isDark ? 'font-medium text-white' : 'font-medium text-[#202225]'}>
                        {trimmedQuery}
                      </span>{' '}
                      <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#8e9297]'}>
                        in Communities
                      </span>
                    </span>
                  </button>

                  {/* in Creator Store */}
                  <button
                    type="button"
                    onClick={() => triggerCategorySearch('creator-store')}
                    className={`w-full px-4 py-3 text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#f2f4f7]'
                    }`}
                  >
                    <Store
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                      strokeWidth={1.8}
                    />
                    <span className="text-[14px] truncate">
                      <span className={isDark ? 'font-medium text-white' : 'font-medium text-[#202225]'}>
                        {trimmedQuery}
                      </span>{' '}
                      <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#8e9297]'}>
                        in Creator Store
                      </span>
                    </span>
                  </button>
                </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right: Mobile Search trigger + Exact PFP + Display Name (+ Badges), Bell, Robux counter, Settings, Download CTA */}
      <div
        className={`ml-auto flex items-center ${
          isForceMobile ? 'gap-2' : isForceIpad ? 'gap-2.5' : 'gap-2 sm:gap-4 lg:gap-[22px]'
        } shrink-0`}
      >
        {/* Mobile-only compact search icon */}
        <button
          type="button"
          onClick={() => {
            setMobileSearchOpen((v) => !v);
            setSearchFocused(true);
          }}
          aria-label="Search"
          title="Search"
          className={`${
            isForceMobile ? 'inline-flex' : isForceIpad ? 'hidden' : 'sm:hidden'
          } p-1 rounded-[6px] transition-colors cursor-pointer ${
            isKids
              ? 'text-white hover:bg-white/15'
              : isDark
                ? 'text-[#F3F4F6] hover:bg-[#222836]'
                : 'text-[#232527] hover:bg-[#e8eaee]'
          }`}
        >
          <Search className="w-[19px] h-[19px]" strokeWidth={2.1} />
        </button>
        <button
          type="button"
          onClick={() => (onOpenProfile ? onOpenProfile() : onSelectTopTab('Robux'))}
          className="inline-flex items-center gap-1.5 hover:opacity-85 transition-opacity cursor-pointer shrink-0"
          title={`View ${displayName}'s profile`}
          aria-label={`View ${displayName}'s profile`}
        >
          <UserAvatar size={isForceMobile ? 24 : 28} src={avatarUrl} alt={displayName} />
          <span
            className={`${
              isForceMobile ? 'hidden' : isForceIpad ? 'inline-flex' : 'hidden sm:inline-flex'
            } items-center gap-1`}
          >
            <span
              className={`text-[12.5px] font-medium whitespace-nowrap ${
                isForceIpad ? 'max-w-[110px] truncate' : ''
              } ${isKids || isDark ? 'text-white' : 'text-[#232527]'}`}
            >
              {displayName}
            </span>
            {(verifiedBadge || robloxPlusBadge) && (
              <span className="inline-flex items-center gap-[2px] shrink-0">
                {verifiedBadge && (
                  <VerifiedBadgeIcon className="w-[18px] h-[18px]" />
                )}
                {robloxPlusBadge && (
                  <RobloxPlusHexIcon
                    className={`w-[18px] h-[18px] ${isKids || isDark ? 'brightness-0 invert' : ''}`}
                  />
                )}
              </span>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          className={`relative transition-all cursor-pointer ${
            isKids
              ? isMali
                ? 'p-1.5 rounded-full bg-white/15 border border-white/25 hover:bg-white/25'
                : 'p-1 rounded-[6px] hover:bg-white/15'
              : isMali
                ? isDark
                  ? 'p-1.5 rounded-full bg-[#1C2230] border border-[#2C364A] hover:bg-[#252D3F]'
                  : 'p-1.5 rounded-full bg-[#f1f5f3] border border-[#dce6e0] hover:bg-[#e4eee9]'
                : isDark
                  ? 'p-1 rounded-[6px] hover:bg-[#222836]'
                  : 'p-1 rounded-[6px] hover:bg-[#e8eaee]'
          }`}
          aria-label="Notifications"
          title="Notifications"
        >
          <img
            src="/assets/ui/icon-bell.png"
            alt=""
            className={`w-[22px] h-[22px] object-contain select-none ${
              isKids || isDark ? 'brightness-0 invert' : ''
            }`}
            draggable={false}
          />
          {friendRequestCount > 0 && (
            <span className="sr-only">{friendRequestCount} pending notifications</span>
          )}
        </button>

        <div ref={robuxWrapRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setRobuxMenuOpen((prev) => !prev);
              if (!tourActive) onGearMenuOpenChange(false);
            }}
            aria-expanded={robuxMenuOpen}
            aria-haspopup="menu"
            className={`inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              isKids
                ? isMali
                  ? 'px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white hover:bg-white/25 shadow-xs'
                  : 'px-1.5 py-0.5 rounded-[6px] text-white hover:bg-white/15'
                : isMali
                  ? isDark
                    ? 'px-3 py-1 rounded-full bg-[#1C2230] border border-[#2C364A] text-[#F3F4F6] hover:bg-[#252D3F] shadow-xs'
                    : 'px-3 py-1 rounded-full bg-[#f1f5f3] border border-[#dce6e0] text-[#232527] hover:bg-[#e4eee9] shadow-xs'
                  : isDark
                    ? 'px-1.5 py-0.5 rounded-[6px] text-[#F3F4F6] hover:bg-[#222836]'
                    : 'px-1.5 py-0.5 rounded-[6px] text-[#232527] hover:bg-[#e8eaee]'
            }`}
            aria-label="Robux menu"
            title="Robux Balance"
          >
            <img
              src="/assets/ui/icon-robux-top.png"
              alt=""
              className={`w-[22px] h-[22px] object-contain select-none ${
                isKids || isDark ? 'brightness-0 invert' : ''
              }`}
              draggable={false}
            />
            <span
              className={`font-['Montserrat',sans-serif] text-[15.5px] font-medium leading-none ${
                isKids || isDark ? 'text-white' : 'text-[#232527]'
              }`}
            >
              {formatRobuxDisplay(robuxBalance, compactBalance)}
            </span>
          </button>

          <AnimatePresence>
            {robuxMenuOpen && (
              <motion.div
                role="menu"
                aria-label="Robux menu"
                initial={{ opacity: 0, y: -6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={{ duration: 0.14 }}
                className={`absolute right-[-22px] top-[34px] w-[224px] border ${
                  isMali ? 'rounded-[20px]' : 'rounded-[14px]'
                } shadow-[0_6px_22px_rgba(0,0,0,0.14)] py-2 z-50 origin-top-right ${
                  isDark
                    ? 'bg-[#171B24] border-[#2A3142]'
                    : 'bg-white border-[#e2e4e9]'
                }`}
              >
                {ROBUX_MENU_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setRobuxMenuOpen(false);
                      onRobuxMenuAction(item.id);
                    }}
                    className={`w-full text-left px-5 py-[11px] text-[15px] font-normal transition-colors cursor-pointer whitespace-nowrap ${
                      isDark
                        ? 'text-[#F3F4F6] hover:bg-[#222836]'
                        : 'text-[#232527] hover:bg-[#f2f4f7]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div ref={gearWrapRef} className="relative">
          <button
            type="button"
            data-tour="gear-button"
            onClick={() => onGearMenuOpenChange(!gearMenuOpen)}
            aria-expanded={gearMenuOpen}
            aria-haspopup="menu"
            className={`transition-all cursor-pointer ${
              isKids
                ? isMali
                  ? 'p-1.5 rounded-full bg-white/15 border border-white/25 hover:bg-white/25'
                  : 'p-1 rounded-[6px] hover:bg-white/15'
                : isMali
                  ? isDark
                    ? 'p-1.5 rounded-full bg-[#1C2230] border border-[#2C364A] hover:bg-[#252D3F]'
                    : 'p-1.5 rounded-full bg-[#f1f5f3] border border-[#dce6e0] hover:bg-[#e4eee9]'
                  : isDark
                    ? 'p-1 rounded-[6px] hover:bg-[#222836]'
                    : 'p-1 rounded-[6px] hover:bg-[#e8eaee]'
            }`}
            aria-label="Settings"
            title="Settings"
          >
            <img
              src="/assets/ui/icon-gear.png"
              alt=""
              className={`w-[22px] h-[22px] object-contain select-none ${
                isKids || isDark ? 'brightness-0 invert' : ''
              }`}
              draggable={false}
            />
          </button>

          <AnimatePresence>
            {gearMenuOpen && (
              <motion.div
                role="menu"
                aria-label="Account menu"
                initial={{ opacity: 0, y: -6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={{ duration: 0.14 }}
                className={`absolute right-[-14px] top-[34px] w-[204px] border rounded-[14px] shadow-[0_4px_16px_rgba(0,0,0,0.12)] py-2.5 z-50 origin-top-right ${
                  isDark
                    ? 'bg-[#171B24] border-[#2A3142]'
                    : 'bg-[#f7f7f8] border-[#dcdde3]'
                }`}
              >
                {GEAR_MENU_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    data-tour={item.id === 'admin-panel' ? 'admin-panel-button' : undefined}
                    onClick={() => {
                      onGearMenuOpenChange(false);
                      onGearMenuAction(item.id);
                    }}
                    className={`w-full text-left px-6 py-[11px] text-[15px] font-normal transition-colors cursor-pointer whitespace-nowrap ${
                      isDark
                        ? 'text-[#F3F4F6] hover:bg-[#222836]'
                        : 'text-[#232527] hover:bg-[#eceef1]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={onOpenDownload}
          className={`${
            isKids
              ? 'bg-white hover:bg-[#eff4ff] active:bg-[#e2ebff] text-[#2A60FF]'
              : 'bg-[#3b5fff] hover:bg-[#2c4ee6] active:bg-[#2242cc] text-white'
          } ${
            isForceMobile
              ? 'text-[11.5px] px-2.5 h-[28px]'
              : 'text-[11.5px] sm:text-[12.5px] px-2.5 sm:px-3.5 h-[28px] sm:h-[30px]'
          } font-bold rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center`}
        >
          Download
        </button>
      </div>

      {/* Mobile expandable search bar dropdown */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            ref={mobileSearchWrapRef}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className={`${
              isForceMobile ? 'block' : 'sm:hidden'
            } fixed top-[40px] left-0 right-0 z-50 border-b px-3 py-2.5 shadow-md ${
              isDark ? 'bg-[#14171F] border-[#252A36]' : 'bg-white border-[#dcdfe4]'
            }`}
          >
            <div
              className={`flex items-center h-[34px] w-full border rounded-[8px] px-2.5 ${
                isDark
                  ? 'bg-[#1D222E] border-[#2C3344] focus-within:border-[#4D77FF]'
                  : 'bg-[#f4f5f7] border-[#dcdfe4] focus-within:border-[#b8bcc4] focus-within:bg-white'
              }`}
            >
              <Search
                className={`w-4 h-4 shrink-0 mr-2 ${isDark ? 'text-[#9CA3AF]' : 'text-[#65676b]'}`}
              />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && trimmedQuery) {
                    e.preventDefault();
                    triggerCategorySearch('people');
                  } else if (e.key === 'Escape') {
                    setMobileSearchOpen(false);
                  }
                }}
                placeholder="Search Roblox users, games..."
                className={`w-full bg-transparent text-[13.5px] focus:outline-none ${
                  isDark ? 'text-white placeholder-[#9CA3AF]' : 'text-[#232527] placeholder-[#65676b]'
                }`}
              />
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                aria-label="Close search"
                className={`p-1 ml-1 rounded cursor-pointer ${
                  isDark ? 'text-[#9CA3AF] hover:text-white' : 'text-[#65676b] hover:text-[#232527]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {trimmedQuery.length > 0 && (
              <div
                className={`mt-2 rounded-[8px] border divide-y overflow-hidden ${
                  isDark
                    ? 'bg-[#171B24] border-[#2A3142] divide-[#252B3B]'
                    : 'bg-white border-[#dcdfe4] divide-[#eceef2]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => triggerCategorySearch('people')}
                  className={`w-full px-3.5 py-2.5 text-left text-[13.5px] flex items-center gap-2.5 cursor-pointer ${
                    isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#f2f4f7]'
                  }`}
                >
                  <span className="font-medium">{trimmedQuery}</span>
                  <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#8e9297]'}>in People</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerCategorySearch('marketplace')}
                  className={`w-full px-3.5 py-2.5 text-left text-[13.5px] flex items-center gap-2.5 cursor-pointer ${
                    isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#f2f4f7]'
                  }`}
                >
                  <span className="font-medium">{trimmedQuery}</span>
                  <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#8e9297]'}>in Marketplace</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerCategorySearch('games')}
                  className={`w-full px-3.5 py-2.5 text-left text-[13.5px] flex items-center gap-2.5 cursor-pointer ${
                    isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#f2f4f7]'
                  }`}
                >
                  <span className="font-medium">{trimmedQuery}</span>
                  <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#8e9297]'}>in Games</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
