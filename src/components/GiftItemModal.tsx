import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useDragControls } from 'motion/react';
import { AlertTriangle, Check, Gift, Plus, Search, X } from 'lucide-react';
import { AdminFriend, formatRobuxDisplay } from './AdminPanelModal';
import { HEADLESS_HORSEMAN, KORBLOX_DEATHSPEAKER, MarketplaceItem } from './MarketplaceView';
import { RobloxPlusHexIcon, RobuxCoinIcon, VerifiedBadgeIcon } from './RobloxIcons';
import { GiftBundleOptionStyle } from '../data/themes';

interface GiftRecipient {
  id: number | null;
  displayName: string;
  username: string;
  avatarUrl?: string;
  avatarColor?: string;
  hasVerifiedBadge: boolean;
}

interface SearchApiPerson {
  id: number;
  username: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
}

type GiftModalStep =
  | 'choose-option'
  | 'pick-recipient'
  | 'confirm-gift'
  | 'insufficient-robux'
  | 'success';

type ChosenGiftOption = 'single' | 'bundle';

interface GiftItemModalProps {
  open: boolean;
  item: MarketplaceItem | null;
  robuxBalance: number;
  compactBalance: boolean;
  friends: AdminFriend[];
  colorTheme?: 'light' | 'dark';
  giftBundleOptionStyle?: GiftBundleOptionStyle;
  forceMobile?: boolean;
  onClose: () => void;
  onSendGift: (item: MarketplaceItem, recipientUsername: string, chargedPrice?: number) => void;
  onNavigateToBuyRobux?: () => void;
}

export function GiftItemModal({
  open,
  item,
  robuxBalance,
  compactBalance,
  friends,
  colorTheme = 'light',
  giftBundleOptionStyle = 'direct',
  forceMobile = false,
  onClose,
  onSendGift,
  onNavigateToBuyRobux,
}: GiftItemModalProps) {
  const [step, setStep] = useState<GiftModalStep>('pick-recipient');
  const [selectedGiftOption, setSelectedGiftOption] = useState<ChosenGiftOption>('single');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchApiPerson[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<GiftRecipient | null>(null);
  const [remainingBalanceSnapshot, setRemainingBalanceSnapshot] = useState(robuxBalance);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHoldingGift, setIsHoldingGift] = useState(false);
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const dragControls = useDragControls();
  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number | null>(null);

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

  const cancelHoldGift = () => {
    if (holdRafRef.current !== null) {
      window.cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    holdStartRef.current = null;
    setIsHoldingGift(false);
    setHoldProgress(0);
  };

  useEffect(() => {
    if (!open) {
      cancelHoldGift();
      return;
    }
    cancelHoldGift();
    setSelectedGiftOption('single');
    setStep(giftBundleOptionStyle === 'choose-option' ? 'choose-option' : 'pick-recipient');
    setSearchQuery('');
    setSearchResults([]);
    setSelectedRecipient(null);
    setRemainingBalanceSnapshot(robuxBalance);
  }, [open, item?.id, giftBundleOptionStyle]);

  useEffect(() => {
    return () => {
      if (holdRafRef.current !== null) {
        window.cancelAnimationFrame(holdRafRef.current);
      }
    };
  }, []);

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
            const u = (await resp.json()) as SearchApiPerson;
            setSearchResults([u]);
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

        const fallbackResp = await fetch(
          `/api/roblox/user?query=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!cancelled && fallbackResp.ok) {
          const u = (await fallbackResp.json()) as SearchApiPerson;
          setSearchResults([u]);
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

  if (!item) return null;

  const isBundleChosen =
    giftBundleOptionStyle === 'choose-option' && selectedGiftOption === 'bundle';
  const comboPrimaryItem =
    item.id === HEADLESS_HORSEMAN.id ? HEADLESS_HORSEMAN : KORBLOX_DEATHSPEAKER;
  const comboSecondaryItem =
    item.id === HEADLESS_HORSEMAN.id ? KORBLOX_DEATHSPEAKER : HEADLESS_HORSEMAN;
  const comboPrice = HEADLESS_HORSEMAN.price + KORBLOX_DEATHSPEAKER.price;

  const effectiveGiftPrice = isBundleChosen ? comboPrice : item.price;
  const effectiveGiftName = isBundleChosen
    ? `${comboPrimaryItem.name} + ${comboSecondaryItem.name}`
    : item.name;

  const canAfford = robuxBalance >= effectiveGiftPrice;
  const headerBalance = step === 'success' ? remainingBalanceSnapshot : robuxBalance;

  const handleSelectFriend = (friend: AdminFriend) => {
    const numericId = friend.id.replace(/^f-/, '');
    setSelectedRecipient({
      id: /^\d+$/.test(numericId) ? Number(numericId) : null,
      displayName: friend.displayName,
      username: friend.username,
      avatarUrl: friend.avatarUrl,
      avatarColor: friend.avatarColor,
      hasVerifiedBadge: Boolean(friend.hasVerifiedBadge),
    });
    setStep('confirm-gift');
  };

  const handleSelectSearchPerson = (person: SearchApiPerson) => {
    setSelectedRecipient({
      id: person.id,
      displayName: person.displayName,
      username: person.username,
      avatarUrl: person.avatarUrl ?? undefined,
      hasVerifiedBadge: person.hasVerifiedBadge,
    });
    setStep('confirm-gift');
  };

  const handleConfirmSendGift = () => {
    if (!selectedRecipient) return;
    if (!canAfford) {
      cancelHoldGift();
      setStep('insufficient-robux');
      return;
    }
    cancelHoldGift();
    const nextBalance = Math.max(0, robuxBalance - effectiveGiftPrice);
    setRemainingBalanceSnapshot(nextBalance);
    onSendGift(item, selectedRecipient.username, effectiveGiftPrice);
    setStep('success');
  };

  const HOLD_DURATION_MS = 3000;

  const startHoldGift = () => {
    if (!selectedRecipient || isHoldingGift) return;
    if (!canAfford) {
      cancelHoldGift();
      setStep('insufficient-robux');
      return;
    }
    cancelHoldGift();
    setIsHoldingGift(true);
    holdStartRef.current = performance.now();

    const tick = (now: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = now - holdStartRef.current;
      const ratio = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(ratio);

      if (ratio >= 1) {
        handleConfirmSendGift();
        return;
      }
      holdRafRef.current = window.requestAnimationFrame(tick);
    };

    holdRafRef.current = window.requestAnimationFrame(tick);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="gift-item-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={`fixed inset-0 z-50 bg-black/45 backdrop-blur-[1.5px] flex justify-center ${
            isMobileSheet ? 'items-end p-0' : 'items-center p-4'
          }`}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Gift Item"
        >
          <motion.div
            key={isMobileSheet ? 'gift-item-sheet' : 'gift-item-modal'}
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
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full shadow-[0_24px_60px_rgba(0,0,0,0.24)] transition-colors ${
              isMobileSheet
                ? 'max-w-none rounded-t-[18px] rounded-b-none max-h-[90%] flex flex-col pb-[env(safe-area-inset-bottom)] overflow-hidden'
                : 'max-w-[465px] rounded-[18px] overflow-hidden'
            } ${
              isDark
                ? `bg-[#171B24] border border-[#2A3142] text-[#F3F4F6] ${isMobileSheet ? 'border-b-0' : ''}`
                : 'bg-white text-[#202225]'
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
                    isDark ? 'bg-[#6B7280]' : 'bg-[#5B606A]'
                  }`}
                />
              </div>
            )}

            {/* Modal Header */}
            <div
              onPointerDown={isMobileSheet ? (e) => dragControls.start(e) : undefined}
              className={`px-6 ${isMobileSheet ? 'pt-2 touch-none' : 'pt-5'} pb-3 flex items-center justify-between gap-3 shrink-0`}
            >
              <div className="flex items-center gap-2.5">
                <Gift
                  className={`w-[22px] h-[22px] ${isDark ? 'text-white' : 'text-[#202225]'}`}
                  strokeWidth={2}
                />
                <h2 className="text-[19px] font-bold tracking-[-0.015em]">
                  {step === 'choose-option' ? 'Choose a option' : 'Gift Item'}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-1.5">
                  <RobuxCoinIcon
                    className={`w-[18px] h-[18px] ${isDark ? 'brightness-0 invert' : ''}`}
                  />
                  <span className="font-['Montserrat',sans-serif] text-[15px] font-bold tabular-nums">
                    {formatRobuxDisplay(headerBalance, compactBalance)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Gift Item"
                  className={`w-[30px] h-[30px] rounded-[8px] flex items-center justify-center transition-colors cursor-pointer ${
                    isDark
                      ? 'hover:bg-[#222836] text-[#9CA3AF] hover:text-white'
                      : 'hover:bg-[#f2f3f5] text-[#4B5563] hover:text-[#202225]'
                  }`}
                >
                  <X className="w-[18px] h-[18px]" strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className={isMobileSheet ? 'overflow-y-auto flex-1 min-h-0' : ''}>
            <AnimatePresence mode="wait">
              {/* STEP 0: Choose a option (Current Item + Headless + Korblox) */}
              {step === 'choose-option' && (
                <motion.div
                  key="gift-step-choose-option"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.16 }}
                  className="px-6 pb-6 pt-2"
                >
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                    {/* Option 1: Current Item */}
                    <button
                      type="button"
                      onClick={() => setSelectedGiftOption('single')}
                      className={`h-full rounded-[14px] border-2 p-3.5 flex flex-col items-center text-center transition-all cursor-pointer ${
                        selectedGiftOption === 'single'
                          ? 'border-[#2558FF] bg-[#2558FF]/6 shadow-[0_6px_18px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#11141B] hover:border-[#374151]'
                            : 'border-[#E5E7EB] bg-[#f7f7f8] hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div
                        className={`w-[64px] h-[64px] rounded-[12px] flex items-center justify-center p-1.5 mb-2.5 ${
                          isDark ? 'bg-[#1D2330]' : 'bg-[#E5E7EB]'
                        }`}
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="max-w-full max-h-full object-contain"
                          draggable={false}
                        />
                      </div>
                      <div className="text-[13.5px] font-bold leading-snug line-clamp-2">
                        {item.name}
                      </div>
                      <div className="mt-1.5 inline-flex items-center gap-1">
                        <RobuxCoinIcon
                          className={`w-[14px] h-[14px] ${
                            isDark ? 'brightness-0 invert' : ''
                          }`}
                        />
                        <span className="font-['Montserrat',sans-serif] text-[13px] font-bold tabular-nums">
                          {item.price === 0 ? 'Free' : item.price.toLocaleString()}
                        </span>
                      </div>
                    </button>

                    {/* Middle Plus Symbol */}
                    <div
                      aria-hidden="true"
                      className={`w-[28px] h-[28px] rounded-full flex items-center justify-center shrink-0 ${
                        isDark ? 'bg-[#222836] text-[#D1D5DB]' : 'bg-[#F0F1F4] text-[#4B5563]'
                      }`}
                    >
                      <Plus className="w-4 h-4" strokeWidth={2.5} />
                    </div>

                    {/* Option 2: Headless + Korblox */}
                    <button
                      type="button"
                      onClick={() => setSelectedGiftOption('bundle')}
                      className={`h-full rounded-[14px] border-2 p-3.5 flex flex-col items-center text-center transition-all cursor-pointer ${
                        selectedGiftOption === 'bundle'
                          ? 'border-[#2558FF] bg-[#2558FF]/6 shadow-[0_6px_18px_rgba(37,88,255,0.12)]'
                          : isDark
                            ? 'border-[#262B38] bg-[#11141B] hover:border-[#374151]'
                            : 'border-[#E5E7EB] bg-[#f7f7f8] hover:border-[#cfd3dc]'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1.5 mb-2.5">
                        <div
                          className={`w-[50px] h-[64px] rounded-[11px] flex items-center justify-center p-1 ${
                            isDark ? 'bg-[#1D2330]' : 'bg-[#E5E7EB]'
                          }`}
                        >
                          <img
                            src={HEADLESS_HORSEMAN.imageUrl}
                            alt={HEADLESS_HORSEMAN.name}
                            className="max-w-full max-h-full object-contain"
                            draggable={false}
                          />
                        </div>
                        <div
                          className={`w-[50px] h-[64px] rounded-[11px] flex items-center justify-center p-1 ${
                            isDark ? 'bg-[#1D2330]' : 'bg-[#E5E7EB]'
                          }`}
                        >
                          <img
                            src={KORBLOX_DEATHSPEAKER.imageUrl}
                            alt={KORBLOX_DEATHSPEAKER.name}
                            className="max-w-full max-h-full object-contain"
                            draggable={false}
                          />
                        </div>
                      </div>
                      <div className="text-[13.5px] font-bold leading-snug">
                        Headless + Korblox
                      </div>
                      <div className="mt-1.5 inline-flex items-center gap-1">
                        <RobuxCoinIcon
                          className={`w-[14px] h-[14px] ${
                            isDark ? 'brightness-0 invert' : ''
                          }`}
                        />
                        <span className="font-['Montserrat',sans-serif] text-[13px] font-bold tabular-nums">
                          {comboPrice.toLocaleString()}
                        </span>
                      </div>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('pick-recipient')}
                    className="mt-5 w-full h-[44px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[15px] font-bold transition-colors cursor-pointer"
                  >
                    Select
                  </button>
                </motion.div>
              )}

              {/* STEP 1: Select Recipient (Friends or Directory Search) */}
              {step === 'pick-recipient' && (
                <motion.div
                  key="gift-step-pick"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  className="px-6 pb-6 pt-1"
                >
                  {/* Item Preview Banner */}
                  <div
                    className={`rounded-[12px] p-3 flex items-center gap-3 ${
                      isDark ? 'bg-[#11141B]' : 'bg-[#f7f7f8]'
                    }`}
                  >
                    {isBundleChosen ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div
                          className={`w-[46px] h-[46px] rounded-[10px] flex items-center justify-center p-1 ${
                            isDark ? 'bg-[#1D2330]' : 'bg-[#E5E7EB]'
                          }`}
                        >
                          <img
                            src={comboPrimaryItem.imageUrl}
                            alt={comboPrimaryItem.name}
                            className="max-w-full max-h-full object-contain"
                            draggable={false}
                          />
                        </div>
                        <Plus
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                          strokeWidth={2.5}
                        />
                        <div
                          className={`w-[46px] h-[46px] rounded-[10px] flex items-center justify-center p-1 ${
                            isDark ? 'bg-[#1D2330]' : 'bg-[#E5E7EB]'
                          }`}
                        >
                          <img
                            src={comboSecondaryItem.imageUrl}
                            alt={comboSecondaryItem.name}
                            className="max-w-full max-h-full object-contain"
                            draggable={false}
                          />
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`w-[50px] h-[50px] rounded-[10px] flex items-center justify-center p-1 shrink-0 ${
                          isDark ? 'bg-[#1D2330]' : 'bg-[#E5E7EB]'
                        }`}
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="max-w-full max-h-full object-contain"
                          draggable={false}
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-bold leading-snug truncate">
                        {effectiveGiftName}
                      </div>
                      <div className="mt-0.5 inline-flex items-center gap-1.5">
                        <RobuxCoinIcon
                          className={`w-[15px] h-[15px] ${
                            isDark ? 'brightness-0 invert' : ''
                          }`}
                        />
                        <span className="font-['Montserrat',sans-serif] text-[14px] font-bold tabular-nums">
                          {effectiveGiftPrice === 0 ? 'Free' : effectiveGiftPrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Search Input Pill */}
                  <div
                    className={`mt-3.5 h-[44px] rounded-full px-4 flex items-center gap-2.5 transition-all ${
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
                      placeholder="Search friend or Roblox username"
                      aria-label="Search friend or Roblox username"
                      className={`w-full bg-transparent text-[14.5px] focus:outline-none ${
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

                  {/* Friends Header */}
                  <div className="mt-4">
                    <div className="text-[15.5px] font-bold mb-2">
                      Select Recipient ({friends.length}{' '}
                      {friends.length === 1 ? 'Friend' : 'Friends'})
                    </div>

                    {!searchQuery.trim() ? (
                      friends.length === 0 ? (
                        <div
                          className={`py-7 px-4 text-center rounded-[12px] border text-[13px] ${
                            isDark
                              ? 'border-[#262B38] text-[#9CA3AF]'
                              : 'border-[#eceef2] text-[#606266]'
                          }`}
                        >
                          No friends added yet
                        </div>
                      ) : (
                        <div className="space-y-1 max-h-[250px] overflow-y-auto pr-1">
                          {friends.map((friend) => (
                            <button
                              key={friend.id}
                              type="button"
                              onClick={() => handleSelectFriend(friend)}
                              className={`w-full flex items-center gap-3.5 px-2.5 py-2 rounded-[12px] text-left transition-colors cursor-pointer ${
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
                              <div className="min-w-0">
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
                                <div
                                  className={`text-[13px] truncate ${
                                    isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                                  }`}
                                >
                                  @{friend.username}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )
                    ) : (
                      <div>
                        <div
                          className={`text-[12.5px] font-semibold mb-2 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                        >
                          {isSearching ? 'Searching Directory...' : 'Directory'}
                        </div>

                        {!isSearching && searchResults.length === 0 ? (
                          <div
                            className={`py-7 px-4 text-center rounded-[12px] border text-[13px] ${
                              isDark
                                ? 'border-[#262B38] text-[#9CA3AF]'
                                : 'border-[#eceef2] text-[#606266]'
                            }`}
                          >
                            No Roblox players found for &ldquo;{searchQuery}&rdquo;.
                          </div>
                        ) : (
                          <div className="space-y-1 max-h-[235px] overflow-y-auto pr-1">
                            {searchResults.map((person) => (
                              <button
                                key={person.id}
                                type="button"
                                onClick={() => handleSelectSearchPerson(person)}
                                className={`w-full flex items-center gap-3.5 px-2.5 py-2 rounded-[12px] text-left transition-colors cursor-pointer ${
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
                                    className={`text-[13px] truncate ${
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
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Confirm Gift (Send Gift / Back) */}
              {step === 'confirm-gift' && selectedRecipient && (
                <motion.div
                  key="gift-step-confirm"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.15 }}
                  className="px-6 pb-6 pt-1 space-y-3"
                >
                  {/* Card 1: Gift Item */}
                  <div
                    className={`rounded-[12px] p-3.5 flex items-center gap-3.5 ${
                      isDark ? 'bg-[#11141B]' : 'bg-[#f7f7f8]'
                    }`}
                  >
                    {isBundleChosen ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div
                          className={`w-[48px] h-[48px] rounded-[10px] flex items-center justify-center p-1 ${
                            isDark ? 'bg-[#1D2330]' : 'bg-[#E5E7EB]'
                          }`}
                        >
                          <img
                            src={comboPrimaryItem.imageUrl}
                            alt={comboPrimaryItem.name}
                            className="max-w-full max-h-full object-contain"
                            draggable={false}
                          />
                        </div>
                        <Plus
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                          }`}
                          strokeWidth={2.5}
                        />
                        <div
                          className={`w-[48px] h-[48px] rounded-[10px] flex items-center justify-center p-1 ${
                            isDark ? 'bg-[#1D2330]' : 'bg-[#E5E7EB]'
                          }`}
                        >
                          <img
                            src={comboSecondaryItem.imageUrl}
                            alt={comboSecondaryItem.name}
                            className="max-w-full max-h-full object-contain"
                            draggable={false}
                          />
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`w-[54px] h-[54px] rounded-[10px] flex items-center justify-center p-1 shrink-0 ${
                          isDark ? 'bg-[#1D2330]' : 'bg-[#E5E7EB]'
                        }`}
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="max-w-full max-h-full object-contain"
                          draggable={false}
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-[12px] ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Gift Item
                      </div>
                      <div className="text-[15px] font-bold truncate">{effectiveGiftName}</div>
                      <div className="mt-0.5 inline-flex items-center gap-1.5">
                        <RobuxCoinIcon
                          className={`w-[15px] h-[15px] ${
                            isDark ? 'brightness-0 invert' : ''
                          }`}
                        />
                        <span className="font-['Montserrat',sans-serif] text-[14.5px] font-bold tabular-nums">
                          {effectiveGiftPrice === 0 ? 'Free' : effectiveGiftPrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Sending To */}
                  <div
                    className={`rounded-[12px] p-3.5 flex items-center gap-3.5 ${
                      isDark ? 'bg-[#11141B]' : 'bg-[#f7f7f8]'
                    }`}
                  >
                    {selectedRecipient.avatarUrl ? (
                      <img
                        src={selectedRecipient.avatarUrl}
                        alt={selectedRecipient.displayName}
                        className="w-[48px] h-[48px] rounded-full object-cover shrink-0 bg-[#e5e7eb]"
                      />
                    ) : (
                      <div
                        style={{ backgroundColor: selectedRecipient.avatarColor || '#e5e7eb' }}
                        className="w-[48px] h-[48px] rounded-full flex items-center justify-center text-[17px] font-extrabold text-[#202225] shrink-0"
                      >
                        {selectedRecipient.displayName[0]}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-[12px] ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Sending To
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[15px] font-bold truncate">
                          {selectedRecipient.displayName}
                        </span>
                        {selectedRecipient.hasVerifiedBadge && (
                          <VerifiedBadgeIcon className="w-[16px] h-[16px]" />
                        )}
                      </div>
                      <div
                        className={`text-[13px] truncate ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        @{selectedRecipient.username}
                      </div>
                    </div>
                  </div>

                  {/* Send Gift (Hold) & Back Buttons */}
                  <div className="pt-1 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        if (e.button !== 0 && e.pointerType === 'mouse') return;
                        startHoldGift();
                      }}
                      onPointerUp={cancelHoldGift}
                      onPointerLeave={cancelHoldGift}
                      onPointerCancel={cancelHoldGift}
                      onKeyDown={(e) => {
                        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                          e.preventDefault();
                          startHoldGift();
                        }
                      }}
                      onKeyUp={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          cancelHoldGift();
                        }
                      }}
                      onBlur={cancelHoldGift}
                      className={`relative overflow-hidden h-[44px] rounded-[10px] text-[14.5px] font-bold transition-colors select-none touch-none cursor-pointer ${
                        isHoldingGift
                          ? 'bg-[#193BB8] text-white'
                          : 'bg-[#2558FF] hover:bg-[#1E4BE0] text-white'
                      }`}
                    >
                      {isHoldingGift && (
                        <span
                          aria-hidden="true"
                          style={{ width: `${Math.round(holdProgress * 1000) / 10}%` }}
                          className="absolute inset-y-0 left-0 bg-[#3B76FF] pointer-events-none"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">
                        {isHoldingGift
                          ? `Holding... ${Math.max(1, Math.ceil((1 - holdProgress) * 3))}s`
                          : 'Send Gift (Hold)'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        cancelHoldGift();
                        setStep('pick-recipient');
                      }}
                      className={`h-[44px] rounded-[10px] text-[15px] font-bold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#262C3A] hover:bg-[#323A4D] text-white'
                          : 'bg-[#eceef2] hover:bg-[#dfe2e8] text-[#202225]'
                      }`}
                    >
                      Back
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Insufficient Robux Prompt */}
              {step === 'insufficient-robux' && (
                <motion.div
                  key="gift-step-insufficient"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="px-6 pb-6 pt-5 flex flex-col items-center text-center"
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
                    Buy {Math.max(1, effectiveGiftPrice - robuxBalance).toLocaleString()} Robux to complete this transaction.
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

              {/* STEP 4: Gift Sent! */}
              {step === 'success' && selectedRecipient && (
                <motion.div
                  key="gift-step-success"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  className="px-6 pb-6 pt-5 flex flex-col items-center text-center"
                >
                  <div className="w-[64px] h-[64px] rounded-full border-[2px] border-[#10B981] flex items-center justify-center mb-4">
                    <Check className="w-[30px] h-[30px] text-[#10B981]" strokeWidth={2.2} />
                  </div>

                  <h3 className="text-[19px] font-bold">Gift Sent!</h3>
                  <p
                    className={`mt-1.5 text-[14px] leading-relaxed mb-6 ${
                      isDark ? 'text-[#D1D5DB]' : 'text-[#4B5563]'
                    }`}
                  >
                    You gifted <span className="font-bold">{effectiveGiftName}</span> to{' '}
                    <span className="font-bold">@{selectedRecipient.username}</span>
                  </p>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full h-[44px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[15px] font-bold transition-colors cursor-pointer"
                  >
                    OK
                  </button>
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
