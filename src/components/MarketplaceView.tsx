import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Gift,
  Info,
  MoreHorizontal,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import {
  RobloxPlusHexIcon,
  RobuxCoinIcon,
  VerifiedBadgeIcon,
} from './RobloxIcons';
import { formatRobuxDisplay } from './AdminPanelModal';
import { FeaturedBundleId, GiftButtonColor, UiDesignMode } from '../data/themes';

export interface MarketplaceItem {
  id: string;
  name: string;
  creatorName: string;
  creatorVerified: boolean;
  price: number;
  imageUrl: string;
  tradable: string;
  type: string;
  placement: string;
  created: string;
  description: string;
  favoritesLabel: string;
}

export const KORBLOX_DEATHSPEAKER: MarketplaceItem = {
  id: 'korblox-deathspeaker',
  name: 'Korblox Deathspeaker',
  creatorName: 'Roblox',
  creatorVerified: true,
  price: 17000,
  imageUrl: '/assets/ui/marketplace/korblox-deathspeaker.png',
  tradable: 'No',
  type: 'Characters',
  placement: 'Full Body',
  created: 'Aug 14, 2018',
  description:
    'His tribe is widely considered the best and strongest of the twelve Korblox tribes. No one dares challenge his authority.',
  favoritesLabel: '3.4M',
};

export const HEADLESS_HORSEMAN: MarketplaceItem = {
  id: 'headless-horseman',
  name: 'Headless Horseman',
  creatorName: 'Roblox',
  creatorVerified: true,
  price: 31000,
  imageUrl: '/assets/ui/marketplace/headless-horseman.png',
  tradable: 'No',
  type: 'Characters',
  placement: 'Full Body',
  created: 'Oct 31, 2013',
  description: 'No, you must believe me. It was a horseman, a dead one. Headless.',
  favoritesLabel: '3.4M',
};

export const MARKETPLACE_RECOMMENDATIONS: MarketplaceItem[] = [
  {
    id: 'skeleton',
    name: 'Skeleton',
    creatorName: 'Roblox',
    creatorVerified: true,
    price: 500,
    imageUrl: '/assets/ui/marketplace/rec-skeleton.png',
    tradable: 'No',
    type: 'Characters',
    placement: 'Full Body',
    created: 'Oct 18, 2018',
    description: 'Spooky classic Roblox Skeleton bundle.',
    favoritesLabel: '1.1M',
  },
  {
    id: 'korblox-lord-of-death',
    name: 'Korblox Lord of Death',
    creatorName: 'Roblox',
    creatorVerified: true,
    price: 4500,
    imageUrl: '/assets/ui/marketplace/rec-korblox-lord.png',
    tradable: 'No',
    type: 'Characters',
    placement: 'Full Body',
    created: 'Oct 25, 2017',
    description: 'Command the undead legions as the Korblox Lord of Death.',
    favoritesLabel: '920K',
  },
  {
    id: 'pirate-swashbuckler',
    name: 'Pirate Swashbuckler',
    creatorName: 'Roblox',
    creatorVerified: true,
    price: 400,
    imageUrl: '/assets/ui/marketplace/rec-pirate.png',
    tradable: 'No',
    type: 'Characters',
    placement: 'Full Body',
    created: 'Sep 19, 2016',
    description: 'Sail the high seas with the classic Pirate Swashbuckler bundle.',
    favoritesLabel: '480K',
  },
  {
    id: 'oinan-thickhoof',
    name: 'Oinan Thickhoof',
    creatorName: 'Roblox',
    creatorVerified: true,
    price: 250,
    imageUrl: '/assets/ui/marketplace/rec-oinan.png',
    tradable: 'No',
    type: 'Characters',
    placement: 'Full Body',
    created: 'May 12, 2019',
    description: 'A mighty warrior of the northern plains.',
    favoritesLabel: '215K',
  },
  {
    id: 'mr-toilet',
    name: 'Mr. Toilet',
    creatorName: 'Roblox',
    creatorVerified: true,
    price: 350,
    imageUrl: '/assets/ui/marketplace/rec-toilet.png',
    tradable: 'No',
    type: 'Characters',
    placement: 'Full Body',
    created: 'Apr 01, 2019',
    description: 'Always spotless and ready for battle.',
    favoritesLabel: '640K',
  },
  {
    id: 'iron-bulb',
    name: 'Iron Bulb',
    creatorName: '@EternityReality',
    creatorVerified: false,
    price: 250,
    imageUrl: '/assets/ui/marketplace/rec-iron-bulb.png',
    tradable: 'No',
    type: 'Characters',
    placement: 'Full Body',
    created: 'Nov 03, 2023',
    description: 'Bright ideas forged in solid iron.',
    favoritesLabel: '190K',
  },
  {
    id: 'doll-avatar-fashion',
    name: 'Doll Avatar (Fashion)',
    creatorName: 'Roblox',
    creatorVerified: false,
    price: 0,
    imageUrl: '/assets/ui/marketplace/rec-doll.png',
    tradable: 'No',
    type: 'Characters',
    placement: 'Full Body',
    created: 'Feb 14, 2024',
    description: 'Clean stylized fashion doll character bundle.',
    favoritesLabel: '310K',
  },
];

interface MarketplaceViewProps {
  robuxBalance: number;
  compactBalance?: boolean;
  hasRobloxPlus?: boolean;
  colorTheme: 'light' | 'dark';
  giftButtonColor?: GiftButtonColor;
  featuredBundle?: FeaturedBundleId;
  uiDesignMode?: UiDesignMode;
  bundleGiftingEnabled?: boolean;
  ownedIds: string[];
  cartIds: string[];
  onToggleCartItem: (itemId: string) => void;
  onBuyItem: (item: MarketplaceItem, chargedPrice?: number) => boolean;
  onOpenGiftModal: (item: MarketplaceItem) => void;
  onNavigateToBuyRobux?: () => void;
}

export function MarketplaceView({
  robuxBalance,
  compactBalance = false,
  hasRobloxPlus = true,
  colorTheme,
  giftButtonColor = 'green',
  featuredBundle = 'korblox-deathspeaker',
  uiDesignMode = 'normal',
  bundleGiftingEnabled = true,
  ownedIds,
  cartIds,
  onToggleCartItem,
  onBuyItem,
  onOpenGiftModal,
  onNavigateToBuyRobux,
}: MarketplaceViewProps) {
  const featuredItem =
    featuredBundle === 'headless-horseman' ? HEADLESS_HORSEMAN : KORBLOX_DEATHSPEAKER;

  const [selectedItem, setSelectedItem] = useState<MarketplaceItem>(featuredItem);
  const [favorited, setFavorited] = useState(false);
  const [tryOnActive, setTryOnActive] = useState(false);
  const [is3D, setIs3D] = useState(false);
  const [buyModalOpen, setBuyModalOpen] = useState(false);
  const [buyModalStep, setBuyModalStep] = useState<'confirm' | 'insufficient-robux'>('confirm');
  const [plusBreakdownOpen, setPlusBreakdownOpen] = useState(false);

  useEffect(() => {
    setSelectedItem(
      featuredBundle === 'headless-horseman' ? HEADLESS_HORSEMAN : KORBLOX_DEATHSPEAKER
    );
    setTryOnActive(false);
    setIs3D(false);
    setBuyModalOpen(false);
    setBuyModalStep('confirm');
    setPlusBreakdownOpen(false);
  }, [featuredBundle]);

  const isDark = colorTheme === 'dark';
  const isMali = uiDesignMode === 'mali';
  const isOwned = ownedIds.includes(selectedItem.id);
  const inCart = cartIds.includes(selectedItem.id);
  const isKorbloxOrHeadless =
    selectedItem.id === KORBLOX_DEATHSPEAKER.id || selectedItem.id === HEADLESS_HORSEMAN.id;
  const showGiftButton = !isKorbloxOrHeadless || bundleGiftingEnabled;
  const showKorblox3DVideo = is3D && selectedItem.id === KORBLOX_DEATHSPEAKER.id;

  const plusSavings =
    hasRobloxPlus && selectedItem.price > 0 ? Math.round(selectedItem.price * 0.1) : 0;
  const discountedTotal = Math.max(0, selectedItem.price - plusSavings);

  const handleSelectItem = (item: MarketplaceItem) => {
    setSelectedItem(item);
    setTryOnActive(false);
    setIs3D(false);
    setBuyModalOpen(false);
    setBuyModalStep('confirm');
    setPlusBreakdownOpen(false);
  };

  const handleOpenBuyModal = () => {
    if (isOwned) return;
    setBuyModalStep('confirm');
    setPlusBreakdownOpen(false);
    setBuyModalOpen(true);
  };

  const handleConfirmModalBuy = () => {
    if (isOwned) return;
    if (robuxBalance < discountedTotal) {
      setBuyModalStep('insufficient-robux');
      return;
    }
    const ok = onBuyItem(selectedItem, discountedTotal);
    if (ok) {
      setBuyModalOpen(false);
      setBuyModalStep('confirm');
      setPlusBreakdownOpen(false);
    }
  };

  const handleToggleCart = () => {
    onToggleCartItem(selectedItem.id);
  };

  return (
    <div className="max-w-[940px] mx-auto px-4 sm:px-6 pt-5 pb-12">
      {/* Main Item Showcase Row */}
      <div className="grid grid-cols-1 md:grid-cols-[410px_1fr] gap-6 items-start">
        {/* Left: Item Square Preview + Favorite Star */}
        <div>
          <div
            className={`relative aspect-square w-full overflow-hidden flex items-center justify-center transition-all ${
              isMali ? (isDark ? 'rblx-mali-card-dark' : 'rblx-mali-card') : 'rounded-[6px]'
            } ${
              showKorblox3DVideo
                ? 'p-0'
                : selectedItem.id === HEADLESS_HORSEMAN.id
                  ? 'px-6 pt-5 pb-16'
                  : 'p-6'
            } ${
              showKorblox3DVideo
                ? 'bg-[#EBECEF]'
                : isDark
                  ? 'bg-[#191E2A]'
                  : 'bg-[#EDEEF1]'
            }`}
          >
            {showKorblox3DVideo ? (
              <div className="w-[66%] h-[66%] overflow-hidden flex items-center justify-center">
                <video
                  src="/assets/aistudio/lv_0_20261220214338_cedf07a5.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-label="Korblox Deathspeaker 3D preview"
                  className={`w-full h-full object-cover object-center scale-[1.04] select-none pointer-events-none ${
                    tryOnActive ? 'drop-shadow-[0_0_24px_rgba(51,95,255,0.45)]' : ''
                  }`}
                />
              </div>
            ) : (
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
                draggable={false}
                className={`${
                  selectedItem.id === HEADLESS_HORSEMAN.id
                    ? 'max-h-[78%] max-w-[84%]'
                    : 'max-h-[88%] max-w-[88%]'
                } object-contain select-none transition-transform duration-500 ${
                  is3D ? 'scale-105 rotate-3' : ''
                } ${tryOnActive ? 'drop-shadow-[0_0_24px_rgba(51,95,255,0.45)]' : ''}`}
              />
            )}

            {tryOnActive && (
              <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-[6px] bg-[#2558FF] text-white text-[11.5px] font-bold shadow-xs">
                Trying On
              </span>
            )}

            {/* Try On & 3D Pills bottom-right */}
            <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTryOnActive((v) => !v)}
                className={`px-3 h-[30px] rounded-[6px] text-[12.5px] font-semibold transition-all cursor-pointer ${
                  isMali ? 'rblx-mali-btn' : ''
                } ${
                  tryOnActive
                    ? 'bg-[#2558FF] text-white'
                    : isDark
                      ? 'bg-[#2A3142] hover:bg-[#363F54] text-[#F3F4F6]'
                      : 'bg-[#D3D5DB] hover:bg-[#C5C8D0] text-[#202225]'
                }`}
              >
                Try On
              </button>
              <button
                type="button"
                onClick={() => setIs3D((v) => !v)}
                className={`px-2.5 h-[30px] rounded-[6px] text-[12.5px] font-semibold transition-all cursor-pointer ${
                  isMali ? 'rblx-mali-btn' : ''
                } ${
                  is3D
                    ? 'bg-[#2558FF] text-white'
                    : isDark
                      ? 'bg-[#2A3142] hover:bg-[#363F54] text-[#F3F4F6]'
                      : 'bg-[#D3D5DB] hover:bg-[#C5C8D0] text-[#202225]'
                }`}
              >
                {is3D ? '2D' : '3D'}
              </button>
            </div>
          </div>

          {/* Star + Favorites count */}
          <button
            type="button"
            onClick={() => setFavorited((v) => !v)}
            className={`mt-2.5 inline-flex items-center gap-1.5 text-[14px] font-medium cursor-pointer transition-colors ${
              isDark ? 'text-[#D1D5DB] hover:text-white' : 'text-[#4B5563] hover:text-[#202225]'
            }`}
          >
            <Star
              className={`w-[18px] h-[18px] ${
                favorited ? 'fill-[#F59E0B] text-[#F59E0B]' : ''
              }`}
              strokeWidth={1.75}
            />
            <span>{selectedItem.favoritesLabel}</span>
          </button>
        </div>

        {/* Right: Title, Creator, Price, Actions & Metadata */}
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-[28px] sm:text-[30px] font-extrabold leading-tight tracking-[-0.02em]">
                {selectedItem.name}
              </h1>
              <div className="mt-1 flex items-center gap-1 text-[13.5px]">
                <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>By</span>
                <span className="font-semibold">{selectedItem.creatorName}</span>
                {selectedItem.creatorVerified && (
                  <VerifiedBadgeIcon className="w-[16px] h-[16px]" />
                )}
              </div>
            </div>

            {/* Shopping Cart Icon with Blue Count Badge */}
            <button
              type="button"
              onClick={handleToggleCart}
              aria-label={`Shopping cart (${cartIds.length} items)`}
              className={`relative p-1.5 rounded-[8px] transition-colors cursor-pointer shrink-0 ${
                isDark ? 'hover:bg-[#1F2533] text-[#D1D5DB]' : 'hover:bg-[#f2f3f5] text-[#4B5563]'
              }`}
            >
              <ShoppingCart className="w-[24px] h-[24px]" strokeWidth={1.75} />
              <span className="absolute -top-0.5 -right-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#335FFF] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartIds.length}
              </span>
            </button>
          </div>

          <div
            className={`my-3.5 border-t ${
              isDark ? 'border-[#252A36]' : 'border-[#E5E7EB]'
            }`}
          />

          {/* Price Row */}
          <div className="grid grid-cols-[120px_1fr] items-center gap-3 mb-3.5">
            <span className={`text-[14px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
              Price
            </span>
            <div className="inline-flex items-center gap-1.5">
              <RobuxCoinIcon
                className={`w-[18px] h-[18px] ${isDark ? 'brightness-0 invert' : ''}`}
              />
              <span className="font-['Montserrat',sans-serif] text-[18px] font-bold tabular-nums">
                {selectedItem.price === 0 ? 'Free' : selectedItem.price.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Buy, Add to cart, or Item Owned state + Gift Button */}
          <div className="space-y-2.5">
            {isOwned ? (
              <div className="pt-0.5 pb-1">
                <div
                  className={`flex items-center justify-between gap-2 pb-3 border-b ${
                    isDark ? 'border-[#252A36]' : 'border-[#E5E7EB]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-[18px] h-[18px] rounded-full bg-[#00B06F] flex items-center justify-center shrink-0">
                      <Check className="w-[11px] h-[11px] text-white" strokeWidth={3} />
                    </span>
                    <span className="text-[14px] font-medium">Item Owned</span>
                  </div>

                  <button
                    type="button"
                    aria-label="Item options"
                    className={`p-1 rounded-[6px] transition-colors cursor-pointer ${
                      isDark
                        ? 'text-[#9CA3AF] hover:bg-[#1F2533] hover:text-white'
                        : 'text-[#606266] hover:bg-[#f2f3f5] hover:text-[#202225]'
                    }`}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                <div className="pt-3 flex items-center justify-between gap-3">
                  <span
                    className={`text-[14px] ${
                      isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'
                    }`}
                  >
                    This item is available in your inventory.
                  </span>

                  <button
                    type="button"
                    onClick={() => setTryOnActive((v) => !v)}
                    aria-label="Available in inventory"
                    title="Available in your inventory"
                    className={`w-[38px] h-[38px] rounded-[8px] flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      tryOnActive
                        ? 'bg-[#335FFF] text-white'
                        : isDark
                          ? 'bg-[#232834] hover:bg-[#2E3545] text-[#D1D5DB]'
                          : 'bg-[#E5E7EB] hover:bg-[#D7DAE0] text-[#4B5563]'
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-[19px] h-[19px]"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="7.5" r="2.7" />
                      <path d="M8.5 13.2a3.5 3.5 0 0 1 7 0v3.3h-1.8v2.5h-3.4v-2.5H8.5v-3.3Z" />
                      <ellipse cx="12" cy="19.8" rx="6.5" ry="1.6" />
                    </svg>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleOpenBuyModal}
                  className={`w-full h-[42px] rounded-[8px] text-[15px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 bg-[#335FFF] hover:bg-[#254CE0] active:bg-[#1E40C0] text-white ${
                    isMali ? 'rblx-mali-btn-primary' : ''
                  }`}
                >
                  Buy
                </button>

                <button
                  type="button"
                  onClick={handleToggleCart}
                  className={`w-full h-[42px] rounded-[8px] text-[15px] font-bold transition-all cursor-pointer ${
                    isMali ? 'rblx-mali-btn' : ''
                  } ${
                    isDark
                      ? 'bg-[#232834] hover:bg-[#2E3545] text-white'
                      : 'bg-[#232527] hover:bg-[#17181A] text-white'
                  }`}
                >
                  {inCart ? 'Remove from cart' : 'Add to cart'}
                </button>
              </>
            )}

            {isOwned && (
              <button
                type="button"
                onClick={() => setTryOnActive((v) => !v)}
                aria-label="Equip item"
                title="Equip item"
                className={`w-full h-[42px] rounded-[8px] bg-[#145BFF] hover:bg-[#0E4DE0] active:bg-[#0A3FC0] text-white flex items-center justify-center transition-colors cursor-pointer ${
                  isMali ? 'rblx-mali-btn-primary' : ''
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-[22px] h-[22px]"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="6.8" r="2.6" />
                  <path d="M8.4 12.6a3.6 3.6 0 0 1 7.2 0v3.5h-1.8v2.7h-3.6v-2.7H8.4v-3.5Z" />
                  <ellipse cx="12" cy="19.6" rx="6.6" ry="1.8" />
                </svg>
              </button>
            )}

            {showGiftButton && (
              <button
                type="button"
                onClick={() => onOpenGiftModal(selectedItem)}
                className={`w-full h-[40px] rounded-[8px] text-[14.5px] font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-2 border ${
                  isMali ? 'rblx-mali-btn' : ''
                } ${
                  giftButtonColor === 'green'
                    ? 'bg-[#00B06F] hover:bg-[#009960] active:bg-[#008553] border-transparent text-white'
                    : isDark
                      ? 'bg-[#171B24] hover:bg-[#222836] border-[#2A3142] text-white'
                      : 'bg-white hover:bg-[#F2F3F5] border-[#DCE0E8] text-[#202225]'
                }`}
              >
                <Gift className="w-4 h-4" strokeWidth={2.2} />
                <span>Gift</span>
              </button>
            )}
          </div>

          {/* Item Metadata Table */}
          <div className="mt-5 space-y-2.5 text-[13.5px]">
            <div className="grid grid-cols-[120px_1fr] gap-3">
              <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>Tradable</span>
              <span>{selectedItem.tradable}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-3">
              <span
                className={`inline-flex items-center gap-1 ${
                  isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                }`}
              >
                <span>Type</span>
                <Info className="w-3.5 h-3.5" />
              </span>
              <span>{selectedItem.type}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-3">
              <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>Placement</span>
              <span>{selectedItem.placement}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-3">
              <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>Created</span>
              <span>{selectedItem.created}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-3">
              <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>Description</span>
              <p className="leading-[1.45]">{selectedItem.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations Card Section */}
      <section
        aria-labelledby="recommendations-heading"
        className={`mt-7 rounded-[8px] border p-4 transition-colors ${
          isDark
            ? 'bg-[#14171F] border-[#252A36]'
            : 'bg-[var(--rblx-soft-card-bg)] border-[var(--rblx-card-border)]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 id="recommendations-heading" className="text-[17px] font-bold">
            Recommendations
          </h2>
          {selectedItem.id !== featuredItem.id && (
            <button
              type="button"
              onClick={() => handleSelectItem(featuredItem)}
              className="text-[12px] font-semibold text-[#335FFF] hover:underline cursor-pointer"
            >
              Back to {featuredItem.name}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
          {MARKETPLACE_RECOMMENDATIONS.map((item) => {
            const active = selectedItem.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectItem(item)}
                className={`text-left group cursor-pointer rounded-[8px] transition-all ${
                  active ? 'ring-2 ring-[#335FFF] p-1 -m-1' : ''
                }`}
              >
                <div
                  className={`aspect-square w-full rounded-[8px] overflow-hidden flex items-center justify-center p-2 transition-colors ${
                    isDark
                      ? 'bg-[#1F2533] group-hover:bg-[#272F40]'
                      : 'bg-[#C4C6D0]/75 group-hover:bg-[#B8BAC6]/80'
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    draggable={false}
                    className="max-w-full max-h-full object-contain select-none transition-transform duration-150 group-hover:scale-105"
                  />
                </div>
                <div className="mt-1.5 text-[12px] font-semibold leading-tight line-clamp-2">
                  {item.name}
                </div>
                {item.creatorName !== 'Roblox' && (
                  <div
                    className={`text-[10.5px] truncate mt-0.5 ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                    }`}
                  >
                    By {item.creatorName}
                  </div>
                )}
                {item.price > 0 && (
                  <div className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-semibold">
                    <RobuxCoinIcon
                      className={`w-[13px] h-[13px] ${isDark ? 'brightness-0 invert' : ''}`}
                    />
                    <span className="tabular-nums">{item.price.toLocaleString()}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Centered "Buy item" Modal with Expandable Plus Savings Breakdown */}
      <AnimatePresence>
        {buyModalOpen && (
          <motion.div
            key="marketplace-buy-item-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setBuyModalOpen(false)}
            className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-[1.5px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Buy item"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-[400px] rounded-[14px] shadow-[0_24px_60px_rgba(0,0,0,0.28)] overflow-hidden ${
                isMali ? 'rblx-mali-modal' : ''
              } ${
                isDark
                  ? 'bg-[#171B24] border border-[#2A3142] text-[#F3F4F6]'
                  : 'bg-white text-[#202225]'
              }`}
            >
              {/* Modal Header */}
              <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-3">
                <h2 className="text-[18px] font-bold tracking-[-0.015em]">Buy item</h2>
                <div className="flex items-center gap-3">
                  {buyModalStep === 'insufficient-robux' && (
                    <div className="inline-flex items-center gap-1.5">
                      <RobuxCoinIcon
                        className={`w-[17px] h-[17px] ${isDark ? 'brightness-0 invert' : ''}`}
                      />
                      <span className="font-['Montserrat',sans-serif] text-[14.5px] font-semibold tabular-nums">
                        {formatRobuxDisplay(robuxBalance, compactBalance)}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setBuyModalOpen(false)}
                    aria-label="Close Buy item"
                    className={`w-[28px] h-[28px] rounded-[7px] flex items-center justify-center transition-colors cursor-pointer ${
                      isDark
                        ? 'hover:bg-[#222836] text-[#9CA3AF] hover:text-white'
                        : 'hover:bg-[#f2f3f5] text-[#4B5563] hover:text-[#202225]'
                    }`}
                  >
                    <X className="w-[18px] h-[18px]" strokeWidth={2} />
                  </button>
                </div>
              </div>

              {buyModalStep === 'insufficient-robux' ? (
                <div className="px-6 pb-6 pt-5 flex flex-col items-center text-center">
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
                    Buy {Math.max(1, discountedTotal - robuxBalance).toLocaleString()} Robux to complete this transaction.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setBuyModalOpen(false);
                      onNavigateToBuyRobux?.();
                    }}
                    className={`w-full h-[44px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[14.5px] font-bold transition-colors cursor-pointer ${
                      isMali ? 'rblx-mali-btn-primary' : ''
                    }`}
                  >
                    Buy
                  </button>
                </div>
              ) : (
                <div className="px-5 pb-5 space-y-4">
                  {/* Item Row */}
                  <div className="flex items-center gap-3.5">
                    <div className="w-[64px] h-[64px] rounded-[10px] flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={selectedItem.imageUrl}
                        alt={selectedItem.name}
                        draggable={false}
                        className="max-w-full max-h-full object-contain select-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="text-[15px] font-bold leading-snug truncate">
                        {selectedItem.name}
                      </div>
                      <div
                        className={`text-[13px] mt-0.5 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                        }`}
                      >
                        Permanent
                      </div>
                      <div className="mt-1 flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1">
                          <RobuxCoinIcon
                            className={`w-[15px] h-[15px] ${
                              isDark ? 'brightness-0 invert' : ''
                            }`}
                          />
                          <span className="font-['Montserrat',sans-serif] text-[14.5px] font-bold tabular-nums">
                            {discountedTotal === 0 ? 'Free' : discountedTotal.toLocaleString()}
                          </span>
                        </span>

                        {plusSavings > 0 && (
                          <span
                            className={`inline-flex items-center gap-1 ${
                              isDark ? 'text-[#9CA3AF]' : 'text-[#6B7280]'
                            }`}
                          >
                            <RobuxCoinIcon
                              className={`w-[14px] h-[14px] opacity-60 ${
                                isDark ? 'brightness-0 invert' : ''
                              }`}
                            />
                            <span className="font-['Montserrat',sans-serif] text-[13.5px] font-medium line-through tabular-nums">
                              {selectedItem.price.toLocaleString()}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expandable "Saving X with Plus" Accordion */}
                  {plusSavings > 0 && (
                    <div
                      className={`rounded-[10px] border transition-colors ${
                        isDark ? 'border-[#2A3142] bg-[#121620]' : 'border-[#E5E7EB] bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setPlusBreakdownOpen((v) => !v)}
                        aria-expanded={plusBreakdownOpen}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold">
                          <RobloxPlusHexIcon
                            className={`w-[15px] h-[15px] opacity-75 ${
                              isDark ? 'brightness-0 invert' : ''
                            }`}
                          />
                          <span>Saving</span>
                          <RobuxCoinIcon
                            className={`w-[14px] h-[14px] ${
                              isDark ? 'brightness-0 invert' : ''
                            }`}
                          />
                          <span className="font-bold tabular-nums">
                            {plusSavings.toLocaleString()}
                          </span>
                          <span>with Plus</span>
                        </span>
                        {plusBreakdownOpen ? (
                          <ChevronUp
                            className={`w-4 h-4 shrink-0 ${
                              isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                            }`}
                          />
                        ) : (
                          <ChevronDown
                            className={`w-4 h-4 shrink-0 ${
                              isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                            }`}
                          />
                        )}
                      </button>

                      {plusBreakdownOpen && (
                        <div className="px-3.5 pb-3 pt-0.5 space-y-2 text-[13px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#4B5563]'}>
                              Subtotal
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <RobuxCoinIcon
                                className={`w-[14px] h-[14px] opacity-80 ${
                                  isDark ? 'brightness-0 invert' : ''
                                }`}
                              />
                              <span>{selectedItem.price.toLocaleString()}</span>
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#4B5563]'}>
                              Plus benefit (10% off)
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <span>-</span>
                              <RobuxCoinIcon
                                className={`w-[14px] h-[14px] opacity-80 ${
                                  isDark ? 'brightness-0 invert' : ''
                                }`}
                              />
                              <span>{plusSavings.toLocaleString()}</span>
                            </span>
                          </div>

                          <div
                            className={`border-t my-1 ${
                              isDark ? 'border-[#252B3B]' : 'border-[#E5E7EB]'
                            }`}
                          />

                          <div className="flex items-center justify-between gap-2 font-semibold">
                            <span>Total</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <RobuxCoinIcon
                                className={`w-[14px] h-[14px] ${
                                  isDark ? 'brightness-0 invert' : ''
                                }`}
                              />
                              <span>{discountedTotal.toLocaleString()}</span>
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleConfirmModalBuy}
                    className={`w-full h-[40px] rounded-[8px] bg-[#335FFF] hover:bg-[#254CE0] active:bg-[#1E40C0] text-white text-[14.5px] font-bold transition-colors cursor-pointer ${
                      isMali ? 'rblx-mali-btn-primary' : ''
                    }`}
                  >
                    Buy
                  </button>

                  {!hasRobloxPlus && selectedItem.price > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setBuyModalOpen(false);
                        onNavigateToBuyRobux?.();
                      }}
                      className={`w-full rounded-[10px] border px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#121620] hover:bg-[#191F2E] border-[#2A3142] text-[#F3F4F6]'
                          : 'bg-[#F7F8FA] hover:bg-[#EFEFF4] border-[#E5E7EB] text-[#202225]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <RobloxPlusHexIcon
                          className={`w-[17px] h-[17px] shrink-0 ${
                            isDark ? 'brightness-0 invert opacity-85' : 'opacity-80'
                          }`}
                        />
                        <span className="text-[13.5px] font-medium truncate">
                          Get 10% off with Roblox Plus
                        </span>
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-bold leading-snug shrink-0 ${
                          isDark
                            ? 'bg-white text-[#171B24]'
                            : 'bg-[#1F2124] text-white'
                        }`}
                      >
                        New
                      </span>
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
