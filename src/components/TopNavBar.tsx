import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CirclePlay, Search, ShoppingBag, Store, Users, X } from 'lucide-react';
import { RobloxPlusHexIcon, RobloxSelectLogo, UserAvatar, VerifiedBadgeIcon } from './RobloxIcons';
import { formatRobuxDisplay } from './AdminPanelModal';
import { SEARCH_DIRECTORY } from '../data/plans';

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
  onSearchAction: (action: 'plus' | 'plus-500' | 'plus-1000' | 'adopt-me' | 'send-robux') => void;
  searchQueryValue?: string | null;
  onSearchCategory: (category: SearchCategory, query: string) => void;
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
  onSearchAction,
  searchQueryValue,
  onSearchCategory,
}: TopNavBarProps) {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [robuxMenuOpen, setRobuxMenuOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const robuxWrapRef = useRef<HTMLDivElement>(null);
  const gearWrapRef = useRef<HTMLDivElement>(null);
  const isDark = colorTheme === 'dark';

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
  const filteredResults = SEARCH_DIRECTORY.filter((item) =>
    item.title.toLowerCase().includes(trimmedQuery.toLowerCase())
  );

  const triggerCategorySearch = (category: SearchCategory) => {
    if (!trimmedQuery) return;
    setSearchFocused(false);
    onSearchCategory(category, trimmedQuery);
  };

  return (
    <header
      className={`h-[40px] w-full border-b px-5 flex items-center gap-4 shrink-0 z-50 relative transition-colors ${
        isDark
          ? 'bg-[#14171F] border-[#252A36] text-[#F3F4F6]'
          : 'bg-[var(--rblx-topbar-bg)] border-[var(--rblx-topbar-border)] text-[#232527]'
      }`}
    >
      {/* Left: Exact ROBLOX SELECT logo + 4 evenly spaced nav links */}
      <div className="flex items-center gap-4 lg:gap-6 min-w-0 shrink-0">
        <button
          type="button"
          onClick={() => onSelectTopTab('Robux')}
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b5fff] rounded shrink-0"
          aria-label="Roblox Select Home"
        >
          <span className={isDark ? 'invert brightness-200 inline-block' : 'inline-block'}>
            <RobloxSelectLogo />
          </span>
        </button>

        <nav
          className="hidden md:flex items-center gap-6 lg:gap-11 xl:gap-[58px] ml-1 lg:ml-2"
          aria-label="Primary navigation"
        >
          {TOP_LINKS.map((link) => {
            const isActive = activeTopTab === link;
            return (
              <button
                key={link}
                type="button"
                onClick={() => onSelectTopTab(link)}
                className={`text-[14px] leading-none py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isDark
                    ? isActive
                      ? 'font-medium text-white'
                      : 'font-medium text-[#D1D5DB] hover:text-[#6B93FF]'
                    : isActive
                      ? 'font-medium text-[#202225]'
                      : 'font-medium text-[#232527] hover:text-[#3b5fff]'
                }`}
              >
                {link}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Center: Search bar */}
      <div ref={searchWrapRef} className="relative flex-1 max-w-[376px] ml-2 lg:ml-7 hidden sm:block">
        <div
          className={`flex items-center h-[28px] w-full border rounded-[8px] px-2.5 transition-colors ${
            isDark
              ? 'bg-[#1D222E] border-[#2C3344] focus-within:border-[#4D77FF] focus-within:bg-[#161A23]'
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
          {searchFocused && (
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
              {trimmedQuery ? (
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
              ) : (
                <div className="py-1.5">
                  {filteredResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSearchAction(item.action);
                        setSearchFocused(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#f2f4f5]'
                      }`}
                    >
                      <span
                        className={`text-[12.5px] font-medium truncate ${
                          isDark ? 'text-[#F3F4F6]' : 'text-[#232527]'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span
                        className={`text-[11px] shrink-0 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        {item.category}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right: Exact PFP + Display Name (+ Badges), Bell, Robux counter, Settings, Download CTA */}
      <div className="ml-auto flex items-center gap-4 lg:gap-[22px] shrink-0">
        <button
          type="button"
          onClick={() => onSelectTopTab('Robux')}
          className="hidden lg:inline-flex items-center gap-1.5 hover:opacity-85 transition-opacity cursor-pointer"
          title={displayName}
        >
          <UserAvatar size={28} src={avatarUrl} alt={displayName} />
          <span className="inline-flex items-center gap-1">
            <span
              className={`text-[12.5px] font-medium whitespace-nowrap ${
                isDark ? 'text-[#F3F4F6]' : 'text-[#232527]'
              }`}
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
                    className={`w-[18px] h-[18px] ${isDark ? 'invert brightness-200' : ''}`}
                  />
                )}
              </span>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          className={`relative p-1 rounded-[6px] transition-colors cursor-pointer ${
            isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#e8eaee]'
          }`}
          aria-label="Notifications"
          title="Notifications"
        >
          <img
            src="/assets/ui/icon-bell.png"
            alt=""
            className={`w-[22px] h-[22px] object-contain select-none ${
              isDark ? 'invert brightness-200' : ''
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
            className={`inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-[6px] transition-colors cursor-pointer ${
              isDark ? 'text-[#F3F4F6] hover:bg-[#222836]' : 'text-[#232527] hover:bg-[#e8eaee]'
            }`}
            aria-label="Robux menu"
            title="Robux Balance"
          >
            <img
              src="/assets/ui/icon-robux-top.png"
              alt=""
              className={`w-[22px] h-[22px] object-contain select-none ${
                isDark ? 'invert brightness-200' : ''
              }`}
              draggable={false}
            />
            <span
              className={`font-['Montserrat',sans-serif] text-[15.5px] font-medium leading-none ${
                isDark ? 'text-[#F3F4F6]' : 'text-[#232527]'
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
                className={`absolute right-[-22px] top-[34px] w-[224px] border rounded-[14px] shadow-[0_6px_22px_rgba(0,0,0,0.14)] py-2 z-50 origin-top-right ${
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
            className={`p-1 rounded-[6px] transition-colors cursor-pointer ${
              isDark ? 'hover:bg-[#222836]' : 'hover:bg-[#e8eaee]'
            }`}
            aria-label="Settings"
            title="Settings"
          >
            <img
              src="/assets/ui/icon-gear.png"
              alt=""
              className={`w-[22px] h-[22px] object-contain select-none ${
                isDark ? 'invert brightness-200' : ''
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
          className="bg-[#3b5fff] hover:bg-[#2c4ee6] active:bg-[#2242cc] text-white text-[12.5px] font-bold px-3.5 h-[30px] rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center"
        >
          Download
        </button>
      </div>
    </header>
  );
}
