import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { RobloxFooter } from './RobuxPackagesAndFaq';

export interface GiftCardCodeItem {
  id: string;
  code: string;
  amount: number;
  createdAt: number;
}

interface RedeemCodesViewProps {
  colorTheme: 'light' | 'dark';
  customCodes?: GiftCardCodeItem[];
  onCreditRobux: (amount: number, code: string) => void;
  onFooterLinkClick: (label: string) => void;
}

const FIXED_REDEEM_CODES: Record<string, number> = {
  ROBLOX2026: 2500,
  FREE400: 400,
  FREE800: 800,
  VIP100K: 100000,
};

const ADDITIONAL_INFO_LINKS = [
  'How to Redeem Gift Cards (Video)',
  'More Help on Gift Cards',
  'How to Redeem Virtual Item Codes',
  'How to Redeem Promo Codes',
  'Learn About Roblox Safety, Moderation, and Parental Controls',
];

function resolveRedeemCodeAmount(
  rawCode: string,
  customCodes?: GiftCardCodeItem[]
): number | null {
  const normalized = rawCode.replace(/[\s-]+/g, '').toUpperCase();
  if (!normalized) return null;

  if (customCodes && customCodes.length > 0) {
    const matched = customCodes.find(
      (item) => item.code.replace(/[\s-]+/g, '').toUpperCase() === normalized
    );
    if (matched) {
      return matched.amount;
    }
  }

  if (Object.prototype.hasOwnProperty.call(FIXED_REDEEM_CODES, normalized)) {
    return FIXED_REDEEM_CODES[normalized];
  }

  const robuxMatch = /^ROBUX(\d{1,9})$/.exec(normalized);
  if (robuxMatch) {
    const amount = parseInt(robuxMatch[1], 10);
    if (Number.isFinite(amount) && amount >= 1 && amount <= 100_000_000) {
      return amount;
    }
  }

  return null;
}

function RobloxCameraScanIcon({ className = 'w-[22px] h-[22px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4.5 8.5H7.2L8.6 6.2H15.4L16.8 8.5H19.5A2 2 0 0 1 21.5 10.5V17.5A2 2 0 0 1 19.5 19.5H4.5A2 2 0 0 1 2.5 17.5V10.5A2 2 0 0 1 4.5 8.5Z" />
      <path
        d="M9.6 11.4H14.4V16.2H9.6V11.4ZM11.3 13.1V14.5H12.7V13.1H11.3Z"
        transform="rotate(14 12 13.8)"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

type RedeemFeedbackState = null | 'invalid' | 'success';

export function RedeemCodesView({
  colorTheme,
  customCodes,
  onCreditRobux,
  onFooterLinkClick,
}: RedeemCodesViewProps) {
  const [code, setCode] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [feedback, setFeedback] = useState<RedeemFeedbackState>(null);

  const isDark = colorTheme === 'dark';
  const hasCodeText = code.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasCodeText) return;

    const amount = resolveRedeemCodeAmount(code, customCodes);
    if (amount === null) {
      setFeedback('invalid');
      return;
    }

    onCreditRobux(amount, code.trim().toUpperCase());
    setFeedback('success');
  };

  const inputBorderClass =
    feedback === 'invalid'
      ? isDark
        ? 'border-[#E05246] ring-0'
        : 'border-[#C0392B] ring-0'
      : feedback === 'success'
        ? 'border-[#00B06F] ring-0'
        : inputFocused
          ? 'border-[#335FFF] ring-1 ring-[#335FFF]'
          : isDark
            ? 'border-[#3B4254]'
            : 'border-[#8C919B]';

  return (
    <div className="min-h-full flex flex-col">
      <div className="flex-1 w-full max-w-[780px] mx-auto px-5 sm:px-8 pt-7 pb-10">
        <h1
          className={`text-[26px] sm:text-[28px] font-extrabold tracking-[-0.02em] leading-tight ${
            isDark ? 'text-white' : 'text-[#202225]'
          }`}
        >
          Redeem Roblox Codes
        </h1>

        <p
          className={`mt-4 text-[14.5px] sm:text-[15px] font-bold ${
            isDark ? 'text-[#E5E7EB]' : 'text-[#202225]'
          }`}
        >
          Enter your gift card, virtual item, or promo code below.
        </p>

        <form onSubmit={handleSubmit} className="mt-5">
          <label
            htmlFor="redeem-roblox-code-input"
            className={`block text-[14px] font-bold mb-2 ${
              isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
            }`}
          >
            Code
          </label>

          <div
            className={`relative flex items-center w-full h-[48px] rounded-[8px] border transition-colors ${
              isDark ? 'bg-[#141821]' : 'bg-white'
            } ${inputBorderClass}`}
          >
            <input
              id="redeem-roblox-code-input"
              type="text"
              value={code}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onChange={(e) => {
                setCode(e.target.value);
                if (feedback !== null) {
                  setFeedback(null);
                }
              }}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              aria-invalid={feedback === 'invalid'}
              className={`w-full h-full bg-transparent pl-3.5 pr-12 text-[15px] focus:outline-none ${
                isDark ? 'text-white placeholder-[#6B7280]' : 'text-[#202225] placeholder-[#8C919B]'
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute right-3.5 flex items-center justify-center pointer-events-none ${
                isDark ? 'text-[#D1D5DB]' : 'text-[#202225]'
              }`}
            >
              <RobloxCameraScanIcon className="w-[22px] h-[22px]" />
            </span>
          </div>

          {/* Feedback Banner (Invalid Code / Successfully Redeemed.) */}
          {feedback === 'invalid' && (
            <div
              role="alert"
              className={`mt-3.5 w-full min-h-[52px] px-4 py-3 rounded-[8px] border flex items-center gap-3 ${
                isDark
                  ? 'bg-[#3A1C1E] border-[#E05246] text-[#F9D7D5]'
                  : 'bg-[#FDECEC] border-[#C0392B] text-[#202225]'
              }`}
            >
              <span className="w-[22px] h-[22px] rounded-full bg-[#D92D20] text-white flex items-center justify-center shrink-0">
                <X className="w-[13px] h-[13px]" strokeWidth={3} />
              </span>
              <span className="text-[14.5px] font-medium">Invalid Code</span>
            </div>
          )}

          {feedback === 'success' && (
            <div
              role="status"
              className={`mt-3.5 w-full min-h-[52px] px-4 py-3 rounded-[8px] border flex items-center gap-3 ${
                isDark
                  ? 'bg-[#143322] border-[#00B06F] text-[#D7F7E5]'
                  : 'bg-[#E9F9EF] border-[#00B06F] text-[#202225]'
              }`}
            >
              <span className="w-[22px] h-[22px] rounded-full bg-[#00B06F] text-white flex items-center justify-center shrink-0">
                <Check className="w-[13px] h-[13px]" strokeWidth={3.2} />
              </span>
              <span className="text-[14.5px] font-medium">Successfully Redeemed.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!hasCodeText}
            className={`mt-4 w-full h-[46px] rounded-[8px] text-[15px] font-bold transition-colors ${
              hasCodeText
                ? 'bg-[#335FFF] hover:bg-[#254CE0] active:bg-[#1D3EC2] text-white cursor-pointer'
                : isDark
                  ? 'bg-[#222836] text-[#6B7280] cursor-not-allowed'
                  : 'bg-[#EFF0F2] text-[#8C919B] cursor-not-allowed'
            }`}
          >
            Redeem
          </button>

          <label className="mt-7 flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-[2px] w-[16px] h-[16px] rounded-[4px] border border-[#8C919B] accent-[#335FFF] shrink-0 cursor-pointer"
            />
            <span
              className={`text-[12.5px] leading-[1.45] ${
                isDark ? 'text-[#C4C9D4]' : 'text-[#202225]'
              }`}
            >
              By checking the box, you acknowledge that you are at least 18 years of age, or that
              you are the parent or legal guardian of the account owner, and agree to our{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onFooterLinkClick('Terms');
                }}
                className="font-bold hover:underline cursor-pointer"
              >
                Terms of Use
              </button>{' '}
              including the arbitration clause and{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onFooterLinkClick('Buy Gift Cards');
                }}
                className="font-bold hover:underline cursor-pointer"
              >
                Gift Card Terms &amp; Conditions
              </button>{' '}
              and acknowledge our{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onFooterLinkClick('Privacy');
                }}
                className="font-bold hover:underline cursor-pointer"
              >
                Privacy Policy
              </button>
              . You also acknowledge and agree that the value stated on the face of your gift card
              will redeem for the equivalent value of Roblox credit in your local currency.
            </span>
          </label>
        </form>

        <section className="mt-8">
          <h2
            className={`text-[16px] font-extrabold tracking-[-0.01em] ${
              isDark ? 'text-white' : 'text-[#202225]'
            }`}
          >
            Additional Information
          </h2>
          <ul className="mt-3.5 space-y-3">
            {ADDITIONAL_INFO_LINKS.map((label) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => onFooterLinkClick('Help')}
                  className={`text-[14px] font-semibold hover:underline text-left cursor-pointer ${
                    isDark ? 'text-[#E5E7EB]' : 'text-[#202225]'
                  }`}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Roblox Collage Banner Card */}
        <div className="mt-8 w-full max-w-[690px] rounded-[14px] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.14)] bg-black">
          <img
            src="/assets/ui/redeem-roblox-banner.png"
            alt="Roblox Gift Cards"
            className="w-full h-auto block object-cover scale-[1.01] select-none"
            draggable={false}
          />
        </div>
      </div>

      <RobloxFooter colorTheme={colorTheme} onFooterLinkClick={onFooterLinkClick} />
    </div>
  );
}
