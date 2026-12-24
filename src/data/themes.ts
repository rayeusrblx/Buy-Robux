export type PageBgTheme =
  | 'white'
  | 'light-blue'
  | 'light-red'
  | 'light-lavender'
  | 'light-mint'
  | 'light-yellow'
  | 'light-pink'
  | 'light-peach'
  | 'light-aqua';

export type SidebarProfileStyle = 'compact' | 'detailed';

export type ConfirmationTickColor = 'black' | 'green';

export type GiftButtonColor = 'green' | 'white' | 'blue';

export type BuyRobuxUiStyle = 'classic' | 'glass';

export type FeaturedBundleId = 'korblox-deathspeaker' | 'headless-horseman' | '8-bit-royal-crown';

export type DevicePreviewMode = 'pc' | 'ipad' | 'mobile';

export type UiDesignMode = 'normal' | 'mali';

export type SendProcessingStyle = 'button' | 'spinner';

export type GiftBundleOptionStyle = 'direct' | 'choose-option';

export type SendRobuxFlowStyle = 'standard' | 'pls-donate';

export type ProfilePresenceStatus = 'online' | 'in-game' | 'studio';

export type AgeCheckMode = 'kids' | 'select' | 'normal';

export type BonusBannerId =
  | 'adopt-me'
  | 'ink-game'
  | 'rivals-arena'
  | 'rivals-spotlight'
  | 'steal-a-brainrot';

export interface BonusBannerPreset {
  id: BonusBannerId;
  label: string;
  gameTitle: string;
  bonusText: string;
  imageUrl: string;
  aspectClass: string;
  imageClassName: string;
}

export const BONUS_BANNER_PRESETS: BonusBannerPreset[] = [
  {
    id: 'adopt-me',
    label: 'Adopt Me! (Default)',
    gameTitle: '[DAY 11 🎁] Adopt Me!',
    bonusText: '+1 Pet Pen Slot',
    imageUrl: '/assets/aistudio/Screenshot_2026-12-11_161732_06029ab5.png',
    aspectClass: 'aspect-[757/111]',
    imageClassName:
      'w-full h-full object-cover object-center scale-[1.035] group-hover:scale-[1.045]',
  },
  {
    id: 'ink-game',
    label: 'Ink Game',
    gameTitle: '[⚔️] Ink Game',
    bonusText: 'Custom Player Tag',
    imageUrl: '/assets/aistudio/IMG_20261214_192918_3bbf362f.jpg',
    aspectClass: 'aspect-[3.65/1]',
    imageClassName:
      'w-full h-full object-cover object-center scale-[1.06] group-hover:scale-[1.07]',
  },
  {
    id: 'rivals-arena',
    label: 'RIVALS · Arena',
    gameTitle: '[🎃] RIVALS',
    bonusText: 'RPG Bundle!',
    imageUrl: '/assets/aistudio/IMG_20261214_193243_0fd62010.jpg',
    aspectClass: 'aspect-[3.65/1]',
    imageClassName:
      'w-full h-full object-cover object-center scale-[1.06] group-hover:scale-[1.07]',
  },
  {
    id: 'rivals-spotlight',
    label: 'RIVALS · Spotlight',
    gameTitle: '[🎃] RIVALS',
    bonusText: 'RPG Bundle!',
    imageUrl: '/assets/aistudio/IMG_20261214_193308_b3ed524f.jpg',
    aspectClass: 'aspect-[3.65/1]',
    imageClassName:
      'w-full h-full object-cover object-center scale-[1.06] group-hover:scale-[1.07]',
  },
  {
    id: 'steal-a-brainrot',
    label: 'Steal a Brainrot',
    gameTitle: '[💀] Steal a B...',
    bonusText: '2x Money',
    imageUrl: '/assets/aistudio/IMG_20261214_193342_9c24b0df.jpg',
    aspectClass: 'aspect-[3.65/1]',
    imageClassName:
      'w-full h-full object-cover object-center scale-[1.06] group-hover:scale-[1.07]',
  },
];

export interface PageBgPreset {
  id: PageBgTheme;
  label: string;
  description: string;
  swatchColor: string;
  pageBg: string;
  topbarBg: string;
  cardBg: string;
  softCardBg: string;
  borderColor: string;
}

export const PAGE_BG_PRESETS: PageBgPreset[] = [
  {
    id: 'white',
    label: 'Default White',
    description: 'Clean classic white canvas',
    swatchColor: '#FFFFFF',
    pageBg: '#FFFFFF',
    topbarBg: '#F7F7F8',
    cardBg: '#FFFFFF',
    softCardBg: '#F7F7F8',
    borderColor: '#E6E7EB',
  },
  {
    id: 'light-blue',
    label: 'Light Blue',
    description: 'Soft sky blue background',
    swatchColor: '#DCEAFE',
    pageBg: '#EFF6FF',
    topbarBg: '#E3EEFE',
    cardBg: '#F7FAFF',
    softCardBg: '#E6F0FE',
    borderColor: '#D3E3FD',
  },
  {
    id: 'light-red',
    label: 'Light Light Red',
    description: 'Whisper-light soft red tint',
    swatchColor: '#FFE2E2',
    pageBg: '#FFF5F5',
    topbarBg: '#FCEBEB',
    cardBg: '#FFF9F9',
    softCardBg: '#FDECEC',
    borderColor: '#F8D8D8',
  },
  {
    id: 'light-lavender',
    label: 'Light Lavender',
    description: 'Gentle pastel lavender tint',
    swatchColor: '#E9E2FF',
    pageBg: '#F5F3FF',
    topbarBg: '#ECE8FE',
    cardBg: '#FAF8FF',
    softCardBg: '#ECE8FE',
    borderColor: '#DDD6FE',
  },
  {
    id: 'light-mint',
    label: 'Light Mint',
    description: 'Fresh pale mint green',
    swatchColor: '#D9F9E6',
    pageBg: '#F0FDF4',
    topbarBg: '#E3F9EB',
    cardBg: '#F7FEF9',
    softCardBg: '#E3F9EB',
    borderColor: '#C9EED6',
  },
  {
    id: 'light-yellow',
    label: 'Light Cream',
    description: 'Warm soft butter cream',
    swatchColor: '#FEF3C7',
    pageBg: '#FEFCE8',
    topbarBg: '#FAF5D5',
    cardBg: '#FFFDF2',
    softCardBg: '#FAF5D5',
    borderColor: '#EDE4B2',
  },
  {
    id: 'light-pink',
    label: 'Light Pink',
    description: 'Soft blush rose pink',
    swatchColor: '#FCE0F0',
    pageBg: '#FDF2F8',
    topbarBg: '#FCE7F3',
    cardBg: '#FFF8FC',
    softCardBg: '#FCE7F3',
    borderColor: '#F6CEE3',
  },
  {
    id: 'light-peach',
    label: 'Light Peach',
    description: 'Airy soft apricot peach',
    swatchColor: '#FFEDD5',
    pageBg: '#FFF7ED',
    topbarBg: '#FDECD8',
    cardBg: '#FFFBF5',
    softCardBg: '#FDECD8',
    borderColor: '#F6D7B6',
  },
  {
    id: 'light-aqua',
    label: 'Light Aqua',
    description: 'Cool ice cyan tint',
    swatchColor: '#CFFAFE',
    pageBg: '#ECFEFF',
    topbarBg: '#DFF8FA',
    cardBg: '#F5FEFF',
    softCardBg: '#DFF8FA',
    borderColor: '#C2ECEF',
  },
];
