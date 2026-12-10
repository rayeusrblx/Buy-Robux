import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  FEATURED_ROBUX_PACKAGES,
  ROBUX_FAQS,
  RobuxPackage,
  STANDARD_ROBUX_PACKAGES,
} from '../data/plans';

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
      } ${isDark ? 'invert brightness-200' : ''}`}
      draggable={false}
    />
  );
}

function PackageListBox({
  packages,
  onSelectPackage,
  isDark,
}: {
  packages: RobuxPackage[];
  onSelectPackage: (pkg: RobuxPackage) => void;
  isDark: boolean;
}) {
  return (
    <div
      className={`border rounded-[12px] px-6 py-[18px] transition-colors ${
        isDark
          ? 'bg-[#171B24] border-[#262B38]'
          : 'bg-[var(--rblx-card-bg)] border-[var(--rblx-card-border)]'
      }`}
    >
      <div className="space-y-[18px]">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 min-h-[41px]"
          >
            {/* Left cluster: Main Robux amount + Strikethrough original + "+ X more" pill */}
            <div className="flex items-center flex-wrap sm:flex-nowrap gap-3 min-w-0">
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
                  isDark ? 'bg-[#222836] text-[#D1D5DB]' : 'bg-[var(--rblx-pill-bg)] text-[#232527]'
                }`}
              >
                {pkg.bonusText}
              </span>
            </div>

            {/* Right CTA Button */}
            <button
              type="button"
              onClick={() => onSelectPackage(pkg)}
              className={`w-full sm:w-[200px] h-[41px] rounded-[8px] text-[13.5px] font-bold transition-colors cursor-pointer shrink-0 tabular-nums ${
                isDark
                  ? 'bg-[#262C3A] hover:bg-[#323A4D] text-[#F3F4F6]'
                  : 'bg-[#e3e4e9] hover:bg-[#d6d8df] active:bg-[#cacdd6] text-[#202225]'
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
}: {
  onSelectPackage: (pkg: RobuxPackage) => void;
  colorTheme?: 'light' | 'dark';
}) {
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({});
  const isDark = colorTheme === 'dark';

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      {/* Large Robux Tiers Card directly under Adopt Me! banner */}
      <section aria-label="Featured Robux packages" className="mt-7">
        <PackageListBox
          packages={FEATURED_ROBUX_PACKAGES}
          onSelectPackage={onSelectPackage}
          isDark={isDark}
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
        />
      </section>

      {/* FAQ section */}
      <section aria-labelledby="faq-heading" className="mt-8 pb-16">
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
                className={`border rounded-[12px] overflow-hidden transition-colors ${
                  isDark
                    ? 'bg-[#171B24] border-[#262B38]'
                    : 'bg-[var(--rblx-card-bg)] border-[var(--rblx-card-border)]'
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
