import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BarChart2,
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Download,
  ExternalLink,
  Folder,
  Home,
  Megaphone,
  MessageSquare,
  MoreHorizontal,
  PanelLeft,
  PanelRight,
  Play,
  Search,
  ShoppingBag,
  Target,
  X,
} from 'lucide-react';

export interface CreateHubViewProps {
  username: string;
  displayName: string;
  avatarUrl: string;
  onExitToRoblox: () => void;
  onOpenAdminPanel: () => void;
}

type CreatorSectionId =
  | 'home'
  | 'creations'
  | 'learn'
  | 'store'
  | 'forum'
  | 'updates'
  | 'finances'
  | 'analytics'
  | 'ads';

interface ToolLinkItem {
  label: string;
  targetSection: CreatorSectionId;
  external?: boolean;
}

function RobloxStudioIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g transform="rotate(15 12 12)">
        <path d="M3 3 H21 V9.4 H10.2 V12.2 H3 V3 Z" fill="currentColor" />
        <path d="M21 21 H3 V14.6 H13.8 V11.8 H21 V21 Z" fill="currentColor" />
      </g>
    </svg>
  );
}

function RobloxSquareOIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g transform="rotate(15 12 12)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M3.2 3.2 H20.8 V20.8 H3.2 V3.2 Z M9.6 9.6 V14.4 H14.4 V9.6 H9.6 Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

function HeaderSidebarToggleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M8.5 5.5H16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8.5 10H16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8.5 14.5H16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M5.5 7.5L3 10L5.5 12.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const PRIMARY_NAV: { id: CreatorSectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'creations', label: 'Creations', icon: Folder },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'store', label: 'Store', icon: ShoppingBag },
  { id: 'forum', label: 'Forum', icon: MessageSquare },
  { id: 'updates', label: 'Updates', icon: Megaphone },
];

const SECONDARY_NAV: { id: CreatorSectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'finances', label: 'Finances', icon: CircleDollarSign },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'ads', label: 'Ads', icon: Target },
];

const SECTION_LABELS: Record<CreatorSectionId, string> = {
  home: 'Home',
  creations: 'Creations',
  learn: 'Learn',
  store: 'Store',
  forum: 'Forum',
  updates: 'Updates',
  finances: 'Finances',
  analytics: 'Analytics',
  ads: 'Ads',
};

const ALL_TOOLS_CREATIONS: ToolLinkItem[] = [
  { label: 'Experiences', targetSection: 'creations' },
  { label: 'Avatar items', targetSection: 'creations' },
  { label: 'Development items', targetSection: 'creations' },
  { label: 'Share links', targetSection: 'creations' },
];

const ALL_TOOLS_STORE: ToolLinkItem[] = [
  { label: 'Models', targetSection: 'store' },
  { label: 'Plugins', targetSection: 'store' },
  { label: 'Audio', targetSection: 'store' },
  { label: 'Decals', targetSection: 'store' },
];

const ALL_TOOLS_FINANCE: ToolLinkItem[] = [
  { label: 'Analytics Overview', targetSection: 'analytics' },
  { label: 'DevEx', targetSection: 'finances' },
  { label: 'Payouts', targetSection: 'finances' },
  { label: 'Roblox Wallet', targetSection: 'finances' },
  { label: 'Transactions', targetSection: 'finances' },
];

const ALL_TOOLS_ADS: ToolLinkItem[] = [
  { label: 'Ads Manager', targetSection: 'ads' },
  { label: 'Sponsored items', targetSection: 'ads', external: true },
];

export function CreateHubView({
  username,
  displayName,
  avatarUrl,
  onExitToRoblox,
  onOpenAdminPanel,
}: CreateHubViewProps) {
  const [activeSection, setActiveSection] = useState<CreatorSectionId>('home');
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [allToolsOpen, setAllToolsOpen] = useState(false);
  const [getStartedDismissed, setGetStartedDismissed] = useState(false);
  const [introPlaying, setIntroPlaying] = useState(false);

  const [studioModalOpen, setStudioModalOpen] = useState(false);
  const [studioPhase, setStudioPhase] = useState<'checking' | 'ready'>('checking');
  const [downloadStarted, setDownloadStarted] = useState(false);
  const studioTimerRef = useRef<number | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const accountName = username.trim() || displayName.trim() || 'Creator';

  const openStudioModal = () => {
    setAllToolsOpen(false);
    setStudioPhase('checking');
    setDownloadStarted(false);
    setStudioModalOpen(true);

    if (studioTimerRef.current !== null) {
      window.clearTimeout(studioTimerRef.current);
    }
    studioTimerRef.current = window.setTimeout(() => {
      studioTimerRef.current = null;
      setStudioPhase('ready');
    }, 5000);
  };

  const closeStudioModal = () => {
    if (studioTimerRef.current !== null) {
      window.clearTimeout(studioTimerRef.current);
      studioTimerRef.current = null;
    }
    setStudioModalOpen(false);
    setStudioPhase('checking');
    setDownloadStarted(false);
  };

  useEffect(() => {
    return () => {
      if (studioTimerRef.current !== null) {
        window.clearTimeout(studioTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (studioModalOpen && studioPhase === 'ready') {
          closeStudioModal();
        } else if (allToolsOpen) {
          setAllToolsOpen(false);
        }
        setNotificationsOpen(false);
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [allToolsOpen, studioModalOpen, studioPhase]);

  const handleSelectTool = (section: CreatorSectionId) => {
    setActiveSection(section);
    setAllToolsOpen(false);
  };

  return (
    <div className="flex flex-1 min-h-screen w-full bg-[#121215] text-white relative overflow-hidden select-none">
      {/* Left Creator Hub Sidebar */}
      <AnimatePresence initial={false}>
        {!sidebarHidden && (
          <motion.aside
            key="creator-sidebar"
            initial={{ x: -216, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -216, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-[216px] shrink-0 bg-[#121215] border-r border-[#202126] flex flex-col z-40"
          >
            {/* Brand Header */}
            <div className="px-4 pt-3.5 pb-2.5 flex items-center gap-2">
              <RobloxStudioIcon className="w-[22px] h-[22px] text-white shrink-0" />
              <span className="text-[17.5px] font-extrabold tracking-[0.025em] text-white leading-none">
                CREATOR
              </span>
            </div>

            {/* Active Admin Panel User Selector */}
            <div className="px-2.5 pb-2 relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[8px] hover:bg-[#1B1C21] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={avatarUrl}
                    alt={accountName}
                    referrerPolicy="no-referrer"
                    className="w-[20px] h-[20px] rounded-full object-cover bg-[#212227] shrink-0"
                  />
                  <span className="text-[13px] font-medium text-[#E5E7EB] truncate">
                    {accountName}
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
              </button>

              <AnimatePresence>
                {accountMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                    className="absolute left-2.5 right-2.5 top-[40px] rounded-[10px] bg-[#202227] border border-[#30323B] shadow-xl py-1.5 z-50"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenAdminPanel();
                      }}
                      className="w-full px-3 py-2 text-left text-[12.5px] font-medium text-[#E5E7EB] hover:bg-[#2A2C34] transition-colors cursor-pointer"
                    >
                      Change user in Admin Panel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onExitToRoblox();
                      }}
                      className="w-full px-3 py-2 text-left text-[12.5px] font-medium text-[#E5E7EB] hover:bg-[#2A2C34] transition-colors cursor-pointer"
                    >
                      Return to Roblox.com
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Primary Navigation */}
            <nav aria-label="Creator Hub Navigation" className="px-2.5 space-y-[2px]">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id && !allToolsOpen;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setAllToolsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-[8px] rounded-[8px] text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#212227] text-white font-semibold'
                        : 'text-[#D0D2D9] hover:bg-[#1A1B20] hover:text-white font-medium'
                    }`}
                  >
                    <Icon className="w-[17px] h-[17px] shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="my-2.5 mx-3 border-t border-[#222329]" />

            {/* Secondary Navigation */}
            <nav aria-label="Creator Finance and Analytics" className="px-2.5 space-y-[2px]">
              {SECONDARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id && !allToolsOpen;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setAllToolsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-[8px] rounded-[8px] text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#212227] text-white font-semibold'
                        : 'text-[#D0D2D9] hover:bg-[#1A1B20] hover:text-white font-medium'
                    }`}
                  >
                    <Icon className="w-[17px] h-[17px] shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="my-2.5 mx-3 border-t border-[#222329]" />

            {/* All Tools Trigger */}
            <div className="px-2.5">
              <button
                type="button"
                onClick={() => setAllToolsOpen((prev) => !prev)}
                aria-expanded={allToolsOpen}
                className={`w-full flex items-center gap-3 px-3 py-[8px] rounded-[8px] text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                  allToolsOpen
                    ? 'bg-[#212227] text-white font-semibold'
                    : 'text-[#D0D2D9] hover:bg-[#1A1B20] hover:text-white font-medium'
                }`}
              >
                <MoreHorizontal className="w-[17px] h-[17px] shrink-0" />
                <span>All tools</span>
              </button>
            </div>

            {/* Bottom Utility Links */}
            <div className="mt-auto px-2.5 pb-3 pt-4 space-y-[2px]">
              <button
                type="button"
                onClick={onExitToRoblox}
                className="w-full flex items-center gap-3 px-3 py-[8px] rounded-[8px] text-[13px] font-medium text-[#D0D2D9] hover:bg-[#1A1B20] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <RobloxSquareOIcon className="w-[17px] h-[17px] shrink-0" />
                <span>Roblox.com</span>
              </button>

              <button
                type="button"
                onClick={openStudioModal}
                className="w-full flex items-center gap-3 px-3 py-[8px] rounded-[8px] text-[13px] font-medium text-[#D0D2D9] hover:bg-[#1A1B20] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <RobloxStudioIcon className="w-[17px] h-[17px] shrink-0" />
                <span>Studio</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAllToolsOpen(false);
                  setSidebarHidden(true);
                }}
                className="w-full flex items-center gap-3 px-3 py-[8px] rounded-[8px] text-[13px] font-medium text-[#D0D2D9] hover:bg-[#1A1B20] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <PanelLeft className="w-[17px] h-[17px] shrink-0" />
                <span>Hide sidebar</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Creator Hub Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#121215] relative">
        {/* All Tools Slide-Out Drawer (anchored directly beside the left sidebar) */}
        <AnimatePresence>
          {allToolsOpen && (
            <>
              <motion.div
                key="all-tools-scrim"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                onClick={() => setAllToolsOpen(false)}
                className="absolute inset-0 bg-black/58 z-30"
              />

              <motion.div
                key="all-tools-drawer"
                initial={{ x: -24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -24, opacity: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                role="dialog"
                aria-label="All tools"
                className="absolute left-0 top-0 bottom-0 w-full max-w-[388px] bg-[#121215] border-r border-[#2B2D35] z-[35] flex flex-col shadow-[12px_0_40px_rgba(0,0,0,0.6)]"
              >
                {/* Drawer Header */}
                <div className="px-6 pt-5 pb-4 flex items-center justify-between">
                  <h2 className="text-[15.5px] font-bold text-white tracking-[-0.01em]">
                    All tools
                  </h2>
                  <button
                    type="button"
                    onClick={() => setAllToolsOpen(false)}
                    aria-label="Close All tools"
                    className="p-1 rounded-[6px] text-[#D0D2D9] hover:text-white hover:bg-[#212227] transition-colors cursor-pointer"
                  >
                    <X className="w-[17px] h-[17px]" strokeWidth={2} />
                  </button>
                </div>

                {/* Drawer Multi-Column Tool Directory */}
                <div className="flex-1 overflow-y-auto px-6 pb-8 space-y-6">
                  {/* Group 1: Creations & Store */}
                  <div>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                      <div>
                        <h3 className="text-[13px] font-bold text-white mb-3.5">Creations</h3>
                        <ul className="space-y-3.5">
                          {ALL_TOOLS_CREATIONS.map((tool) => (
                            <li key={tool.label}>
                              <button
                                type="button"
                                onClick={() => handleSelectTool(tool.targetSection)}
                                className="text-[13px] font-normal text-[#E0E2E8] hover:text-white transition-colors cursor-pointer text-left"
                              >
                                {tool.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-[13px] font-bold text-white mb-3.5">Store</h3>
                        <ul className="space-y-3.5">
                          {ALL_TOOLS_STORE.map((tool) => (
                            <li key={tool.label}>
                              <button
                                type="button"
                                onClick={() => handleSelectTool(tool.targetSection)}
                                className="text-[13px] font-normal text-[#E0E2E8] hover:text-white transition-colors cursor-pointer text-left"
                              >
                                {tool.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-8 gap-y-3.5 mt-5">
                      <button
                        type="button"
                        onClick={() => handleSelectTool('creations')}
                        className="text-[13px] font-bold text-white hover:text-[#93B4FF] transition-colors cursor-pointer text-left"
                      >
                        API Keys
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectTool('store')}
                        className="text-[13px] font-bold text-white hover:text-[#93B4FF] transition-colors cursor-pointer text-left"
                      >
                        Licenses
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectTool('creations')}
                        className="text-[13px] font-bold text-white hover:text-[#93B4FF] transition-colors cursor-pointer text-left"
                      >
                        OAuth 2.0 apps
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectTool('creations')}
                        className="text-[13px] font-bold text-white hover:text-[#93B4FF] transition-colors cursor-pointer text-left"
                      >
                        Translation
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-[#262830]" />

                  {/* Group 2: Finance, Analytics & Ads */}
                  <div className="grid grid-cols-2 gap-x-8">
                    <div>
                      <h3 className="text-[13px] font-bold text-white mb-3.5">Finance</h3>
                      <ul className="space-y-3.5">
                        {ALL_TOOLS_FINANCE.map((tool) => (
                          <li key={tool.label}>
                            <button
                              type="button"
                              onClick={() => handleSelectTool(tool.targetSection)}
                              className="text-[13px] font-normal text-[#E0E2E8] hover:text-white transition-colors cursor-pointer text-left"
                            >
                              {tool.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <button
                          type="button"
                          onClick={() => handleSelectTool('analytics')}
                          className="text-[13px] font-bold text-white hover:text-[#93B4FF] transition-colors cursor-pointer text-left"
                        >
                          Analytics
                        </button>
                      </div>

                      <div>
                        <h3 className="text-[13px] font-bold text-white mb-3">Ads</h3>
                        <ul className="space-y-3.5">
                          {ALL_TOOLS_ADS.map((tool) => (
                            <li key={tool.label}>
                              <button
                                type="button"
                                onClick={() => handleSelectTool(tool.targetSection)}
                                className="inline-flex items-center gap-2 text-[13px] font-normal text-[#E0E2E8] hover:text-white transition-colors cursor-pointer text-left"
                              >
                                <span>{tool.label}</span>
                                {tool.external && (
                                  <ExternalLink className="w-3.5 h-3.5 text-[#C5C8D0]" />
                                )}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => handleSelectTool('creations')}
                          className="text-[13px] font-bold text-white hover:text-[#93B4FF] transition-colors cursor-pointer text-left"
                        >
                          Intellectual property
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-[#262830]" />

                  {/* Group 3: Learn & Forum */}
                  <div className="grid grid-cols-2 gap-x-8">
                    <div>
                      <h3 className="text-[13px] font-bold text-white mb-3.5">Learn</h3>
                      <ul className="space-y-3.5">
                        <li>
                          <button
                            type="button"
                            onClick={() => handleSelectTool('learn')}
                            className="text-[13px] font-normal text-[#E0E2E8] hover:text-white transition-colors cursor-pointer text-left"
                          >
                            Get started
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleSelectTool('learn')}
                            className="text-[13px] font-normal text-[#E0E2E8] hover:text-white transition-colors cursor-pointer text-left"
                          >
                            Tutorials
                          </button>
                        </li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-[13px] font-bold text-white mb-3.5">Forum</h3>
                      <ul className="space-y-3.5">
                        <li>
                          <button
                            type="button"
                            onClick={() => handleSelectTool('updates')}
                            className="text-[13px] font-bold text-white hover:text-[#93B4FF] transition-colors cursor-pointer text-left"
                          >
                            Changelog
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleSelectTool('forum')}
                            className="text-[13px] font-bold text-white hover:text-[#93B4FF] transition-colors cursor-pointer text-left"
                          >
                            Creator programs
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Creator Top Header Bar */}
        <header className="h-[58px] px-7 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarHidden((prev) => !prev)}
              aria-label={sidebarHidden ? 'Show sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-[6px] text-[#D0D2D9] hover:text-white hover:bg-[#212227] transition-colors cursor-pointer"
            >
              <HeaderSidebarToggleIcon className="w-[17px] h-[17px]" />
            </button>
            <h1 className="text-[20px] font-bold tracking-[-0.015em] text-white">
              {SECTION_LABELS[activeSection]}
            </h1>
          </div>

          <div className="flex items-center gap-3 relative pr-4">
            <AnimatePresence>
              {searchOpen && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 220 }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.16 }}
                  className="overflow-hidden"
                >
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search Creator Hub..."
                    autoFocus
                    className="w-full h-[32px] px-3 rounded-[8px] bg-[#202227] border border-[#30323B] text-[13px] text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#4D77FF]"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search Creator Hub"
              className="p-2 rounded-[8px] text-[#D0D2D9] hover:text-white hover:bg-[#212227] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="Creator notifications"
                className="p-2 rounded-[8px] text-[#D0D2D9] hover:text-white hover:bg-[#212227] transition-colors cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" strokeWidth={1.9} />
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-[42px] w-[260px] rounded-[10px] bg-[#202227] border border-[#30323B] shadow-xl p-3.5 z-50"
                  >
                    <p className="text-[13px] font-bold text-white mb-1">Notifications</p>
                    <p className="text-[12px] text-[#9CA3AF]">
                      Signed in as <span className="text-white font-semibold">{accountName}</span>.
                      No new Creator alerts.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={onOpenAdminPanel}
              title={`Signed in as ${accountName}`}
              className="w-[28px] h-[28px] rounded-full overflow-hidden border border-[#2C2E35] hover:border-[#4D77FF] transition-colors cursor-pointer shrink-0 ml-1"
            >
              <img
                src={avatarUrl}
                alt={accountName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <div className="flex-1 overflow-y-auto px-7 lg:px-10 pt-2 pb-10 relative">
          {/* Top-right dock button matching Creator Hub screenshot */}
          <button
            type="button"
            onClick={() => setAllToolsOpen((prev) => !prev)}
            aria-label="Toggle tools panel"
            className="hidden lg:flex absolute right-4 top-2 w-[30px] h-[28px] rounded-[6px] bg-[#18191D] border border-[#2A2C34] items-center justify-center text-[#9CA3AF] hover:text-white transition-colors cursor-pointer z-10"
          >
            <PanelRight className="w-4 h-4" />
          </button>

          {activeSection === 'home' ? (
            <div className="max-w-[1190px] mx-auto pr-0 lg:pr-7 space-y-7">
              {/* Get Started Card */}
              {!getStartedDismissed && (
                <section
                  aria-label="Get Started"
                  className="rounded-[10px] bg-[#202227] border border-[#2C2E35] p-6 relative"
                >
                  <button
                    type="button"
                    onClick={() => setGetStartedDismissed(true)}
                    aria-label="Dismiss Get Started"
                    className="absolute right-5 top-5 p-1 rounded-[6px] text-[#C5C8D0] hover:text-white hover:bg-[#2A2C34] transition-colors cursor-pointer"
                  >
                    <X className="w-[16px] h-[16px]" />
                  </button>

                  <h2 className="text-[19px] font-bold text-white tracking-[-0.015em]">
                    Get Started
                  </h2>
                  <p className="text-[12.5px] text-[#B8BBC3] mt-1">
                    Watch a quick introduction to creating on Roblox, then jump into Studio
                  </p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
                    {/* Left: Pure Black Video Box */}
                    <div className="rounded-[10px] bg-black min-h-[228px] flex flex-col items-center justify-center relative overflow-hidden">
                      {introPlaying ? (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0A0B0E] via-[#131620] to-[#0A0B0E]">
                          <RobloxStudioIcon className="w-10 h-10 text-[#335FFF] mb-3" />
                          <p className="text-[14.5px] font-bold text-white">
                            Welcome to Roblox Studio
                          </p>
                          <p className="text-[12px] text-[#9CA3AF] mt-1 max-w-[290px]">
                            Build worlds, script mechanics in Luau, and publish straight to {accountName}&apos;s account.
                          </p>
                          <button
                            type="button"
                            onClick={() => setIntroPlaying(false)}
                            className="mt-4 px-3.5 py-1.5 rounded-[6px] bg-[#23262F] hover:bg-[#2E323E] text-[12px] font-semibold text-white cursor-pointer"
                          >
                            Close preview
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIntroPlaying(true)}
                          aria-label="Play Studio introduction"
                          className="w-[46px] h-[46px] rounded-full bg-white hover:scale-105 text-[#121215] flex items-center justify-center shadow-lg transition-transform cursor-pointer"
                        >
                          <Play className="w-[18px] h-[18px] fill-current ml-0.5" />
                        </button>
                      )}
                    </div>

                    {/* Right: Get Roblox Studio Card */}
                    <div className="rounded-[10px] bg-[#272930] border border-[#32343D] min-h-[228px] flex flex-col items-center justify-center p-6 text-center">
                      <RobloxStudioIcon className="w-[42px] h-[42px] text-white" />
                      <h3 className="text-[17px] font-bold text-white mt-3">
                        Get Roblox Studio
                      </h3>
                      <p className="text-[12px] text-[#B8BBC3] mt-1 max-w-[350px]">
                        Use our all-in-one creation engine to build anything you can imagine
                      </p>
                      <button
                        type="button"
                        onClick={openStudioModal}
                        className="mt-4 bg-[#D5D7DD] hover:bg-white text-[#121215] text-[13px] font-bold px-4 py-[7px] rounded-[6px] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-[15px] h-[15px]" strokeWidth={2.3} />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* Experiences Section */}
              <section aria-label="Experiences">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <button
                    type="button"
                    onClick={() => setActiveSection('creations')}
                    className="inline-flex items-center gap-1 text-[17.5px] font-bold text-white hover:text-[#D0D2D9] transition-colors cursor-pointer"
                  >
                    <span>Experiences</span>
                    <ChevronRight className="w-[17px] h-[17px] text-[#C5C8D0]" />
                  </button>

                  <button
                    type="button"
                    onClick={openStudioModal}
                    className="border border-[#30323B] bg-transparent hover:bg-[#1E1F25] text-[#E5E7EB] text-[12.5px] font-semibold px-3 py-[6px] rounded-[6px] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Create Experience</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#C5C8D0]" />
                  </button>
                </div>

                <div className="rounded-[10px] bg-[#19191E] border border-[#272830] overflow-hidden flex flex-col md:flex-row items-stretch justify-between min-h-[214px]">
                  <div className="pl-8 pr-6 py-8 flex flex-col justify-center">
                    <h3 className="text-[20px] font-bold text-white tracking-[-0.015em]">
                      Build anything you can imagine
                    </h3>
                    <p className="text-[12.5px] text-[#B8BBC3] mt-1.5">
                      Studio is an all-in-one tool for building on Roblox. Try making something today!
                    </p>
                    <button
                      type="button"
                      onClick={openStudioModal}
                      className="mt-5 w-fit bg-[#D5D7DD] hover:bg-white text-[#121215] text-[13.5px] font-bold px-4 py-[8px] rounded-[6px] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RobloxStudioIcon className="w-[16px] h-[16px] text-[#121215]" />
                      <span>Launch Studio</span>
                    </button>
                  </div>

                  <div className="self-end pt-4 shrink-0">
                    <img
                      src="/assets/ui/creator-studio-preview.png"
                      alt="Roblox Studio viewport preview"
                      referrerPolicy="no-referrer"
                      className="w-[260px] sm:w-[279px] h-auto block rounded-tl-[8px] border-t border-l border-[#2C2E35]"
                      draggable={false}
                    />
                  </div>
                </div>
              </section>
            </div>
          ) : (
            <div className="max-w-[1190px] mx-auto pr-0 lg:pr-7">
              <div className="rounded-[10px] bg-[#202227] border border-[#2C2E35] p-7">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#2C2E35]">
                  <div>
                    <h2 className="text-[20px] font-bold text-white">
                      {SECTION_LABELS[activeSection]}
                    </h2>
                    <p className="text-[13px] text-[#B8BBC3] mt-1">
                      Managing Creator Hub tools for <span className="text-white font-semibold">{accountName}</span>.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveSection('home')}
                      className="px-3.5 py-2 rounded-[6px] border border-[#30323B] bg-transparent hover:bg-[#1E1F25] text-[13px] font-semibold text-white transition-colors cursor-pointer"
                    >
                      Back to Home
                    </button>
                    <button
                      type="button"
                      onClick={openStudioModal}
                      className="px-4 py-2 rounded-[6px] bg-[#D5D7DD] hover:bg-white text-[#121215] text-[13px] font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <RobloxStudioIcon className="w-4 h-4 text-[#121215]" />
                      <span>Launch Studio</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  {[
                    {
                      title: `${SECTION_LABELS[activeSection]} Overview`,
                      desc: `Workspace configuration and creator assets synced to ${accountName}.`,
                    },
                    {
                      title: 'Studio Integration',
                      desc: 'Launch or check your local Roblox Studio installation in one click.',
                    },
                    {
                      title: 'Creator Tools',
                      desc: 'Open All tools from the left sidebar to switch directly to any tool.',
                    },
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="rounded-[10px] bg-[#19191E] border border-[#272830] p-5 flex flex-col justify-between"
                    >
                      <div>
                        <h3 className="text-[14.5px] font-bold text-white">{card.title}</h3>
                        <p className="text-[12.5px] text-[#B8BBC3] mt-1.5 leading-relaxed">
                          {card.desc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={openStudioModal}
                        className="mt-4 text-[12.5px] font-semibold text-[#789BFF] hover:text-white transition-colors cursor-pointer text-left w-fit"
                      >
                        Open in Studio →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Centered Studio Launcher / Checking Modal */}
      <AnimatePresence>
        {studioModalOpen && (
          <motion.div
            key="studio-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              if (studioPhase === 'ready') closeStudioModal();
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Roblox Studio"
            className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-[1.5px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[418px] rounded-[12px] bg-[#25272C] border border-[#303239] shadow-[0_24px_64px_rgba(0,0,0,0.65)] px-7 py-8 relative flex flex-col items-center text-center"
            >
              {studioPhase === 'ready' && (
                <button
                  type="button"
                  onClick={closeStudioModal}
                  aria-label="Close Studio modal"
                  className="absolute top-4 right-4 p-1 rounded-[6px] text-[#D1D5DB] hover:text-white hover:bg-[#303239] transition-colors cursor-pointer"
                >
                  <X className="w-[18px] h-[18px]" strokeWidth={2} />
                </button>
              )}

              <RobloxStudioIcon className="w-[74px] h-[74px] text-white" />

              {studioPhase === 'checking' ? (
                <>
                  <p className="mt-4 text-[18px] font-medium text-[#E5E7EB] tracking-[-0.01em]">
                    Checking For Roblox Studio...
                  </p>

                  {/* Continuously animated blue progress indicator */}
                  <div className="mt-6 w-full h-[5px] bg-[#6A6F81] overflow-hidden relative">
                    <motion.div
                      initial={{ left: '-22%' }}
                      animate={{ left: '100%' }}
                      transition={{
                        duration: 1.15,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      className="absolute top-0 bottom-0 w-[22%] bg-[#1446FF]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-4 text-[17.5px] font-medium text-[#E5E7EB] tracking-[-0.01em]">
                    Get started creating your own experiences!
                  </p>

                  <button
                    type="button"
                    onClick={() => setDownloadStarted(true)}
                    className="mt-6 bg-[#335FFF] hover:bg-[#274EE6] active:bg-[#1E40C8] text-white text-[15px] font-bold px-6 py-2.5 rounded-[8px] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {downloadStarted ? 'Downloading Studio...' : 'Download Studio'}
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
