import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useDragControls } from 'motion/react';
import { AlertTriangle, Calendar, Check, Info, Pencil, Search, Users, X } from 'lucide-react';
import { AdminFriend, ConfirmationStyle, formatRobuxDisplay } from './AdminPanelModal';
import { BlueExplosionIcon, RobloxPlusHexIcon, RobuxCoinIcon, VerifiedBadgeIcon } from './RobloxIcons';
import {
  ConfirmationTickColor,
  SendProcessingStyle,
  SendRobuxFlowStyle,
} from '../data/themes';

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
  | 'success'
  | 'pls-donate-connect'
  | 'pls-donate-connecting'
  | 'pls-donate-amount'
  | 'pls-donate-confirm'
  | 'pls-donate-buy-item'
  | 'pls-donate-purchased';

interface SendRobuxModalProps {
  open: boolean;
  robuxBalance: number;
  compactBalance: boolean;
  friends: AdminFriend[];
  initialRecipient?: AdminFriend | null;
  confirmationStyle: ConfirmationStyle;
  sendProcessingStyle?: SendProcessingStyle;
  sendFlowStyle?: SendRobuxFlowStyle;
  plsDonateItemName?: string;
  plsDonateItemPrice?: number;
  plsDonateItemImageUrl?: string | null;
  tickColor?: ConfirmationTickColor;
  colorTheme?: 'light' | 'dark';
  forceMobile?: boolean;
  onClose: () => void;
  onPlsDonateCompleteClose?: () => void;
  onSend: (recipient: string, amount: number) => void;
  onNavigateToBuyRobux?: () => void;
}

const AMOUNT_PRESETS = [25, 50, 100, 200];
const PLS_DONATE_PRESETS = [500, 2500, 5450];

export function SendRobuxModal({
  open,
  robuxBalance,
  compactBalance,
  friends,
  initialRecipient = null,
  confirmationStyle,
  sendProcessingStyle = 'button',
  sendFlowStyle = 'standard',
  plsDonateItemName = 'Permanent Control - Gift',
  plsDonateItemPrice = 4000,
  plsDonateItemImageUrl = null,
  tickColor = 'black',
  colorTheme = 'light',
  forceMobile = false,
  onClose,
  onPlsDonateCompleteClose,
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
  const [plsBuyReady, setPlsBuyReady] = useState(false);
  const [plsBuyClicked, setPlsBuyClicked] = useState(false);
  const [overrideBuyPrice, setOverrideBuyPrice] = useState<number | null>(null);
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const dragControls = useDragControls();
  const amountInputRef = useRef<HTMLInputElement>(null);
  const plsAmountInputRef = useRef<HTMLInputElement>(null);
  const prevPropPriceRef = useRef<number>(plsDonateItemPrice);
  const sendTimerRef = useRef<number | null>(null);
  const plsConnectTimerRef = useRef<number | null>(null);
  const plsBuySweepTimerRef = useRef<number | null>(null);
  const plsBuyClickTimerRef = useRef<number | null>(null);
  const isDark = colorTheme === 'dark';
  const isMobileSheet = forceMobile || isNarrowViewport;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsNarrowViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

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

  const clearPlsTimers = () => {
    if (plsConnectTimerRef.current !== null) {
      window.clearTimeout(plsConnectTimerRef.current);
      plsConnectTimerRef.current = null;
    }
    if (plsBuySweepTimerRef.current !== null) {
      window.clearTimeout(plsBuySweepTimerRef.current);
      plsBuySweepTimerRef.current = null;
    }
    if (plsBuyClickTimerRef.current !== null) {
      window.clearTimeout(plsBuyClickTimerRef.current);
      plsBuyClickTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      if (sendTimerRef.current !== null) {
        window.clearTimeout(sendTimerRef.current);
        sendTimerRef.current = null;
      }
      clearPlsTimers();
      setIsSending(false);
      setPlsBuyReady(false);
      setPlsBuyClicked(false);
      setOverrideBuyPrice(null);
      return;
    }
    clearPlsTimers();
    setIsSending(false);
    setPlsBuyReady(false);
    setPlsBuyClicked(false);
    setOverrideBuyPrice(null);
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
        hasVerifiedBadge: Boolean(initialRecipient.hasVerifiedBadge),
        hasRobloxPlus: Boolean(initialRecipient.hasRobloxPlus),
        createdYear: null,
        friendsCount: null,
      };
      setSelectedRecipient(profile);
      setStep(sendFlowStyle === 'pls-donate' ? 'pls-donate-connect' : 'enter-amount');
      void hydrateRecipientDetails(initialRecipient.username, profile);
    } else {
      setSelectedRecipient(null);
      setStep('pick-recipient');
    }
  }, [open, initialRecipient, sendFlowStyle]);

  useEffect(() => {
    return () => {
      if (sendTimerRef.current !== null) {
        window.clearTimeout(sendTimerRef.current);
      }
      clearPlsTimers();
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
    if (open && step === 'pls-donate-amount') {
      const id = window.setTimeout(() => {
        plsAmountInputRef.current?.focus();
        plsAmountInputRef.current?.select();
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, [open, step]);

  useEffect(() => {
    if (!open || step !== 'pls-donate-buy-item') return;
    setPlsBuyReady(false);
    setPlsBuyClicked(false);
    if (plsBuySweepTimerRef.current !== null) {
      window.clearTimeout(plsBuySweepTimerRef.current);
    }
    plsBuySweepTimerRef.current = window.setTimeout(() => {
      plsBuySweepTimerRef.current = null;
      setPlsBuyReady(true);
    }, 1350);

    return () => {
      if (plsBuySweepTimerRef.current !== null) {
        window.clearTimeout(plsBuySweepTimerRef.current);
        plsBuySweepTimerRef.current = null;
      }
    };
  }, [open, step]);

  useEffect(() => {
    if (prevPropPriceRef.current !== plsDonateItemPrice) {
      prevPropPriceRef.current = plsDonateItemPrice;
      if (open) {
        setOverrideBuyPrice(plsDonateItemPrice);
      }
    }
  }, [plsDonateItemPrice, open]);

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
  const buyItemDisplayPrice =
    overrideBuyPrice !== null
      ? overrideBuyPrice
      : parsedAmount > 0
        ? parsedAmount
        : plsDonateItemPrice;
  const headerBalance =
    step === 'success' ? remainingBalanceSnapshot : robuxBalance;

  const handleRequestClose = () => {
    if (step === 'pls-donate-purchased') {
      onPlsDonateCompleteClose?.();
    }
    onClose();
  };

  const handleSelectFriend = (friend: AdminFriend) => {
    const numericId = friend.id.replace(/^f-/, '');
    const profile: RecipientProfile = {
      id: /^\d+$/.test(numericId) ? Number(numericId) : null,
      displayName: friend.displayName,
      username: friend.username,
      avatarUrl: friend.avatarUrl,
      avatarColor: friend.avatarColor,
      hasVerifiedBadge: Boolean(friend.hasVerifiedBadge),
      hasRobloxPlus: Boolean(friend.hasRobloxPlus),
      createdYear: null,
      friendsCount: null,
    };
    setSelectedRecipient(profile);
    setAmountStr('0');
    setStep(sendFlowStyle === 'pls-donate' ? 'pls-donate-connect' : 'enter-amount');
    void hydrateRecipientDetails(friend.username, profile);
  };

  const handleSelectSearchPerson = (person: SearchApiPerson) => {
    const matchedFriend = friends.find(
      (f) => f.username.toLowerCase() === person.username.toLowerCase()
    );
    const profile: RecipientProfile = {
      id: person.id,
      displayName: person.displayName,
      username: person.username,
      avatarUrl: person.avatarUrl ?? undefined,
      hasVerifiedBadge: person.hasVerifiedBadge,
      hasRobloxPlus: Boolean(matchedFriend?.hasRobloxPlus),
      createdYear: null,
      friendsCount: null,
    };
    setSelectedRecipient(profile);
    setAmountStr('0');
    setStep(sendFlowStyle === 'pls-donate' ? 'pls-donate-connect' : 'enter-amount');
    void hydrateRecipientDetails(String(person.id), profile);
  };

  const handleStartPlsDonateConnect = () => {
    setStep('pls-donate-connecting');
    if (plsConnectTimerRef.current !== null) {
      window.clearTimeout(plsConnectTimerRef.current);
    }
    plsConnectTimerRef.current = window.setTimeout(() => {
      plsConnectTimerRef.current = null;
      setStep('pls-donate-amount');
    }, 4000);
  };

  const handleClickPlsDonateBuy = () => {
    if (!plsBuyReady || plsBuyClicked) return;
    setPlsBuyClicked(true);
    const recipientName = selectedRecipient?.displayName ?? 'Recipient';
    const amountToSend = parsedAmount;
    if (plsBuyClickTimerRef.current !== null) {
      window.clearTimeout(plsBuyClickTimerRef.current);
    }
    plsBuyClickTimerRef.current = window.setTimeout(() => {
      plsBuyClickTimerRef.current = null;
      if (amountToSend > 0) {
        onSend(recipientName, amountToSend);
      }
      setSentAmount(amountToSend);
      setStep('pls-donate-purchased');
    }, 650);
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
          className={`fixed inset-0 z-50 bg-black/45 backdrop-blur-[1.5px] flex justify-center ${
            isMobileSheet ? 'items-end p-0' : 'items-center p-4'
          }`}
          onClick={handleRequestClose}
          role="dialog"
          aria-modal="true"
          aria-label="Send Robux"
        >
          <motion.div
            key={isMobileSheet ? 'send-robux-sheet' : 'send-robux-modal'}
            initial={isMobileSheet ? { y: '100%', opacity: 1 } : { opacity: 0, scale: 0.94, y: 12 }}
            animate={isMobileSheet ? { y: 0, opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobileSheet ? { y: '100%', opacity: 1 } : { opacity: 0, scale: 0.94, y: 12 }}
            transition={
              isMobileSheet
                ? { type: 'spring', stiffness: 360, damping: 34 }
                : { type: 'spring', stiffness: 380, damping: 28 }
            }
            drag={isMobileSheet ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.06, bottom: 0.85 }}
            onDragEnd={(_event, info) => {
              if (!isMobileSheet) return;
              if (info.offset.y > 90 || info.velocity.y > 500) {
                handleRequestClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full shadow-[0_24px_60px_rgba(0,0,0,0.34)] transition-colors ${
              isMobileSheet
                ? 'rounded-t-[18px] rounded-b-none max-h-[90%] flex flex-col pb-[env(safe-area-inset-bottom)] overflow-hidden'
                : 'rounded-[18px] overflow-hidden'
            } ${
              step === 'pls-donate-buy-item' || step === 'pls-donate-purchased'
                ? `${isMobileSheet ? 'max-w-none' : 'max-w-[440px]'} bg-[#1B1D22] border border-[#2C303A] text-white ${isMobileSheet ? 'border-b-0' : ''}`
                : step === 'pls-donate-confirm'
                  ? isDark
                    ? `${isMobileSheet ? 'max-w-none border-b-0' : 'max-w-[410px]'} bg-[#171B24] border border-[#2A3142] text-[#F3F4F6]`
                    : `${isMobileSheet ? 'max-w-none' : 'max-w-[410px]'} bg-white text-[#202225]`
                  : isDark
                    ? `${isMobileSheet ? 'max-w-none border-b-0' : 'max-w-[495px]'} bg-[#171B24] border border-[#2A3142] text-[#F3F4F6]`
                    : `${isMobileSheet ? 'max-w-none' : 'max-w-[495px]'} bg-white text-[#202225]`
            }`}
          >
            {/* Mobile Draggable Grab Handle (-) */}
            {isMobileSheet && (
              <div
                onPointerDown={(e) => dragControls.start(e)}
                aria-label="Drag down to close"
                className="w-full pt-2.5 pb-1 flex items-center justify-center cursor-grab active:cursor-grabbing touch-none select-none shrink-0"
              >
                <span
                  className={`w-[38px] h-[4px] rounded-full ${
                    step === 'pls-donate-buy-item' || step === 'pls-donate-purchased' || isDark
                      ? 'bg-[#6B7280]'
                      : 'bg-[#5B606A]'
                  }`}
                />
              </div>
            )}

            {/* Modal Header */}
            {step !== 'pls-donate-confirm' &&
              step !== 'pls-donate-buy-item' &&
              step !== 'pls-donate-purchased' && (
                <div
                  onPointerDown={isMobileSheet ? (e) => dragControls.start(e) : undefined}
                  className={`px-6 ${isMobileSheet ? 'pt-2 touch-none' : 'pt-5'} pb-3 flex items-center justify-between gap-3 shrink-0`}
                >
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
                        step === 'enter-amount' ||
                        step === 'confirm-send' ||
                        step === 'pls-donate-amount'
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
              )}

            <div className={isMobileSheet ? 'overflow-y-auto flex-1 min-h-0' : ''}>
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
                              <div className="flex items-center gap-1 min-w-0">
                                <span className="text-[15px] font-bold truncate">
                                  {friend.displayName}
                                </span>
                                {friend.hasVerifiedBadge && (
                                  <VerifiedBadgeIcon className="w-[16px] h-[16px]" />
                                )}
                                {friend.hasRobloxPlus && (
                                  <RobloxPlusHexIcon
                                    className={`w-[16px] h-[16px] ${
                                      isDark ? 'brightness-0 invert' : ''
                                    }`}
                                  />
                                )}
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
                                <div className="flex items-center gap-1">
                                  <span className="text-[15px] font-bold truncate">
                                    {person.displayName}
                                  </span>
                                  {person.hasVerifiedBadge && (
                                    <VerifiedBadgeIcon className="w-[16px] h-[16px]" />
                                  )}
                                  {friends.some(
                                    (f) =>
                                      f.username.toLowerCase() === person.username.toLowerCase() &&
                                      f.hasRobloxPlus
                                  ) && (
                                    <RobloxPlusHexIcon
                                      className={`w-[16px] h-[16px] ${
                                        isDark ? 'brightness-0 invert' : ''
                                      }`}
                                    />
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

                  <div className="mt-3 flex items-center justify-center gap-1">
                    <span className="text-[17px] font-bold">{selectedRecipient.displayName}</span>
                    {selectedRecipient.hasVerifiedBadge && (
                      <VerifiedBadgeIcon className="w-[18px] h-[18px]" />
                    )}
                    {selectedRecipient.hasRobloxPlus && (
                      <RobloxPlusHexIcon
                        className={`w-[18px] h-[18px] ${isDark ? 'brightness-0 invert' : ''}`}
                      />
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

                    <div className="mt-2.5 flex items-center justify-center gap-1">
                      <span className="text-[16px] font-bold">{selectedRecipient.displayName}</span>
                      {selectedRecipient.hasVerifiedBadge && (
                        <VerifiedBadgeIcon className="w-[17px] h-[17px]" />
                      )}
                      {selectedRecipient.hasRobloxPlus && (
                        <RobloxPlusHexIcon
                          className={`w-[17px] h-[17px] ${isDark ? 'brightness-0 invert' : ''}`}
                        />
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
                    className={`w-[48px] h-[48px] rounded-full border-[3px] flex items-center justify-center mb-4 ${
                      tickColor === 'green'
                        ? 'border-[#16A34A]'
                        : isDark
                          ? 'border-white'
                          : 'border-[#202225]'
                    }`}
                  >
                    <Check
                      className={`w-[22px] h-[22px] ${
                        tickColor === 'green'
                          ? 'text-[#16A34A]'
                          : isDark
                            ? 'text-white'
                            : 'text-[#202225]'
                      }`}
                      strokeWidth={3.2}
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

              {/* PLS DONATE STEP 1: Connect PLS Donate */}
              {step === 'pls-donate-connect' && (
                <motion.div
                  key="step-pls-connect"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.16 }}
                  className="px-6 pb-6 pt-2 flex flex-col items-center text-center"
                >
                  <div className="w-[172px] h-[172px] rounded-[16px] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.14)] border border-black/10 mb-4 bg-[#141821]">
                    <img
                      src="/assets/aistudio/IMG_20261217_174801_0de9bcd1.jpg"
                      alt="PLS DONATE"
                      className="w-full h-full object-cover select-none"
                      draggable={false}
                    />
                  </div>

                  <h3 className="text-[18px] font-bold tracking-[-0.015em] mb-5">
                    Connect PLS Donate
                  </h3>

                  <button
                    type="button"
                    onClick={handleStartPlsDonateConnect}
                    className="w-full h-[46px] rounded-[11px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[15px] font-bold transition-colors cursor-pointer"
                  >
                    Connect
                  </button>
                </motion.div>
              )}

              {/* PLS DONATE STEP 2: Connecting Spinner (4 Seconds) */}
              {step === 'pls-donate-connecting' && (
                <motion.div
                  key="step-pls-connecting"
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
                  <p className="text-[16.5px] font-medium">Connecting</p>
                </motion.div>
              )}

              {/* PLS DONATE STEP 3: Amount Selection UI */}
              {step === 'pls-donate-amount' && selectedRecipient && (
                <motion.div
                  key="step-pls-amount"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.15 }}
                  className="px-6 pb-6 pt-2 flex flex-col items-center text-center"
                >
                  {/* Selected recipient compact row */}
                  <div className="flex items-center justify-center gap-2 mb-4">
                    {selectedRecipient.avatarUrl ? (
                      <img
                        src={selectedRecipient.avatarUrl}
                        alt={selectedRecipient.displayName}
                        className="w-[34px] h-[34px] rounded-full object-cover bg-[#e5e7eb]"
                      />
                    ) : (
                      <div
                        style={{ backgroundColor: selectedRecipient.avatarColor || '#e5e7eb' }}
                        className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-[14px] font-extrabold text-[#202225]"
                      >
                        {selectedRecipient.displayName[0]}
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <span className="text-[15px] font-bold">
                        {selectedRecipient.displayName}
                      </span>
                      {selectedRecipient.hasVerifiedBadge && (
                        <VerifiedBadgeIcon className="w-[15px] h-[15px]" />
                      )}
                      {selectedRecipient.hasRobloxPlus && (
                        <RobloxPlusHexIcon
                          className={`w-[15px] h-[15px] ${isDark ? 'brightness-0 invert' : ''}`}
                        />
                      )}
                    </div>
                  </div>

                  {/* Amount: Heading */}
                  <div className="w-full text-left mb-2">
                    <span className="text-[15px] font-bold">Amount:</span>
                  </div>

                  {/* Custom Amount Input with Pen Outline Icon */}
                  <div
                    onClick={() => plsAmountInputRef.current?.focus()}
                    className={`w-full h-[52px] rounded-[12px] border px-4 flex items-center justify-between gap-2.5 cursor-text transition-colors ${
                      isDark
                        ? 'bg-[#11141B] border-[#2D3548] focus-within:border-[#3B68FF]'
                        : 'bg-[#f7f8fa] border-[#dcdde3] focus-within:border-[#2558FF]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <RobuxCoinIcon
                        className={`w-[22px] h-[22px] shrink-0 ${
                          isDark ? 'brightness-0 invert' : ''
                        }`}
                      />
                      <input
                        ref={plsAmountInputRef}
                        type="text"
                        inputMode="numeric"
                        aria-label="Gift amount"
                        value={amountStr === '0' ? '' : amountStr}
                        placeholder="Enter amount"
                        onChange={(e) => {
                          const digits = e.target.value.replace(/[^\d]/g, '');
                          const normalized = digits.replace(/^0+(?=\d)/, '') || '0';
                          setAmountStr(normalized);
                        }}
                        className={`w-full bg-transparent font-['Montserrat',sans-serif] text-[22px] font-bold tabular-nums focus:outline-none ${
                          isDark
                            ? 'text-white placeholder:text-[#6B7280] placeholder:text-[15px] placeholder:font-medium'
                            : 'text-[#111213] placeholder:text-[#9CA3AF] placeholder:text-[15px] placeholder:font-medium'
                        }`}
                      />
                    </div>
                    <Pencil
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                      strokeWidth={1.75}
                    />
                  </div>

                  {/* 500 / 2,500 / 5,450 Quick Amount Buttons */}
                  <div className="mt-4 w-full grid grid-cols-3 gap-2.5">
                    {PLS_DONATE_PRESETS.map((preset) => {
                      const active = parsedAmount === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAmountStr(String(preset))}
                          className={`h-[42px] px-3 rounded-[10px] inline-flex items-center justify-center gap-1.5 font-['Montserrat',sans-serif] text-[14px] font-bold tabular-nums transition-colors cursor-pointer border ${
                            active
                              ? 'border-[#2558FF] bg-[#2558FF]/12 text-[#2558FF]'
                              : isDark
                                ? 'border-[#2A3142] bg-[#262C3A] hover:bg-[#323A4D] text-white'
                                : 'border-[#e0e2e8] bg-[#eef0f4] hover:bg-[#e1e4eb] text-[#202225]'
                          }`}
                        >
                          <RobuxCoinIcon
                            className={`w-[16px] h-[16px] ${
                              active
                                ? ''
                                : isDark
                                  ? 'brightness-0 invert'
                                  : ''
                            }`}
                          />
                          <span>{preset.toLocaleString()}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Next Button */}
                  <button
                    type="button"
                    disabled={!canProceedFromAmount}
                    onClick={() => setStep('pls-donate-confirm')}
                    className={`mt-5 w-full h-[46px] rounded-[11px] text-[15px] font-bold transition-colors ${
                      canProceedFromAmount
                        ? 'bg-[#2558FF] hover:bg-[#1E4BE0] text-white cursor-pointer'
                        : 'bg-[#9CB2FF] text-white cursor-not-allowed'
                    }`}
                  >
                    Next
                  </button>
                </motion.div>
              )}

              {/* PLS DONATE STEP 4: Confirmation Prompt */}
              {step === 'pls-donate-confirm' && (
                <motion.div
                  key="step-pls-confirm"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.16 }}
                  className="px-6 py-6 flex flex-col items-center text-center relative"
                >
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className={`absolute top-3.5 right-3.5 w-[30px] h-[30px] rounded-[8px] flex items-center justify-center transition-colors cursor-pointer ${
                      isDark
                        ? 'hover:bg-[#222836] text-[#9CA3AF] hover:text-white'
                        : 'hover:bg-[#f2f3f5] text-[#4B5563] hover:text-[#202225]'
                    }`}
                  >
                    <X className="w-[17px] h-[17px]" strokeWidth={2} />
                  </button>

                  <h3 className="text-[17px] font-bold leading-snug mt-2 mb-3 max-w-[290px]">
                    Are you sure you want to gift this amount
                  </h3>

                  <div
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] mb-5 font-['Montserrat',sans-serif] text-[15px] font-bold tabular-nums ${
                      isDark ? 'bg-[#11141B] text-white' : 'bg-[#f3f4f6] text-[#111213]'
                    }`}
                  >
                    <RobuxCoinIcon
                      className={`w-[17px] h-[17px] ${isDark ? 'brightness-0 invert' : ''}`}
                    />
                    <span>{parsedAmount.toLocaleString()}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('pls-donate-buy-item')}
                    className="w-full h-[44px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[15px] font-bold transition-colors cursor-pointer"
                  >
                    Comfirm
                  </button>
                </motion.div>
              )}

              {/* PLS DONATE STEP 5: Dark Roblox "Buy item" Modal */}
              {step === 'pls-donate-buy-item' && (
                <motion.div
                  key="step-pls-buy-item"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.16 }}
                  className="px-5 pt-4 pb-5 text-white"
                >
                  {/* Top Bar */}
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <h3 className="text-[17.5px] font-bold tracking-[-0.015em] text-white">
                      Buy item
                    </h3>

                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center gap-1.5">
                        <RobuxCoinIcon className="w-[16px] h-[16px] brightness-0 invert" />
                        <span className="font-['Montserrat',sans-serif] text-[14px] font-semibold tabular-nums text-[#E5E7EB]">
                          {formatRobuxDisplay(robuxBalance, compactBalance)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close Buy item"
                        className="w-[28px] h-[28px] rounded-[6px] flex items-center justify-center text-[#D1D5DB] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <X className="w-[18px] h-[18px]" strokeWidth={2.2} />
                      </button>
                    </div>
                  </div>

                  {/* Item Row */}
                  <div className="flex items-center gap-3.5 mb-6">
                    {plsDonateItemImageUrl ? (
                      <img
                        src={plsDonateItemImageUrl}
                        alt={plsDonateItemName}
                        className="w-[48px] h-[48px] rounded-[8px] object-cover shrink-0 bg-[#12161E]"
                        draggable={false}
                      />
                    ) : (
                      <BlueExplosionIcon className="w-[48px] h-[48px]" />
                    )}

                    <div className="min-w-0">
                      <div className="text-[14.5px] font-bold text-white leading-tight truncate">
                        {plsDonateItemName || 'Permanent Control - Gift'}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <RobuxCoinIcon className="w-[14px] h-[14px] brightness-0 invert" />
                        <span className="font-['Montserrat',sans-serif] text-[13.5px] font-semibold tabular-nums text-[#D1D5DB]">
                          {(Number.isFinite(buyItemDisplayPrice) ? buyItemDisplayPrice : 4000).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Animated Left-to-Right Buy Button */}
                  <button
                    type="button"
                    disabled={!plsBuyReady || plsBuyClicked}
                    onClick={handleClickPlsDonateBuy}
                    className={`relative w-full h-[44px] rounded-[10px] overflow-hidden text-white text-[15px] font-bold select-none transition-colors ${
                      plsBuyClicked
                        ? 'bg-[#1D2D66] cursor-wait'
                        : plsBuyReady
                          ? 'bg-[#253775] cursor-pointer'
                          : 'bg-[#253775] cursor-default'
                    }`}
                  >
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: plsBuyClicked ? 0 : 1 }}
                      transition={
                        plsBuyClicked
                          ? { duration: 0.12, ease: 'easeOut' }
                          : { duration: 1.35, ease: [0.22, 1, 0.36, 1] }
                      }
                      style={{ transformOrigin: 'left' }}
                      className="absolute inset-0 bg-[#3B66FF]"
                    />
                    <span className="relative z-10">Buy</span>
                  </button>
                </motion.div>
              )}

              {/* PLS DONATE STEP 6: Dark Roblox "Purchase completed" Modal */}
              {step === 'pls-donate-purchased' && (
                <motion.div
                  key="step-pls-purchased"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.16 }}
                  className="px-5 pt-4 pb-5 text-white"
                >
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <h3 className="text-[17.5px] font-bold tracking-[-0.015em] text-white">
                      Purchase completed
                    </h3>
                    <button
                      type="button"
                      onClick={handleRequestClose}
                      aria-label="Close Purchase completed"
                      className="w-[28px] h-[28px] rounded-[6px] flex items-center justify-center text-[#D1D5DB] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <X className="w-[18px] h-[18px]" strokeWidth={2.2} />
                    </button>
                  </div>

                  <div className="flex flex-col items-center text-center pt-1 pb-2">
                    <div className="w-[48px] h-[48px] rounded-full border-[3px] border-white flex items-center justify-center mb-4">
                      <Check className="w-[22px] h-[22px] text-white" strokeWidth={3.2} />
                    </div>

                    <p className="text-[13.5px] text-[#D1D5DB] mb-6 leading-snug">
                      You have successfully bought {plsDonateItemName || 'Permanent Control - Gift'}.
                    </p>

                    <button
                      type="button"
                      onClick={handleRequestClose}
                      className="w-full h-[44px] rounded-[10px] bg-[#3B66FF] hover:bg-[#2E57E8] text-white text-[15px] font-bold transition-colors cursor-pointer"
                    >
                      OK
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
