import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Calendar, Check, Info, Search, Users, X } from 'lucide-react';
import { AdminFriend, ConfirmationStyle, formatRobuxDisplay } from './AdminPanelModal';
import { RobloxPlusHexIcon, RobuxCoinIcon, VerifiedBadgeIcon } from './RobloxIcons';
import { ConfirmationTickColor, SendProcessingStyle } from '../data/themes';

interface RecipientProfile {
  id: number | null;
  displayName: string;
  username: string;
  avatarUrl?: string;
  avatarColor?: string;
  hasVerifiedBadge: boolean;
  hasRobloxPlus?: boolean;
  createdYear: number | null;
  friendsCount: number | null;
}

interface SearchApiPerson {
  id: number;
  username: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
}

interface UserApiDetail {
  id: number;
  username: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
  createdYear: number | null;
  friendsCount: number | null;
}

type ModalStep =
  | 'pick-recipient'
  | 'enter-amount'
  | 'confirm-send'
  | 'insufficient-robux'
  | 'success';

interface SendRobuxModalProps {
  open: boolean;
  robuxBalance: number;
  compactBalance: boolean;
  friends: AdminFriend[];
  initialRecipient?: AdminFriend | null;
  confirmationStyle: ConfirmationStyle;
  sendProcessingStyle?: SendProcessingStyle;
  tickColor?: ConfirmationTickColor;
  colorTheme?: 'light' | 'dark';
  onClose: () => void;
  onSend: (recipient: string, amount: number) => void;
  onNavigateToBuyRobux?: () => void;
}

const AMOUNT_PRESETS = [25, 50, 100, 200];

export function SendRobuxModal({
  open,
  robuxBalance,
  compactBalance,
  friends,
  initialRecipient = null,
  confirmationStyle,
  sendProcessingStyle = 'button',
  tickColor = 'black',
  colorTheme = 'light',
  onClose,
  onSend,
  onNavigateToBuyRobux,
}: SendRobuxModalProps) {
  const [step, setStep] = useState<ModalStep>('pick-recipient');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchApiPerson[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [selectedRecipient, setSelectedRecipient] = useState<RecipientProfile | null>(null);
  const [amountStr, setAmountStr] = useState('0');
  const [sentAmount, setSentAmount] = useState(0);
  const [remainingBalanceSnapshot, setRemainingBalanceSnapshot] = useState(robuxBalance);
  const [isSending, setIsSending] = useState(false);

  const amountInputRef = useRef<HTMLInputElement>(null);
  const sendTimerRef = useRef<number | null>(null);
  const isDark = colorTheme === 'dark';

  const hydrateRecipientDetails = async (query: string, current: RecipientProfile) => {
    try {
      const resp = await fetch(`/api/roblox/user?query=${encodeURIComponent(query)}`);
      if (!resp.ok) return;
      const data = (await resp.json()) as UserApiDetail;
      setSelectedRecipient((prev) => {
        if (!prev || prev.username.toLowerCase() !== current.username.toLowerCase()) {
          return prev;
        }
        return {
          ...prev,
          id: data.id,
          displayName: data.displayName || prev.displayName,
          username: data.username || prev.username,
          hasVerifiedBadge: data.hasVerifiedBadge,
          avatarUrl: data.avatarUrl ?? prev.avatarUrl,
          createdYear: data.createdYear,
          friendsCount: data.friendsCount,
        };
      });
    } catch {
      // Keep partial recipient fields if offline
    }
  };

  useEffect(() => {
    if (!open) {
      if (sendTimerRef.current !== null) {
        window.clearTimeout(sendTimerRef.current);
        sendTimerRef.current = null;
      }
      setIsSending(false);
      return;
    }
    setIsSending(false);
    setSearchQuery('');
    setSearchResults([]);
    setAmountStr('0');
    setSentAmount(0);

    if (initialRecipient) {
      const profile: RecipientProfile = {
        id: /^\d+$/.test(initialRecipient.id.replace(/^f-/, ''))
          ? Number(initialRecipient.id.replace(/^f-/, ''))
          : null,
        displayName: initialRecipient.displayName,
        username: initialRecipient.username,
        avatarUrl: initialRecipient.avatarUrl,
        avatarColor: initialRecipient.avatarColor,
        hasVerifiedBadge: false,
        hasRobloxPlus: true,
        createdYear: null,
        friendsCount: null,
      };
      setSelectedRecipient(profile);
      setStep('enter-amount');
      void hydrateRecipientDetails(initialRecipient.username, profile);
    } else {
      setSelectedRecipient(null);
      setStep('pick-recipient');
    }
  }, [open, initialRecipient]);

  useEffect(() => {
    return () => {
      if (sendTimerRef.current !== null) {
        window.clearTimeout(sendTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (open && step === 'enter-amount') {
      const id = window.setTimeout(() => {
        amountInputRef.current?.focus();
        amountInputRef.current?.select();
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, [open, step]);

  useEffect(() => {
    if (!open || step !== 'pick-recipient') return;
    const trimmed = searchQuery.replace(/^@/, '').trim();
    if (!trimmed) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setIsSearching(true);

    const timer = window.setTimeout(async () => {
      try {
        if (/^\d+$/.test(trimmed)) {
          const resp = await fetch(`/api/roblox/user?query=${encodeURIComponent(trimmed)}`, {
            signal: controller.signal,
          });
          if (!cancelled && resp.ok) {
            const u = (await resp.json()) as UserApiDetail;
            setSearchResults([
              {
                id: u.id,
                username: u.username,
                displayName: u.displayName,
                hasVerifiedBadge: u.hasVerifiedBadge,
                avatarUrl: u.avatarUrl,
              },
            ]);
            setIsSearching(false);
            return;
          }
        }

        const resp = await fetch(`/api/roblox/search?query=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!cancelled && resp.ok) {
          const json = (await resp.json()) as { data?: SearchApiPerson[] };
          const list = json.data ?? [];
          if (list.length > 0) {
            setSearchResults(list);
            setIsSearching(false);
            return;
          }
        }

        // Fallback to exact username lookup if search returned empty or failed
        const fallbackResp = await fetch(
          `/api/roblox/user?query=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!cancelled && fallbackResp.ok) {
          const u = (await fallbackResp.json()) as UserApiDetail;
          setSearchResults([
            {
              id: u.id,
              username: u.username,
              displayName: u.displayName,
              hasVerifiedBadge: u.hasVerifiedBadge,
              avatarUrl: u.avatarUrl,
            },
          ]);
        } else if (!cancelled) {
          setSearchResults([]);
        }
      } catch {
        if (!cancelled && !controller.signal.aborted) {
          setSearchResults([]);
        }
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 360);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, step, searchQuery]);

  const parsedAmount = Math.max(0, parseInt(amountStr.replace(/,/g, '') || '0', 10) || 0);
  const canProceedFromAmount = parsedAmount > 0;
  const headerBalance =
    step === 'success' ? remainingBalanceSnapshot : robuxBalance;

  const handleSelectFriend = (friend: AdminFriend) => {
    const numericId = friend.id.replace(/^f-/, '');
    const profile: RecipientProfile = {
      id: /^\d+$/.test(numericId) ? Number(numericId) : null,
      displayName: friend.displayName,
      username: friend.username,
      avatarUrl: friend.avatarUrl,
      avatarColor: friend.avatarColor,
      hasVerifiedBadge: false,
      hasRobloxPlus: true,
      createdYear: null,
      friendsCount: null,
    };
    setSelectedRecipient(profile);
    setAmountStr('0');
    setStep('enter-amount');
    void hydrateRecipientDetails(friend.username, profile);
  };

  const handleSelectSearchPerson = (person: SearchApiPerson) => {
    const profile: RecipientProfile = {
      id: person.id,
      displayName: person.displayName,
      username: person.username,
      avatarUrl: person.avatarUrl ?? undefined,
      hasVerifiedBadge: person.hasVerifiedBadge,
      hasRobloxPlus: false,
      createdYear: null,
      friendsCount: null,
    };
    setSelectedRecipient(profile);
    setAmountStr('0');
    setStep('enter-amount');
    void hydrateRecipientDetails(String(person.id), profile);
  };

  const handleConfirmSend = () => {
    if (isSending || !selectedRecipient || parsedAmount <= 0) return;
    if (parsedAmount > robuxBalance) {
      setStep('insufficient-robux');
      return;
    }
    const recipientName = selectedRecipient.displayName;
    const amountToSend = parsedAmount;
    const nextBalance = Math.max(0, robuxBalance - amountToSend);

    setIsSending(true);
    if (sendTimerRef.current !== null) {
      window.clearTimeout(sendTimerRef.current);
    }
    sendTimerRef.current = window.setTimeout(() => {
      sendTimerRef.current = null;
      setIsSending(false);
      setSentAmount(amountToSend);
      setRemainingBalanceSnapshot(nextBalance);
      onSend(recipientName, amountToSend);
      if (confirmationStyle === 'modal') {
        setStep('success');
      } else {
        onClose();
      }
    }, 3000);
  };

  const currentYear = new Date().getUTCFullYear();
  const yearsJoined =
    selectedRecipient?.createdYear != null
      ? Math.max(1, currentYear - selectedRecipient.createdYear)
      : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="send-robux-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1.5px] flex items-center justify-center p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Send Robux"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[495px] rounded-[18px] shadow-[0_24px_60px_rgba(0,0,0,0.22)] overflow-hidden transition-colors ${
              isDark
                ? 'bg-[#171B24] border border-[#2A3142] text-[#F3F4F6]'
                : 'bg-white text-[#202225]'
            }`}
          >
            {/* Modal Header */}
            <div className="px-6 pt-5 pb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <RobloxPlusHexIcon
                  className={`w-[24px] h-[24px] ${isDark ? 'brightness-0 invert' : ''}`}
                />
                <h2 className="text-[18.5px] font-bold tracking-[-0.015em]">Send Robux</h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-1.5">
                  <RobuxCoinIcon
                    className={`w-[18px] h-[18px] ${isDark ? 'brightness-0 invert' : ''}`}
                  />
                  <span className="font-['Montserrat',sans-serif] text-[15px] font-semibold tabular-nums">
                    {formatRobuxDisplay(headerBalance, compactBalance)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Send Robux"
                  className={`w-[32px] h-[32px] rounded-[8px] flex items-center justify-center transition-colors cursor-pointer ${
                    step === 'enter-amount' || step === 'confirm-send'
                      ? isDark
                        ? 'bg-[#222836] hover:bg-[#2C3344] text-[#D1D5DB]'
                        : 'bg-[#f2f3f5] hover:bg-[#e5e7ec] text-[#202225]'
                      : isDark
                        ? 'hover:bg-[#222836] text-[#9CA3AF] hover:text-white'
                        : 'hover:bg-[#f2f3f5] text-[#4B5563] hover:text-[#202225]'
                  }`}
                >
                  <X className="w-[18px] h-[18px]" strokeWidth={2} />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {/* STEP 1: Friend Picker & Live Search */}
              {step === 'pick-recipient' && (
                <motion.div
                  key="step-pick"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  className="px-6 pb-6 pt-2"
                >
                  {/* Search Pill Input */}
                  <div
                    className={`h-[44px] rounded-full px-4 flex items-center gap-2.5 transition-all ${
                      searchFocused
                        ? isDark
                          ? 'border-[2px] border-[#3B68FF] bg-[#11141B]'
                          : 'border-[2px] border-[#335FFF] bg-white'
                        : isDark
                          ? 'border border-[#2D3548] bg-[#11141B]'
                          : 'border border-[#dcdde3] bg-white'
                    }`}
                  >
                    <Search
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                      strokeWidth={2}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      spellCheck={false}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() => setSearchFocused(false)}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search"
                      aria-label="Search Roblox users"
                      className={`w-full bg-transparent text-[15px] focus:outline-none ${
                        isDark
                          ? 'text-white placeholder-[#9CA3AF]'
                          : 'text-[#202225] placeholder-[#606266]'
                      }`}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className={`p-1 rounded-full cursor-pointer ${
                          isDark
                            ? 'text-[#9CA3AF] hover:text-white'
                            : 'text-[#606266] hover:text-[#202225]'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Empty Search -> My friends list */}
                  {!searchQuery.trim() ? (
                    <div className="mt-4">
                      <div className="text-[15.5px] font-bold mb-2.5">
                        My friends ({friends.length})
                      </div>

                      {friends.length === 0 ? (
                        <div
                          className={`py-8 px-4 text-center rounded-[12px] border text-[13px] ${
                            isDark
                              ? 'border-[#262B38] text-[#9CA3AF]'
                              : 'border-[#eceef2] text-[#606266]'
                          }`}
                        >
                          No friends added yet
                        </div>
                      ) : (
                        <div className="space-y-1 max-h-[268px] overflow-y-auto pr-1">
                          {friends.map((friend) => (
                            <button
                              key={friend.id}
                              type="button"
                              onClick={() => handleSelectFriend(friend)}
                              className={`w-full flex items-center gap-3.5 px-2 py-2 rounded-[12px] text-left transition-colors cursor-pointer ${
                                isDark ? 'hover:bg-[#1E2432]' : 'hover:bg-[#f4f5f7]'
                              }`}
                            >
                              {friend.avatarUrl ? (
                                <img
                                  src={friend.avatarUrl}
                                  alt={friend.displayName}
                                  className="w-[46px] h-[46px] rounded-full object-cover shrink-0 bg-[#eceef2]"
                                />
                              ) : (
                                <div
                                  style={{ backgroundColor: friend.avatarColor }}
                                  className="w-[46px] h-[46px] rounded-full flex items-center justify-center text-[16px] font-extrabold text-[#202225] shrink-0"
                                >
                                  {friend.displayName[0]}
                                </div>
                              )}
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-[15px] font-bold truncate">
                                  {friend.displayName}
                                </span>
                                <RobloxPlusHexIcon
                                  className={`w-[16px] h-[16px] ${isDark ? 'brightness-0 invert' : ''}`}
                                />
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Active Search -> People list */
                    <div className="mt-4">
                      <div className="text-[15.5px] font-bold mb-2.5">
                        {isSearching ? 'Searching...' : `People (${searchResults.length})`}
                      </div>

                      {!isSearching && searchResults.length === 0 ? (
                        <div
                          className={`py-8 px-4 text-center rounded-[12px] border text-[13px] ${
                            isDark
                              ? 'border-[#262B38] text-[#9CA3AF]'
                              : 'border-[#eceef2] text-[#606266]'
                          }`}
                        >
                          No Roblox players found for "{searchQuery}".
                        </div>
                      ) : (
                        <div className="space-y-1 max-h-[268px] overflow-y-auto pr-1">
                          {searchResults.map((person) => (
                            <button
                              key={person.id}
                              type="button"
                              onClick={() => handleSelectSearchPerson(person)}
                              className={`w-full flex items-center gap-3.5 px-2 py-2 rounded-[12px] text-left transition-colors cursor-pointer ${
                                isDark ? 'hover:bg-[#1E2432]' : 'hover:bg-[#f4f5f7]'
                              }`}
                            >
                              {person.avatarUrl ? (
                                <img
                                  src={person.avatarUrl}
                                  alt={person.displayName}
                                  className="w-[46px] h-[46px] rounded-full object-cover shrink-0 bg-[#e5e7eb]"
                                />
                              ) : (
                                <div className="w-[46px] h-[46px] rounded-full bg-[#e5e7eb] text-[#202225] flex items-center justify-center text-[16px] font-bold shrink-0">
                                  {person.displayName[0]}
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[15px] font-bold truncate">
                                    {person.displayName}
                                  </span>
                                  {person.hasVerifiedBadge && (
                                    <VerifiedBadgeIcon className="w-[16px] h-[16px]" />
                                  )}
                                </div>
                                <div
                                  className={`text-[13.5px] truncate ${
                                    isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                                  }`}
                                >
                                  @{person.username}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 2: Enter Robux Amount */}
              {step === 'enter-amount' && selectedRecipient && (
                <motion.div
                  key="step-amount"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.15 }}
                  className="px-6 pb-6 pt-3 flex flex-col items-center text-center"
                >
                  {selectedRecipient.avatarUrl ? (
                    <img
                      src={selectedRecipient.avatarUrl}
                      alt={selectedRecipient.displayName}
                      className="w-[78px] h-[78px] rounded-full object-cover bg-[#e5e7eb]"
                    />
                  ) : (
                    <div
                      style={{ backgroundColor: selectedRecipient.avatarColor || '#e5e7eb' }}
                      className="w-[78px] h-[78px] rounded-full flex items-center justify-center text-[28px] font-extrabold text-[#202225]"
                    >
                      {selectedRecipient.displayName[0]}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-center gap-1.5">
                    <span className="text-[17px] font-bold">{selectedRecipient.displayName}</span>
                    {selectedRecipient.hasVerifiedBadge && (
                      <VerifiedBadgeIcon className="w-[18px] h-[18px]" />
                    )}
                  </div>

                  {/* Large Editable Robux Counter */}
                  <div
                    onClick={() => amountInputRef.current?.focus()}
                    className="mt-5 flex items-center justify-center gap-2.5 cursor-text"
                  >
                    <RobuxCoinIcon
                      className={`w-[28px] h-[28px] ${isDark ? 'brightness-0 invert' : ''}`}
                    />
                    <input
                      ref={amountInputRef}
                      type="text"
                      inputMode="numeric"
                      aria-label="Robux amount to send"
                      value={amountStr}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^\d]/g, '');
                        const normalized = digits.replace(/^0+(?=\d)/, '') || '0';
                        setAmountStr(normalized);
                      }}
                      style={{
                        width: `${Math.max(1.5, amountStr.length * 0.85 + 0.5)}ch`,
                      }}
                      className={`min-w-[44px] max-w-[280px] bg-transparent font-['Montserrat',sans-serif] text-[36px] font-bold leading-none text-center focus:outline-none ${
                        isDark ? 'text-white' : 'text-[#111213]'
                      }`}
                    />
                  </div>

                  {/* 25 / 50 / 100 / 200 Quick Amount Chips */}
                  <div className="mt-6 flex items-center justify-center gap-2.5 flex-wrap">
                    {AMOUNT_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmountStr(String(preset))}
                        className={`h-[40px] px-4 rounded-[10px] inline-flex items-center gap-1.5 font-['Montserrat',sans-serif] text-[14px] font-bold transition-colors cursor-pointer ${
                          isDark
                            ? 'bg-[#262C3A] hover:bg-[#323A4D] text-white'
                            : 'bg-[#e6e7eb] hover:bg-[#d8dae0] text-[#202225]'
                        }`}
                      >
                        <RobuxCoinIcon
                          className={`w-[16px] h-[16px] ${isDark ? 'brightness-0 invert' : ''}`}
                        />
                        <span>{preset}</span>
                      </button>
                    ))}
                  </div>

                  {/* Next Button */}
                  <button
                    type="button"
                    disabled={!canProceedFromAmount}
                    onClick={() => {
                      if (parsedAmount > robuxBalance) {
                        setStep('insufficient-robux');
                      } else {
                        setStep('confirm-send');
                      }
                    }}
                    className={`mt-6 w-full h-[46px] rounded-[11px] text-[15px] font-bold transition-colors ${
                      canProceedFromAmount
                        ? 'bg-[#2558FF] hover:bg-[#1E4BE0] text-white cursor-pointer'
                        : 'bg-[#9CB2FF] text-white cursor-not-allowed'
                    }`}
                  >
                    Next
                  </button>

                  <p className={`mt-3 text-[12.5px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                    Robux are sent instantly with no fees
                  </p>
                </motion.div>
              )}

              {/* STEP 3B: Centered Sending Robux Spinner Screen */}
              {step === 'confirm-send' && isSending && sendProcessingStyle === 'spinner' && (
                <motion.div
                  key="step-sending-spinner"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="px-6 pb-10 pt-10 flex flex-col items-center justify-center text-center min-h-[260px]"
                >
                  <div
                    aria-hidden="true"
                    className="w-[74px] h-[74px] rounded-full bg-white border-[4px] border-[#E5E7EB] border-t-[#2558FF] animate-spin shadow-[0_4px_16px_rgba(0,0,0,0.08)] mb-5"
                  />
                  <p className="text-[16.5px] font-medium">Sending Robux</p>
                </motion.div>
              )}

              {/* STEP 3: Review & Confirm */}
              {step === 'confirm-send' && selectedRecipient && !(isSending && sendProcessingStyle === 'spinner') && (
                <motion.div
                  key="step-confirm"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.15 }}
                  className="px-6 pb-6 pt-2"
                >
                  {/* Recipient Profile Summary Card */}
                  <div
                    className={`rounded-[14px] border p-5 flex flex-col items-center text-center ${
                      isDark
                        ? 'bg-[#12151D] border-[#242936]'
                        : 'bg-[#fafafb] border-[#f0f1f4]'
                    }`}
                  >
                    {selectedRecipient.avatarUrl ? (
                      <img
                        src={selectedRecipient.avatarUrl}
                        alt={selectedRecipient.displayName}
                        className="w-[66px] h-[66px] rounded-full object-cover bg-[#e5e7eb]"
                      />
                    ) : (
                      <div
                        style={{ backgroundColor: selectedRecipient.avatarColor || '#e5e7eb' }}
                        className="w-[66px] h-[66px] rounded-full flex items-center justify-center text-[24px] font-extrabold text-[#202225]"
                      >
                        {selectedRecipient.displayName[0]}
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-center gap-1.5">
                      <span className="text-[16px] font-bold">{selectedRecipient.displayName}</span>
                      {selectedRecipient.hasVerifiedBadge && (
                        <VerifiedBadgeIcon className="w-[17px] h-[17px]" />
                      )}
                    </div>
                    <div className={`text-[13px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                      @{selectedRecipient.username}
                    </div>

                    <div
                      className={`mt-3 flex items-center justify-center flex-wrap gap-x-2 gap-y-1 text-[12.5px] ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-[14px] h-[14px]" />
                        <span>
                          {yearsJoined !== null
                            ? `Connected ${yearsJoined} ${yearsJoined === 1 ? 'year' : 'years'}`
                            : 'Roblox Member'}
                        </span>
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-[14px] h-[14px]" />
                        <span>
                          {selectedRecipient.friendsCount !== null
                            ? `${selectedRecipient.friendsCount.toLocaleString()} Connections`
                            : '0 mutual Connections'}
                        </span>
                      </span>
                    </div>

                    <div
                      className={`mt-1 flex items-center justify-center flex-wrap gap-x-2 gap-y-1 text-[12.5px] ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Info className="w-[14px] h-[14px]" />
                        <span>
                          {selectedRecipient.createdYear !== null
                            ? `Joined in ${selectedRecipient.createdYear}`
                            : 'Joined date verified'}
                        </span>
                      </span>
                      <span>·</span>
                      <span>ID {selectedRecipient.id ?? '—'}</span>
                    </div>
                  </div>

                  {/* Amount Box */}
                  <div
                    className={`mt-3 rounded-[14px] py-4 flex items-center justify-center gap-2.5 ${
                      isDark ? 'bg-[#11141B]' : 'bg-[#f3f4f6]'
                    }`}
                  >
                    <RobuxCoinIcon
                      className={`w-[24px] h-[24px] ${isDark ? 'brightness-0 invert' : ''}`}
                    />
                    <span className="font-['Montserrat',sans-serif] text-[26px] font-bold leading-none">
                      {parsedAmount.toLocaleString()}
                    </span>
                  </div>

                  {/* Send & Edit Buttons */}
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleConfirmSend}
                      disabled={isSending}
                      className={`h-[44px] rounded-[10px] bg-[#2558FF] text-white text-[14.5px] font-bold transition-colors flex items-center justify-center gap-2 ${
                        isSending ? 'cursor-wait' : 'hover:bg-[#1E4BE0] cursor-pointer'
                      }`}
                    >
                      {isSending ? (
                        <>
                          <span
                            aria-hidden="true"
                            className="w-4 h-4 rounded-full border-2 border-white/35 border-t-white animate-spin"
                          />
                          <span>Processing</span>
                        </>
                      ) : (
                        'Send'
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isSending}
                      onClick={() => setStep('enter-amount')}
                      className={`h-[44px] rounded-[10px] text-[14.5px] font-bold transition-colors ${
                        isSending ? 'opacity-50 cursor-not-allowed ' : 'cursor-pointer '
                      }${
                        isDark
                          ? 'bg-[#262C3A] hover:bg-[#323A4D] text-white'
                          : 'bg-[#e5e7eb] hover:bg-[#d8dbe2] text-[#202225]'
                      }`}
                    >
                      Edit
                    </button>
                  </div>

                  <p
                    className={`mt-3 text-center text-[11.5px] leading-snug ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                    }`}
                  >
                    You need an age check or parental consent to send Robux. Once you send, you cannot cancel.
                  </p>
                </motion.div>
              )}

              {/* STEP 4: Insufficient Robux Prompt */}
              {step === 'insufficient-robux' && (
                <motion.div
                  key="step-insufficient"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="px-6 pb-6 pt-6 flex flex-col items-center text-center"
                >
                  <AlertTriangle
                    className={`w-[50px] h-[50px] mb-3.5 ${
                      isDark ? 'text-[#D1D5DB]' : 'text-[#4B5563]'
                    }`}
                    strokeWidth={1.6}
                  />

                  <p
                    className={`text-[14.5px] leading-snug mb-6 ${
                      isDark ? 'text-[#E5E7EB]' : 'text-[#393B3D]'
                    }`}
                  >
                    Buy {Math.max(1, parsedAmount - robuxBalance).toLocaleString()} Robux to complete this transaction.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateToBuyRobux?.();
                    }}
                    className="w-full h-[44px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[14.5px] font-bold transition-colors cursor-pointer"
                  >
                    Buy
                  </button>
                </motion.div>
              )}

              {/* STEP 5: Classic Modal Success Confirmation */}
              {step === 'success' && (
                <motion.div
                  key="step-success"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  className="px-6 pb-6 pt-6 flex flex-col items-center text-center"
                >
                  <div
                    className={`w-[62px] h-[62px] rounded-full border-[1.5px] flex items-center justify-center mb-4 ${
                      tickColor === 'green'
                        ? 'border-[#16A34A]'
                        : isDark
                          ? 'border-[#9CA3AF]'
                          : 'border-[#4B5563]'
                    }`}
                  >
                    <Check
                      className={`w-[26px] h-[26px] ${
                        tickColor === 'green'
                          ? 'text-[#16A34A]'
                          : isDark
                            ? 'text-[#D1D5DB]'
                            : 'text-[#4B5563]'
                      }`}
                      strokeWidth={1.75}
                    />
                  </div>

                  <p className="text-[16.5px] font-medium mb-7">
                    You sent {sentAmount.toLocaleString()} Robux
                  </p>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full h-[44px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[14.5px] font-bold transition-colors cursor-pointer"
                  >
                    OK
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
