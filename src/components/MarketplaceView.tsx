import React, { useEffect, useState } from 'react';
import { Check, Gift, Info, ShoppingCart, Star } from 'lucide-react';
import { RobuxCoinIcon, VerifiedBadgeIcon } from './RobloxIcons';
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
  colorTheme: 'light' | 'dark';
  giftButtonColor?: GiftButtonColor;
  featuredBundle?: FeaturedBundleId;
  uiDesignMode?: UiDesignMode;
  onBuyItem: (item: MarketplaceItem) => boolean;
  onOpenGiftModal: (item: MarketplaceItem) => void;
}

export function MarketplaceView({
  robuxBalance,
  colorTheme,
  giftButtonColor = 'green',
  featuredBundle = 'korblox-deathspeaker',
  uiDesignMode = 'normal',
  onBuyItem,
  onOpenGiftModal,
}: MarketplaceViewProps) {
  const featuredItem =
    featuredBundle === 'headless-horseman' ? HEADLESS_HORSEMAN : KORBLOX_DEATHSPEAKER;

  const [selectedItem, setSelectedItem] = useState<MarketplaceItem>(featuredItem);
  const [cartIds, setCartIds] = useState<string[]>([]);
  const [ownedIds, setOwnedIds] = useState<string[]>([]);
  const [favorited, setFavorited] = useState(false);
  const [tryOnActive, setTryOnActive] = useState(false);
  const [is3D, setIs3D] = useState(false);
  const [buyFeedback, setBuyFeedback] = useState<string | null>(null);

  useEffect(() => {
    setSelectedItem(
      featuredBundle === 'headless-horseman' ? HEADLESS_HORSEMAN : KORBLOX_DEATHSPEAKER
    );
    setBuyFeedback(null);
    setTryOnActive(false);
  }, [featuredBundle]);

  const isDark = colorTheme === 'dark';
  const isMali = uiDesignMode === 'mali';
  const isOwned = ownedIds.includes(selectedItem.id);
  const inCart = cartIds.includes(selectedItem.id);

  const handleSelectItem = (item: MarketplaceItem) => {
    setSelectedItem(item);
    setBuyFeedback(null);
    setTryOnActive(false);
  };

  const handleBuy = () => {
    if (isOwned) return;
    if (robuxBalance < selectedItem.price) {
      setBuyFeedback(`Need ${(selectedItem.price - robuxBalance).toLocaleString()} more R$`);
      return;
    }
    const ok = onBuyItem(selectedItem);
    if (ok) {
      setOwnedIds((prev) => [...prev, selectedItem.id]);
      setBuyFeedback('Item purchased!');
    }
  };

  const handleToggleCart = () => {
    setCartIds((prev) =>
      prev.includes(selectedItem.id)
        ? prev.filter((id) => id !== selectedItem.id)
        : [...prev, selectedItem.id]
    );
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
              selectedItem.id === HEADLESS_HORSEMAN.id ? 'px-6 pt-5 pb-16' : 'p-6'
            } ${isDark ? 'bg-[#191E2A]' : 'bg-[#EDEEF1]'}`}
          >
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

            {tryOnActive && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[6px] bg-[#2558FF] text-white text-[11.5px] font-bold shadow-xs">
                Trying On
              </span>
            )}

            {/* Try On & 3D Pills bottom-right */}
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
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
                3D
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
                className={`w-[18px] h-[18px] ${isDark ? 'invert brightness-200' : ''}`}
              />
              <span className="font-['Montserrat',sans-serif] text-[18px] font-bold tabular-nums">
                {selectedItem.price === 0 ? 'Free' : selectedItem.price.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Buy, Add to cart, Gift Buttons */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleBuy}
              className={`w-full h-[42px] rounded-[8px] text-[15px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                isMali ? 'rblx-mali-btn-primary' : ''
              } ${
                isOwned
                  ? 'bg-[#10B981] text-white cursor-default'
                  : 'bg-[#335FFF] hover:bg-[#254CE0] active:bg-[#1E40C0] text-white'
              }`}
            >
              {isOwned ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  <span>Owned</span>
                </>
              ) : (
                'Buy'
              )}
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

            {buyFeedback && (
              <div
                className={`text-[12.5px] font-semibold ${
                  isOwned ? 'text-[#10B981]' : 'text-[#ef4444]'
                }`}
              >
                {buyFeedback}
              </div>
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
                      className={`w-[13px] h-[13px] ${isDark ? 'invert brightness-200' : ''}`}
                    />
                    <span className="tabular-nums">{item.price.toLocaleString()}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
