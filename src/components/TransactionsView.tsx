import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { VerifiedBadgeIcon } from './RobloxIcons';
import { RobloxFooter } from './RobuxPackagesAndFaq';

export type TransactionTypeFilter = 'Summary' | 'Currency Purchases' | 'Purchases';
export type TransactionDateRange = 'Past Day' | 'Past 7 Days' | 'Past 30 Days' | 'Past Year';

const TRANSACTION_TYPES: TransactionTypeFilter[] = [
  'Summary',
  'Currency Purchases',
  'Purchases',
];

const DATE_RANGES: TransactionDateRange[] = [
  'Past Day',
  'Past 7 Days',
  'Past 30 Days',
  'Past Year',
];

interface TransactionsViewProps {
  displayName: string;
  verifiedBadge: boolean;
  robuxBalance: number;
  incomingRobux: number;
  outgoingRobux: number;
  colorTheme: 'light' | 'dark';
  onBuyRobuxClick: () => void;
  onFooterLinkClick?: (label: string) => void;
}

function TransactionRobuxIcon({ isDark }: { isDark: boolean }) {
  return (
    <img
      src="/assets/ui/pill-robux.png"
      alt=""
      className={`w-[16px] h-[16px] object-contain shrink-0 select-none ${
        isDark ? 'invert brightness-200' : ''
      }`}
      draggable={false}
    />
  );
}

export function TransactionsView({
  displayName,
  verifiedBadge,
  robuxBalance,
  incomingRobux,
  outgoingRobux,
  colorTheme,
  onBuyRobuxClick,
  onFooterLinkClick,
}: TransactionsViewProps) {
  const [transactionType, setTransactionType] = useState<TransactionTypeFilter>('Summary');
  const [dateRange, setDateRange] = useState<TransactionDateRange>('Past 30 Days');
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const [dateMenuOpen, setDateMenuOpen] = useState(false);

  const typeRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const isDark = colorTheme === 'dark';

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (typeRef.current && !typeRef.current.contains(e.target as Node)) {
        setTypeMenuOpen(false);
      }
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) {
        setDateMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, []);

  const showIncoming = transactionType === 'Summary' || transactionType === 'Currency Purchases';
  const showOutgoing = transactionType === 'Summary' || transactionType === 'Purchases';

  return (
    <div className="w-full px-4 sm:px-5 pt-2.5 pb-8">
      {/* Page Title */}
      <h1
        className={`text-[28px] sm:text-[31px] font-extrabold tracking-[-0.02em] leading-tight ${
          isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
        }`}
      >
        My Transactions
      </h1>

      {/* User Display Name + Optional Verified Badge */}
      <div className="mt-0.5 flex items-center gap-1.5">
        <span
          className={`text-[14.5px] font-bold leading-snug ${
            isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
          }`}
        >
          {displayName}
        </span>
        {verifiedBadge && <VerifiedBadgeIcon className="w-[15px] h-[15px] shrink-0" />}
      </div>

      {/* Balance + Buy Robux CTA Row */}
      <div className="mt-1.5 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 text-[14.5px]">
          <span className={`font-bold ${isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'}`}>
            My Balance:
          </span>
          <TransactionRobuxIcon isDark={isDark} />
          <span
            className={`font-semibold tabular-nums ${
              isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
            }`}
          >
            {robuxBalance.toLocaleString()}
          </span>
        </div>

        <button
          type="button"
          onClick={onBuyRobuxClick}
          className="px-3.5 h-[33px] rounded-[7px] bg-[#335FFF] hover:bg-[#244BE0] active:bg-[#1C3EC4] text-white text-[13.5px] font-bold transition-colors cursor-pointer shrink-0"
        >
          Buy Robux
        </button>
      </div>

      {/* Filter Dropdowns */}
      <div className="mt-3.5 flex flex-wrap items-end gap-2.5">
        {/* Type of Transaction */}
        <div ref={typeRef} className="relative">
          <div
            className={`text-[11px] font-medium mb-1 ${
              isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
            }`}
          >
            Type of Transaction
          </div>
          <button
            type="button"
            onClick={() => {
              setTypeMenuOpen((v) => !v);
              setDateMenuOpen(false);
            }}
            aria-expanded={typeMenuOpen}
            className={`w-[214px] h-[36px] px-3 rounded-[7px] border flex items-center justify-between gap-2 text-[14px] transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#171B24] border-[#323A4D] text-[#F3F4F6] hover:border-[#4B5563]'
                : 'bg-white border-[#9ea2a8] text-[#393b3d] hover:border-[#202225]'
            }`}
          >
            <span className="truncate">{transactionType}</span>
            <ChevronDown className="w-4 h-4 shrink-0 opacity-75" strokeWidth={1.9} />
          </button>

          {typeMenuOpen && (
            <div
              role="listbox"
              aria-label="Type of Transaction"
              className={`absolute left-0 top-[calc(100%+4px)] w-[214px] rounded-[6px] border shadow-[0_8px_24px_rgba(0,0,0,0.16)] overflow-hidden z-30 ${
                isDark ? 'bg-[#171B24] border-[#2C3447]' : 'bg-white border-[#dcdfe6]'
              }`}
            >
              {TRANSACTION_TYPES.map((option) => {
                const selected = option === transactionType;
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setTransactionType(option);
                      setTypeMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left text-[14.5px] transition-colors cursor-pointer block ${
                      selected
                        ? isDark
                          ? 'bg-[#2A3244] text-white font-medium'
                          : 'bg-[#dcdde0] text-[#202225] font-medium'
                        : isDark
                          ? 'text-[#D1D5DB] hover:bg-[#222938]'
                          : 'text-[#393b3d] hover:bg-[#f2f3f5]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Date Range */}
        <div ref={dateRef} className="relative">
          <div
            className={`text-[11px] font-medium mb-1 ${
              isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
            }`}
          >
            Date Range
          </div>
          <button
            type="button"
            onClick={() => {
              setDateMenuOpen((v) => !v);
              setTypeMenuOpen(false);
            }}
            aria-expanded={dateMenuOpen}
            className={`w-[174px] h-[36px] px-3 rounded-[7px] border flex items-center justify-between gap-2 text-[14px] transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#171B24] border-[#323A4D] text-[#F3F4F6] hover:border-[#4B5563]'
                : 'bg-white border-[#9ea2a8] text-[#393b3d] hover:border-[#202225]'
            }`}
          >
            <span className="truncate">{dateRange}</span>
            <ChevronDown className="w-4 h-4 shrink-0 opacity-75" strokeWidth={1.9} />
          </button>

          {dateMenuOpen && (
            <div
              role="listbox"
              aria-label="Date Range"
              className={`absolute left-0 top-[calc(100%+4px)] w-[174px] rounded-[6px] border shadow-[0_8px_24px_rgba(0,0,0,0.16)] overflow-hidden z-30 ${
                isDark ? 'bg-[#171B24] border-[#2C3447]' : 'bg-white border-[#dcdfe6]'
              }`}
            >
              {DATE_RANGES.map((option) => {
                const selected = option === dateRange;
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setDateRange(option);
                      setDateMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left text-[14.5px] transition-colors cursor-pointer block ${
                      selected
                        ? isDark
                          ? 'bg-[#2A3244] text-white font-medium'
                          : 'bg-[#dcdde0] text-[#202225] font-medium'
                        : isDark
                          ? 'text-[#D1D5DB] hover:bg-[#222938]'
                          : 'text-[#393b3d] hover:bg-[#f2f3f5]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Content Section */}
      <section className="mt-4">
        <h2
          className={`text-[18px] font-bold tracking-[-0.015em] mb-3 ${
            isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
          }`}
        >
          {transactionType}
        </h2>

        {showIncoming && (
          <div>
            <div
              className={`flex items-center justify-between pb-2 border-b text-[13.5px] font-bold ${
                isDark ? 'border-[#262B38] text-[#F3F4F6]' : 'border-[#d4d7dc] text-[#202225]'
              }`}
            >
              <span>Incoming Robux</span>
              <span className="w-[150px] sm:w-[220px] text-left">Amount</span>
            </div>

            <div
              className={`flex items-center justify-between py-2.5 text-[14px] ${
                isDark ? 'text-[#D1D5DB]' : 'text-[#393b3d]'
              }`}
            >
              <span>Currency Purchases</span>
              <span className="w-[150px] sm:w-[220px] inline-flex items-center gap-1.5 tabular-nums">
                <TransactionRobuxIcon isDark={isDark} />
                <span>{incomingRobux.toLocaleString()}</span>
              </span>
            </div>

            <div
              className={`flex items-center justify-between py-2.5 text-[14px] ${
                isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
              }`}
            >
              <span>Total</span>
              <span className="w-[150px] sm:w-[220px] inline-flex items-center gap-1.5 tabular-nums">
                <TransactionRobuxIcon isDark={isDark} />
                <span>{incomingRobux.toLocaleString()}</span>
              </span>
            </div>
          </div>
        )}

        {showOutgoing && (
          <div className={showIncoming ? 'mt-5' : ''}>
            <div
              className={`flex items-center justify-between pb-2 border-b text-[13.5px] font-bold ${
                isDark ? 'border-[#262B38] text-[#F3F4F6]' : 'border-[#d4d7dc] text-[#202225]'
              }`}
            >
              <span>Outgoing Robux</span>
              <span className="w-[150px] sm:w-[220px] text-left">Amount</span>
            </div>

            <div
              className={`flex items-center justify-between py-2.5 text-[14px] ${
                isDark ? 'text-[#D1D5DB]' : 'text-[#393b3d]'
              }`}
            >
              <span>Purchases</span>
              <span className="w-[150px] sm:w-[220px] inline-flex items-center gap-1.5 tabular-nums">
                <TransactionRobuxIcon isDark={isDark} />
                <span>{outgoingRobux.toLocaleString()}</span>
              </span>
            </div>

            <div
              className={`flex items-center justify-between py-2.5 text-[14px] ${
                isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
              }`}
            >
              <span>Total</span>
              <span className="w-[150px] sm:w-[220px] inline-flex items-center gap-1.5 tabular-nums">
                <TransactionRobuxIcon isDark={isDark} />
                <span>{outgoingRobux.toLocaleString()}</span>
              </span>
            </div>
          </div>
        )}
      </section>

      <div className="mt-14">
        <RobloxFooter colorTheme={colorTheme} onFooterLinkClick={onFooterLinkClick} />
      </div>
    </div>
  );
}
