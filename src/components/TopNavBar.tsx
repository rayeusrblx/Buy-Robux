import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search } from 'lucide-react';
import { RobloxPlusHexIcon, RobloxSelectLogo, UserAvatar, VerifiedBadgeIcon } from './RobloxIcons';
import { formatRobuxDisplay } from './AdminPanelModal';
import { SEARCH_DIRECTORY } from '../data/plans';

export type TopTab = 'Charts' | 'Marketplace' | 'Create' | 'Robux';

export type GearMenuAction =
  | 'settings'
  | 'admin-panel'
  | 'quick-sign-in'
  | 'help-safety'
  | 'switch-accounts'
  | 'logout';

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
  onOpenSendRobux: () => void;
  onGearMenuAction: (action: GearMenuAction) => void;
  onOpenDownload: () => void;
  onSearchAction: (action: 'plus' | 'plus-500' | 'plus-1000' | 'adopt-me' | 'send-robux') => void;
}

const TOP_LINKS: TopTab[] = ['Charts', 'Marketplace', 'Create', 'Robux'];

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
  onOpenSendRobux,
  onGearMenuAction,
  onOpenDownload,
  onSearchAction,
}: TopNavBarProps) {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const gearWrapRef = useRef<HTMLDivElement>(null);
  const isDark = colorTheme === 'dark';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (!tourActive && gearWrapRef.current && !gearWrapRef.current.contains(e.target as Node)) {
        onGearMenuOpenChange(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!tourActive) onGearMenuOpenChange(false);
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

  const filteredResults = SEARCH_DIRECTORY.filter((item) =>
    item.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <header
      className={`h-[40px] w-full border-b px-5 flex items-center gap-4 shrink-0 z-50 relative transition-colors ${
        isDark
          ? 'bg-[#14171F] border-[#252A36] text-[#F3F4F6]'
          : 'bg-[#f7f7f8] border-[#e6e7eb] text-[#232527]'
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
              : 'bg-[#edeef1] border-[#e0e2e6] focus-within:border-[#b8bcc4] focus-within:bg-white'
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search Roblox"
            className={`w-full bg-transparent text-[13px] focus:outline-none ${
              isDark
                ? 'text-white placeholder-[#9CA3AF]'
                : 'text-[#232527] placeholder-[#65676b]'
            }`}
          />
        </div>

        <AnimatePresence>
          {searchFocused && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.14 }}
              className={`absolute left-0 right-0 top-[33px] border rounded-[10px] shadow-lg py-1.5 z-50 ${
                isDark ? 'bg-[#171B24] border-[#2A3142]' : 'bg-white border-[#e0e2e6]'
              }`}
            >
              {filteredResults.length > 0 ? (
                filteredResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSearchAction(item.action);
                      setSearchFocused(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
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
                    <span className={`text-[11px] shrink-0 ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                      {item.category}
                    </span>
                  </button>
                ))
              ) : (
                <div className={`px-3 py-2 text-[12px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                  No matches for "{query}"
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
          <span
            className={`text-[12.5px] font-medium whitespace-nowrap ${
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

        <button
          type="button"
          onClick={onOpenSendRobux}
          className={`inline-flex items-center gap-1.5 px-1 py-0.5 rounded-[6px] transition-colors cursor-pointer ${
            isDark ? 'text-[#F3F4F6] hover:bg-[#222836]' : 'text-[#232527] hover:bg-[#e8eaee]'
          }`}
          aria-label="Robux balance"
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
