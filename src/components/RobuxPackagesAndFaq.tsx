import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  FEATURED_ROBUX_PACKAGES,
  ROBUX_FAQS,
  RobuxPackage,
  STANDARD_ROBUX_PACKAGES,
} from '../data/plans';
import { UiDesignMode } from '../data/themes';

function RobuxRowIcon({
  muted = false,
  isDark = false,
}: {
  muted?: boolean;
  isDark?: boolean;
}) {
  return (
    <img
      src="/assets/ui/pill-robux.png"
      alt=""
      className={`shrink-0 select-none object-contain ${
        muted ? 'w-[17px] h-[17px] opacity-55' : 'w-[21px] h-[21px]'
      } ${isDark ? 'brightness-0 invert' : ''}`}
      draggable={false}
    />
  );
}

function PackageListBox({
  packages,
  onSelectPackage,
  isDark,
  attachedTop = false,
  forceMobile = false,
  isMali = false,
}: {
  packages: RobuxPackage[];
  onSelectPackage: (pkg: RobuxPackage) => void;
  isDark: boolean;
  attachedTop?: boolean;
  forceMobile?: boolean;
  isMali?: boolean;
}) {
  return (
    <div
      className={`border ${forceMobile ? 'px-4 py-[14px]' : 'px-4 sm:px-6 py-[18px]'} transition-all ${
        isMali
          ? attachedTop
            ? 'rounded-b-[22px] rounded-t-none border-t-0 shadow-[0_12px_30px_-10px_rgba(15,23,42,0.14)]'
            : isDark
              ? 'rblx-mali-card-dark'
              : 'rblx-mali-card'
          : attachedTop
            ? 'rounded-b-[12px] rounded-t-none border-t-0'
            : 'rounded-[12px]'
      } ${
        isMali
          ? isDark
            ? 'bg-[#171C26] border-[#2B3548]'
            : 'bg-white border-[#dce6e0]'
          : isDark
            ? 'bg-[#171B24] border-[#262B38]'
            : 'bg-[var(--rblx-card-bg)] border-[var(--rblx-card-border)]'
      }`}
    >
      <div className="space-y-[18px]">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className={`flex ${forceMobile ? 'flex-wrap' : 'flex-wrap sm:flex-nowrap'} items-center justify-between gap-3 min-h-[41px] ${
              isMali
                ? isDark
                  ? 'rounded-[14px] px-2 py-1 -mx-2 hover:bg-[#1E2534]/70 transition-colors'
                  : 'rounded-[14px] px-2 py-1 -mx-2 hover:bg-[#f4f9f7] transition-colors'
                : ''
            }`}
          >
            {/* Left cluster: Main Robux amount + Strikethrough original + "+ X more" pill */}
            <div className={`flex items-center ${forceMobile ? 'flex-wrap' : 'flex-wrap sm:flex-nowrap'} gap-3 min-w-0`}>
              {/* Primary Robux amount */}
              <div className="inline-flex items-center gap-1.5 min-w-[106px]">
                <RobuxRowIcon isDark={isDark} />
                <span
                  className={`font-['Montserrat',sans-serif] text-[22px] font-bold tracking-[-0.02em] leading-none ${
                    isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
                  }`}
                >
                  {pkg.amount.toLocaleString()}
                </span>
              </div>

              {/* Strikethrough original amount */}
              <div
                className={`inline-flex items-center gap-1 min-w-[82px] ${
                  isDark ? 'text-[#9CA3AF]' : 'text-[#6b6e75]'
                }`}
              >
                <RobuxRowIcon muted isDark={isDark} />
                <span className="font-['Montserrat',sans-serif] text-[16px] font-medium line-through leading-none">
                  {pkg.originalAmount.toLocaleString()}
                </span>
              </div>

              {/* "+ X more" pill */}
              <span
                className={`inline-flex items-center text-[11.5px] font-semibold px-3 py-1 rounded-full whitespace-nowrap ${
                  isMali
                    ? isDark
                      ? 'bg-[#10B981]/18 text-[#34D399]'
                      : 'bg-[#e6f7f0] text-[#047857]'
                    : isDark
                      ? 'bg-[#222836] text-[#D1D5DB]'
                      : 'bg-[var(--rblx-pill-bg)] text-[#232527]'
                }`}
              >
                {pkg.bonusText}
              </span>
            </div>

            {/* Right CTA Button */}
            <button
              type="button"
              onClick={() => onSelectPackage(pkg)}
              className={`${forceMobile ? 'w-full' : 'w-full sm:w-[200px]'} h-[41px] text-[13.5px] font-bold transition-all cursor-pointer shrink-0 tabular-nums ${
                isMali
                  ? 'rblx-mali-btn-primary'
                  : isDark
                    ? 'rounded-[8px] bg-[#262C3A] hover:bg-[#323A4D] text-[#F3F4F6]'
                    : 'rounded-[8px] bg-[#e3e4e9] hover:bg-[#d6d8df] active:bg-[#cacdd6] text-[#202225]'
              }`}
            >
              {pkg.price}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RobuxPackagesAndFaq({
  onSelectPackage,
  colorTheme = 'light',
  forceMobile = false,
  uiDesignMode = 'normal',
  afterPackagesContent,
}: {
  onSelectPackage: (pkg: RobuxPackage) => void;
  colorTheme?: 'light' | 'dark';
  forceMobile?: boolean;
  uiDesignMode?: UiDesignMode;
  afterPackagesContent?: React.ReactNode;
}) {
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({});
  const isDark = colorTheme === 'dark';
  const isMali = uiDesignMode === 'mali';

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      {/* Large Robux Tiers Card directly touching Adopt Me! banner */}
      <section aria-label="Featured Robux packages" className="mt-0">
        <PackageListBox
          packages={FEATURED_ROBUX_PACKAGES}
          onSelectPackage={onSelectPackage}
          isDark={isDark}
          attachedTop
          forceMobile={forceMobile}
          isMali={isMali}
        />
      </section>

      {/* Robux packages section */}
      <section aria-labelledby="robux-packages-heading" className="mt-7">
        <h2
          id="robux-packages-heading"
          className={`text-[23px] font-bold tracking-[-0.02em] leading-tight mb-3.5 ${
            isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
          }`}
        >
          Robux packages
        </h2>
        <PackageListBox
          packages={STANDARD_ROBUX_PACKAGES}
          onSelectPackage={onSelectPackage}
          isDark={isDark}
          forceMobile={forceMobile}
          isMali={isMali}
        />
      </section>

      {afterPackagesContent}

      {/* FAQ section */}
      <section aria-labelledby="faq-heading" className="mt-8 pb-8">
        <h2
          id="faq-heading"
          className={`text-[23px] font-bold tracking-[-0.02em] leading-tight mb-3.5 ${
            isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
          }`}
        >
          FAQ
        </h2>

        <div className="space-y-3">
          {ROBUX_FAQS.map((item) => {
            const isOpen = !!openFaqIds[item.id];
            return (
              <div
                key={item.id}
                className={`border overflow-hidden transition-all ${
                  isMali
                    ? isDark
                      ? 'rblx-mali-card-dark bg-[#171C26] border-[#2B3548]'
                      : 'rblx-mali-card bg-white border-[#dce6e0]'
                    : isDark
                      ? 'rounded-[12px] bg-[#171B24] border-[#262B38]'
                      : 'rounded-[12px] bg-[var(--rblx-card-bg)] border-[var(--rblx-card-border)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(item.id)}
                  aria-expanded={isOpen}
                  className={`w-full px-5 py-[18px] flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                    isDark ? 'hover:bg-[#1E2330]' : 'hover:bg-[var(--rblx-hover-bg)]'
                  }`}
                >
                  <span
                    className={`text-[14px] font-semibold ${
                      isDark ? 'text-[#F3F4F6]' : 'text-[#232527]'
                    }`}
                  >
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${
                      isDark ? 'text-[#D1D5DB]' : 'text-[#232527]'
                    } ${isOpen ? 'rotate-180' : ''}`}
                    strokeWidth={1.85}
                  />
                </button>
                {isOpen && (
                  <div
                    className={`px-5 pb-4 pt-0.5 text-[13px] leading-relaxed border-t ${
                      isDark
                        ? 'text-[#9CA3AF] border-[#242936]'
                        : 'text-[#606266] border-[#f2f3f5]'
                    }`}
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

const FOOTER_LINKS = [
  'About Us',
  'Jobs',
  'Newsroom',
  'Parents',
  'Buy Gift Cards',
  'Help',
  'Terms',
  'Accessibility',
  'Privacy',
  'Your Privacy Choices',
  'Sitemap',
  'Cookie Options',
] as const;

const FOOTER_LANGUAGES = [
  'English (United States)',
  'English (United Kingdom)',
  'Español',
  'Français',
  'Deutsch',
  'Português (Brasil)',
] as const;

export function RobloxFooter({
  colorTheme = 'light',
  onFooterLinkClick,
}: {
  colorTheme?: 'light' | 'dark';
  onFooterLinkClick?: (label: string) => void;
}) {
  const isDark = colorTheme === 'dark';
  const [selectedLang, setSelectedLang] = useState<string>('English (United States)');
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  return (
    <footer className="max-w-[940px] mx-auto px-4 sm:px-6 pt-4 pb-16">
      <nav
        aria-label="Footer links"
        className="flex flex-wrap items-center gap-x-[26px] gap-y-2.5 text-[14.5px] font-medium"
      >
        {FOOTER_LINKS.map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => onFooterLinkClick?.(label)}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              isDark
                ? 'text-[#D1D5DB] hover:text-white'
                : 'text-[#393B3D] hover:text-[#111213]'
            }`}
          >
            <span>{label}</span>
            {label === 'Your Privacy Choices' && (
              <svg
                width="26"
                height="13"
                viewBox="0 0 30 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect x="0.5" y="0.5" width="29" height="13" rx="6.5" fill="#FFFFFF" stroke="#0066FF" />
                <path d="M16 0.5H23C26.5899 0.5 29.5 3.41015 29.5 7C29.5 10.5899 26.5899 13.5 23 13.5H13.2L16 0.5Z" fill="#0066FF" />
                <path d="M5.4 7.2L7.7 9.5L12.1 4.6" stroke="#0066FF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M19.5 4.6L23.9 9.4M23.9 4.6L19.5 9.4" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            )}
          </button>
        ))}
      </nav>

      <div
        className={`mt-6 pt-6 border-t flex flex-col sm:flex-row sm:items-center gap-4 ${
          isDark ? 'border-[#262B38]' : 'border-[#d4d7dd]'
        }`}
      >
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setLangMenuOpen((v) => !v)}
            className={`min-w-[216px] h-[42px] px-4 rounded-[8px] border flex items-center justify-between gap-4 text-[14px] font-medium transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#171B24] border-[#323A4D] text-[#E5E7EB] hover:bg-[#1E2432]'
                : 'bg-[var(--rblx-card-bg)] border-[#b9bec7] text-[#393B3D] hover:bg-[var(--rblx-hover-bg)]'
            }`}
          >
            <span>{selectedLang}</span>
            <ChevronDown className="w-4 h-4 shrink-0 opacity-80" strokeWidth={1.9} />
          </button>

          {langMenuOpen && (
            <div
              className={`absolute left-0 bottom-[calc(100%+6px)] w-full rounded-[8px] border shadow-lg py-1 z-30 ${
                isDark
                  ? 'bg-[#171B24] border-[#323A4D] text-[#E5E7EB]'
                  : 'bg-white border-[#d4d7dd] text-[#232527]'
              }`}
            >
              {FOOTER_LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setSelectedLang(lang);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                    lang === selectedLang
                      ? isDark
                        ? 'bg-[#222836] font-semibold text-white'
                        : 'bg-[#f2f4f5] font-semibold text-[#111213]'
                      : isDark
                        ? 'hover:bg-[#1E2432]'
                        : 'hover:bg-[#f6f7f8]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          )}
        </div>

        <p
          className={`text-[11px] leading-[1.45] ${
            isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
          }`}
        >
          ©2026 Roblox Corporation. Roblox, the Roblox logo and Powering Imagination are among our
          registered and unregistered trademarks in the U.S. and other countries.
        </p>
      </div>
    </footer>
  );
}
