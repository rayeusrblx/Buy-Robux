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

export type GiftButtonColor = 'green' | 'white';

export type BuyRobuxUiStyle = 'classic' | 'glass';

export type FeaturedBundleId = 'korblox-deathspeaker' | 'headless-horseman';

export type DevicePreviewMode = 'pc' | 'ipad' | 'mobile';

export type UiDesignMode = 'normal' | 'mali';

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
