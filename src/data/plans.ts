export interface PlanFeature {
  icon: 'tag' | 'gamepad' | 'robux' | 'brush' | 'plus' | 'piggy';
  text: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  price: string;
  numericPrice: number;
  originalPrice?: string;
  buttonLabel: string;
  buttonVariant: 'primary' | 'secondary';
  monthlyRobux: number;
  features: PlanFeature[];
}

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'roblox-plus',
    name: 'Roblox Plus',
    price: '£4.99',
    numericPrice: 4.99,
    buttonLabel: '£4.99/month',
    buttonVariant: 'primary',
    monthlyRobux: 0,
    features: [
      { icon: 'tag', text: 'Up to 20% off on items and avatars' },
      { icon: 'gamepad', text: 'Free private servers' },
      { icon: 'robux', text: 'Send Robux for free' },
      { icon: 'brush', text: 'Customize profile and app theme' },
    ],
  },
  {
    id: 'plus-500',
    name: 'Plus 500',
    price: '£8.99',
    numericPrice: 8.99,
    originalPrice: '£9.98',
    buttonLabel: '£8.99/month',
    buttonVariant: 'secondary',
    monthlyRobux: 500,
    features: [
      { icon: 'plus', text: 'Everything in Plus' },
      { icon: 'robux', text: '+500 Robux every month' },
      { icon: 'piggy', text: '£9.98 total value' },
    ],
  },
  {
    id: 'plus-1000',
    name: 'Plus 1000',
    price: '£12.99',
    numericPrice: 12.99,
    originalPrice: '£14.98',
    buttonLabel: '£12.99/month',
    buttonVariant: 'secondary',
    monthlyRobux: 1000,
    features: [
      { icon: 'plus', text: 'Everything in Plus' },
      { icon: 'robux', text: '+1,000 Robux every month' },
      { icon: 'piggy', text: '£14.98 total value' },
    ],
  },
  {
    id: 'plus-2200',
    name: 'Plus 2200',
    price: '£21.99',
    numericPrice: 21.99,
    originalPrice: '£26.98',
    buttonLabel: '£21.99/month',
    buttonVariant: 'secondary',
    monthlyRobux: 2200,
    features: [
      { icon: 'plus', text: 'Everything in Plus' },
      { icon: 'robux', text: '+2,200 Robux every month' },
      { icon: 'piggy', text: '£26.98 total value' },
    ],
  },
];

export interface FriendRequest {
  id: string;
  username: string;
  displayName: string;
  mutualFriends: number;
  avatarColor: string;
}

export const INITIAL_FRIEND_REQUESTS: FriendRequest[] = [
  {
    id: 'fr-1',
    username: 'KiraVex',
    displayName: 'Kira',
    mutualFriends: 6,
    avatarColor: '#D6E4FF',
  },
  {
    id: 'fr-2',
    username: 'MochiBuilder',
    displayName: 'Mochi',
    mutualFriends: 3,
    avatarColor: '#FCE7F3',
  },
  {
    id: 'fr-3',
    username: 'n0va_dev',
    displayName: 'Nova',
    mutualFriends: 12,
    avatarColor: '#DCFCE7',
  },
  {
    id: 'fr-4',
    username: 'soren_blox',
    displayName: 'Soren',
    mutualFriends: 2,
    avatarColor: '#FEF3C7',
  },
];

export interface ChatThread {
  id: string;
  username: string;
  status: 'online' | 'in-game' | 'offline';
  activity?: string;
  messages: { id: string; sender: 'them' | 'me'; text: string; time: string }[];
}

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'chat-1',
    username: 'KiraVex',
    status: 'in-game',
    activity: 'Playing Adopt Me!',
    messages: [
      { id: 'm1', sender: 'them', text: 'Did you see the new +1 Pet Pen Slot bonus?', time: '12:28' },
      { id: 'm2', sender: 'me', text: 'Checking out Roblox Plus right now!', time: '12:30' },
    ],
  },
  {
    id: 'chat-2',
    username: 'n0va_dev',
    status: 'online',
    messages: [
      { id: 'm3', sender: 'them', text: 'Hop on private server whenever you are ready', time: '11:45' },
    ],
  },
];

export const SEARCH_DIRECTORY = [
  { id: 's1', title: 'Roblox Plus', category: 'Membership', action: 'plus' as const },
  { id: 's2', title: 'Plus 500 (+500 Robux)', category: 'Membership', action: 'plus-500' as const },
  { id: 's3', title: 'Plus 1000 (+1,000 Robux)', category: 'Membership', action: 'plus-1000' as const },
  { id: 's4', title: '[DAY 11 🎁] Adopt Me! — +1 Pet Pen Slot', category: 'Bonus Item', action: 'adopt-me' as const },
  { id: 's5', title: 'Send Robux to Friends', category: 'Feature', action: 'send-robux' as const },
];

export interface RobuxPackage {
  id: string;
  amount: number;
  originalAmount: number;
  bonusText: string;
  price: string;
}

export const FEATURED_ROBUX_PACKAGES: RobuxPackage[] = [
  { id: 'pkg-24000', amount: 24000, originalAmount: 22500, bonusText: '+ 1,500 more', price: '£199.99' },
  { id: 'pkg-11000', amount: 11000, originalAmount: 10000, bonusText: '+ 1,000 more', price: '£99.99' },
  { id: 'pkg-5250', amount: 5250, originalAmount: 4500, bonusText: '+ 750 more', price: '£49.99' },
  { id: 'pkg-3625', amount: 3625, originalAmount: 3150, bonusText: '+ 475 more', price: '£34.99' },
  { id: 'pkg-2000', amount: 2000, originalAmount: 1700, bonusText: '+ 300 more', price: '£19.99' },
];

export const STANDARD_ROBUX_PACKAGES: RobuxPackage[] = [
  { id: 'pkg-1500', amount: 1500, originalAmount: 1200, bonusText: '+ 300 more', price: '£14.99' },
  { id: 'pkg-1000', amount: 1000, originalAmount: 800, bonusText: '+ 200 more', price: '£9.99' },
  { id: 'pkg-500', amount: 500, originalAmount: 400, bonusText: '+ 100 more', price: '£4.99' },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const ROBUX_FAQS: FaqItem[] = [
  {
    id: 'faq-what-are-robux',
    question: 'What are Robux?',
    answer:
      'Robux is the virtual currency used across Roblox to purchase avatar accessories, passes, private servers, and exclusive in-experience items.',
  },
  {
    id: 'faq-where-are-robux',
    question: 'Where are my Robux?',
    answer:
      'Purchased Robux are added directly to your account balance right after checkout and appear in the top navigation bar and Robux pill.',
  },
  {
    id: 'faq-do-robux-expire',
    question: 'Do Robux expire?',
    answer:
      'No, Robux added to your account do not expire. Your remaining balance stays in your account until you decide to spend it on items, passes, or experiences.',
  },
  {
    id: 'faq-redeem-gift-card',
    question: 'How to redeem your gift card?',
    answer:
      'Open Redeem Roblox Codes from the balance menu or go to the Redeem page, enter the PIN code from the back of your gift card, and click Redeem to add credit or Robux.',
  },
];
