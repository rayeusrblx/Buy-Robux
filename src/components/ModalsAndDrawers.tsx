import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Send as SendPlaneIcon, ChevronDown, Monitor, Smartphone, Info } from 'lucide-react';
import { ChatThread, FriendRequest, MembershipPlan, RobuxPackage } from '../data/plans';
import {
  BONUS_BANNER_PRESETS,
  BonusBannerId,
  BuyRobuxUiStyle,
} from '../data/themes';
import { AdoptMeIconTile, RobloxPlusHexIcon, RobuxCoinIcon } from './RobloxIcons';

interface ModalBackdropProps {
  open: boolean;
  onClose: () => void;
  title: string;
  colorTheme?: 'light' | 'dark';
  children: React.ReactNode;
}

function ModalBackdrop({
  open,
  onClose,
  title,
  colorTheme = 'light',
  children,
}: ModalBackdropProps) {
  const isDark = colorTheme === 'dark';
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className={`rblx-mali-modal rounded-[14px] border shadow-2xl w-full max-w-[440px] overflow-hidden ${
              isDark
                ? 'bg-[#171B24] border-[#2A3142] text-[#F3F4F6]'
                : 'bg-white border-[#E5E7EB] text-[#202225]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-center justify-between px-5 py-3.5 border-b ${
                isDark ? 'border-[#242936]' : 'border-[#F0F1F3]'
              }`}
            >
              <h3 className={`text-[15px] font-bold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
                {title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className={`p-1 rounded-[6px] transition-colors cursor-pointer ${
                  isDark
                    ? 'text-[#9CA3AF] hover:bg-[#222836] hover:text-white'
                    : 'text-[#606266] hover:bg-[#F2F4F5] hover:text-[#202225]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CheckoutModal({
  plan,
  activePlanId,
  colorTheme = 'light',
  onClose,
  onConfirm,
}: {
  plan: MembershipPlan | null;
  activePlanId: string | null;
  colorTheme?: 'light' | 'dark';
  onClose: () => void;
  onConfirm: (plan: MembershipPlan) => void;
}) {
  const isCurrent = plan ? activePlanId === plan.id : false;
  const isDark = colorTheme === 'dark';

  return (
    <ModalBackdrop
      open={Boolean(plan)}
      onClose={onClose}
      title={plan ? `Subscribe to ${plan.name}` : 'Subscribe'}
      colorTheme={colorTheme}
    >
      {plan && (
      <div className="space-y-4">
        <div
          className={`flex items-center justify-between p-3.5 rounded-[10px] border ${
            isDark ? 'bg-[#11141B] border-[#262B38]' : 'bg-[#F8F9FA] border-[#E5E7EB]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <RobloxPlusHexIcon
              className={`w-6 h-6 ${isDark ? 'brightness-0 invert' : 'text-[#335FFF]'}`}
            />
            <div>
              <div className={`text-[14px] font-bold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
                {plan.name}
              </div>
              <div className={`text-[12px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                {plan.monthlyRobux > 0
                  ? `Includes +${plan.monthlyRobux.toLocaleString()} Robux monthly`
                  : 'Monthly membership benefits'}
              </div>
            </div>
          </div>
          <div className="text-right">
            {plan.originalPrice && (
              <div className="text-[11px] text-[#75777A] line-through tabular-nums">
                {plan.originalPrice}
              </div>
            )}
            <div className={`text-[15px] font-bold tabular-nums ${isDark ? 'text-white' : 'text-[#202225]'}`}>
              {plan.price}
              <span className={`text-[11.5px] font-normal ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                /mo
              </span>
            </div>
          </div>
        </div>

        <ul className={`space-y-2 text-[13px] ${isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'}`}>
          {plan.features.map((f, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#335FFF] shrink-0" />
              <span>{f.text}</span>
            </li>
          ))}
        </ul>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2 text-[13px] font-semibold rounded-[8px] transition-colors cursor-pointer ${
              isDark
                ? 'text-[#D1D5DB] bg-[#222836] hover:bg-[#2C3344]'
                : 'text-[#232527] bg-[#F2F4F5] hover:bg-[#E5E7EB]'
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isCurrent}
            onClick={() => onConfirm(plan)}
            className={`px-4 py-2 text-[13px] font-bold rounded-[8px] transition-colors cursor-pointer ${
              isCurrent
                ? 'bg-[#D8DBE0] text-[#606266] cursor-default'
                : 'bg-[#335FFF] hover:bg-[#274FE0] text-white'
            }`}
          >
            {isCurrent ? 'Active Plan' : `Confirm ${plan.buttonLabel}`}
          </button>
        </div>
      </div>
      )}
    </ModalBackdrop>
  );
}


export function FriendRequestsModal({
  open,
  requests,
  colorTheme = 'light',
  onClose,
  onAccept,
  onDecline,
}: {
  open: boolean;
  requests: FriendRequest[];
  colorTheme?: 'light' | 'dark';
  onClose: () => void;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
}) {
  const isDark = colorTheme === 'dark';

  return (
    <ModalBackdrop
      open={open}
      onClose={onClose}
      title={`Friend Requests (${requests.length})`}
      colorTheme={colorTheme}
    >
      {requests.length === 0 ? (
        <div className={`py-6 text-center text-[13px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
          All pending friend requests have been reviewed.
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className={`flex items-center justify-between p-2.5 rounded-[10px] border ${
                isDark ? 'border-[#262B38]' : 'border-[#E5E7EB]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  style={{ backgroundColor: req.avatarColor }}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold text-[#232527] shrink-0"
                >
                  {req.displayName[0]}
                </div>
                <div className="min-w-0">
                  <div className={`text-[13px] font-bold truncate ${isDark ? 'text-white' : 'text-[#202225]'}`}>
                    {req.username}
                  </div>
                  <div className={`text-[11.5px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                    {req.mutualFriends} mutual friends
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onAccept(req.id)}
                  className="px-3 py-1.5 rounded-[7px] bg-[#335FFF] hover:bg-[#274FE0] text-white text-[12px] font-bold transition-colors cursor-pointer"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => onDecline(req.id)}
                  className={`px-2.5 py-1.5 rounded-[7px] text-[12px] font-semibold transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#222836] hover:bg-[#2C3344] text-[#D1D5DB]'
                      : 'bg-[#F2F4F5] hover:bg-[#E5E7EB] text-[#232527]'
                  }`}
                >
                  Ignore
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalBackdrop>
  );
}

export type InfoModalMode =
  | 'learn-more'
  | 'adopt-me'
  | 'settings'
  | 'download'
  | 'quick-sign-in'
  | 'help-safety'
  | 'switch-accounts'
  | 'logout'
  | 'transactions'
  | 'redeem-codes'
  | null;

export function InfoModal({
  mode,
  displayName = 'flanguh',
  avatarUrl = '/assets/ui/flanguh-pfp.png',
  robuxBalance = 0,
  bonusBanner = 'adopt-me',
  colorTheme = 'light',
  onClose,
  onSubscribePlus,
  onLogoutConfirm,
}: {
  mode: InfoModalMode;
  displayName?: string;
  avatarUrl?: string;
  robuxBalance?: number;
  bonusBanner?: BonusBannerId;
  colorTheme?: 'light' | 'dark';
  onClose: () => void;
  onSubscribePlus: () => void;
  onLogoutConfirm?: () => void;
}) {
  const [currency, setCurrency] = useState('GBP (£)');
  const [redeemCode, setRedeemCode] = useState('');
  const [redeemMessage, setRedeemMessage] = useState<string | null>(null);
  const isDark = colorTheme === 'dark';
  const activeBonusBanner =
    BONUS_BANNER_PRESETS.find((b) => b.id === bonusBanner) ?? BONUS_BANNER_PRESETS[0];

  const modalTitle =
    mode === 'learn-more'
      ? 'About Roblox Plus'
      : mode === 'adopt-me'
        ? 'Bonus Item Details'
        : mode === 'settings'
          ? 'Settings'
          : mode === 'quick-sign-in'
            ? 'Quick Sign In'
            : mode === 'help-safety'
              ? 'Help & Safety'
              : mode === 'switch-accounts'
                ? 'Switch Accounts'
                : mode === 'logout'
                  ? 'Log Out'
                  : mode === 'transactions'
                    ? 'My Transactions'
                    : mode === 'redeem-codes'
                      ? 'Redeem Roblox Codes'
                      : 'Download Roblox';

  return (
    <ModalBackdrop open={Boolean(mode)} onClose={onClose} title={modalTitle} colorTheme={colorTheme}>
      {mode === 'learn-more' && (
        <div className={`space-y-3 text-[13px] leading-relaxed ${isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'}`}>
          <p>
            <strong>Roblox Plus</strong> unlocks up to 20% savings on marketplace items and avatars,
            free private servers across supported experiences, fee-free Robux transfers, and monthly
            Robux stipends on Plus 500 and Plus 1000 tiers.
          </p>
          <p>
            Plus 500 and Plus 1000 give you up to 25% more Robux value compared to standard one-time
            purchases.
          </p>
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSubscribePlus();
              }}
              className="px-4 py-2 bg-[#335FFF] hover:bg-[#274FE0] text-white text-[12.5px] font-bold rounded-[8px] cursor-pointer"
            >
              Choose a Plan
            </button>
          </div>
        </div>
      )}

      {mode === 'adopt-me' && (
        <div className="space-y-4">
          <div
            className={`flex items-center gap-3.5 p-3 rounded-[10px] border ${
              isDark ? 'bg-[#11141B] border-[#262B38]' : 'bg-[#F8F9FA] border-[#E5E7EB]'
            }`}
          >
            {activeBonusBanner.id === 'adopt-me' ? (
              <AdoptMeIconTile />
            ) : (
              <div className="w-[74px] h-[52px] rounded-[8px] overflow-hidden border border-white/10 bg-[#0d1016] shrink-0">
                <img
                  src={activeBonusBanner.imageUrl}
                  alt={activeBonusBanner.gameTitle}
                  className="w-full h-full object-cover object-left scale-[1.12]"
                />
              </div>
            )}
            <div>
              <div className={`text-[14px] font-bold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
                {activeBonusBanner.gameTitle}
              </div>
              <div className="text-[12.5px] font-semibold text-[#335FFF]">
                {activeBonusBanner.bonusText}
              </div>
              <div className={`text-[11.5px] mt-0.5 ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                Included automatically with an active Roblox Plus membership
              </div>
            </div>
          </div>
          <p className={`text-[13px] leading-relaxed ${isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'}`}>
            Subscribe to any Roblox Plus tier to unlock this personalized bonus item directly in{' '}
            {activeBonusBanner.label.replace(' (Default)', '')} on your next join.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 text-[12.5px] font-semibold rounded-[8px] cursor-pointer ${
                isDark
                  ? 'bg-[#222836] hover:bg-[#2C3344] text-[#D1D5DB]'
                  : 'bg-[#F2F4F5] hover:bg-[#E5E7EB] text-[#232527]'
              }`}
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onSubscribePlus();
              }}
              className="px-4 py-2 bg-[#335FFF] hover:bg-[#274FE0] text-white text-[12.5px] font-bold rounded-[8px] cursor-pointer"
            >
              Unlock with Plus
            </button>
          </div>
        </div>
      )}

      {mode === 'settings' && (
        <div className="space-y-4 text-[13px]">
          <div
            className={`flex items-center justify-between py-2 border-b ${
              isDark ? 'border-[#242936]' : 'border-[#F0F1F3]'
            }`}
          >
            <div>
              <div className={`font-semibold ${isDark ? 'text-white' : 'text-[#202225]'}`}>Account</div>
              <div className={`text-[12px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                Signed in as {displayName}
              </div>
            </div>
            <span className="text-[12px] font-medium text-[#335FFF]">Verified</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <label className={`font-semibold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
              Billing Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className={`px-2.5 py-1.5 rounded-[7px] border text-[12.5px] ${
                isDark
                  ? 'bg-[#11141B] border-[#2A3142] text-white'
                  : 'bg-white border-[#D4D7DD] text-[#202225]'
              }`}
            >
              <option value="GBP (£)">GBP (£)</option>
              <option value="USD ($)">USD ($)</option>
              <option value="EUR (€)">EUR (€)</option>
            </select>
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#232527] text-white text-[12.5px] font-bold rounded-[8px] cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {mode === 'quick-sign-in' && (
        <div className={`space-y-3.5 text-[13px] ${isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'}`}>
          <p>
            Enter this one-time code on your other device to sign in as <strong>{displayName}</strong>:
          </p>
          <div
            className={`py-3 px-4 rounded-[10px] border text-center text-[22px] font-extrabold tracking-[0.22em] tabular-nums ${
              isDark
                ? 'bg-[#11141B] border-[#262B38] text-white'
                : 'bg-[#f7f7f8] border-[#dcdde3] text-[#202225]'
            }`}
          >
            749 208
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#3a65ff] hover:bg-[#2c54e6] text-white text-[12.5px] font-bold rounded-[8px] cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {mode === 'help-safety' && (
        <div className={`space-y-3 text-[13px] leading-relaxed ${isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'}`}>
          <p>
            Manage account security, two-step verification, parental controls, and membership billing
            support.
          </p>
          <div
            className={`p-3 rounded-[10px] border space-y-1.5 text-[12.5px] ${
              isDark ? 'bg-[#11141B] border-[#262B38]' : 'bg-[#f7f7f8] border-[#dcdde3]'
            }`}
          >
            <div className={`font-semibold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
              Account Status: Protected
            </div>
            <div className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>
              2-Step Verification and Privacy Filters are active.
            </div>
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#232527] text-white text-[12.5px] font-bold rounded-[8px] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {mode === 'switch-accounts' && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={onClose}
            className={`w-full flex items-center justify-between p-3 rounded-[10px] border border-[#3a65ff] text-left cursor-pointer ${
              isDark ? 'bg-[#11141B]' : 'bg-[#f7f7f8]'
            }`}
          >
            <div className="flex items-center gap-3">
              <img
                src={avatarUrl || '/assets/ui/flanguh-pfp.png'}
                alt={displayName}
                className="w-8 h-8 rounded-full object-cover"
              />
              <div>
                <div className={`text-[13.5px] font-bold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
                  {displayName}
                </div>
                <div className={`text-[11.5px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                  Signed in
                </div>
              </div>
            </div>
            <Check className="w-4 h-4 text-[#3a65ff]" />
          </button>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 text-[12.5px] font-bold rounded-[8px] cursor-pointer ${
                isDark
                  ? 'bg-[#222836] hover:bg-[#2C3344] text-white'
                  : 'bg-[#dcdde3] hover:bg-[#cfd1d9] text-[#202225]'
              }`}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {mode === 'logout' && (
        <div className={`space-y-4 text-[13px] ${isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'}`}>
          <p>
            Are you sure you want to log out of <strong>{displayName}</strong>?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 text-[12.5px] font-semibold rounded-[8px] cursor-pointer ${
                isDark
                  ? 'bg-[#222836] hover:bg-[#2C3344] text-white'
                  : 'bg-[#f2f4f5] hover:bg-[#e5e7eb] text-[#232527]'
              }`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogoutConfirm?.();
              }}
              className="px-4 py-2 bg-[#232527] hover:bg-[#111213] text-white text-[12.5px] font-bold rounded-[8px] cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      )}

      {mode === 'download' && (
        <div className="space-y-3">
          <p className={`text-[13px] ${isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'}`}>
            Install the Roblox Player and Studio app for your device.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: 'Windows', sub: 'Windows 10 / 11', icon: Monitor },
              { label: 'macOS', sub: 'Apple Silicon & Intel', icon: Monitor },
              { label: 'iOS', sub: 'iPhone & iPad', icon: Smartphone },
              { label: 'Android', sub: 'Google Play', icon: Smartphone },
            ].map((platform) => {
              const Icon = platform.icon;
              return (
                <button
                  key={platform.label}
                  type="button"
                  onClick={onClose}
                  className={`flex items-center gap-2.5 p-3 rounded-[10px] border hover:border-[#335FFF] hover:bg-[#335FFF]/5 text-left transition-colors cursor-pointer ${
                    isDark ? 'border-[#262B38]' : 'border-[#E5E7EB]'
                  }`}
                >
                  <Icon className="w-5 h-5 text-[#335FFF] shrink-0" />
                  <div>
                    <div className={`text-[13px] font-bold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
                      {platform.label}
                    </div>
                    <div className={`text-[11px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                      {platform.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {mode === 'transactions' && (
        <div className="space-y-4 text-[13px]">
          <div
            className={`flex items-center justify-between p-3.5 rounded-[10px] border ${
              isDark ? 'bg-[#11141B] border-[#262B38]' : 'bg-[#F8F9FA] border-[#E5E7EB]'
            }`}
          >
            <div>
              <div className={`text-[12px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                Current Robux Balance
              </div>
              <div className="mt-1 inline-flex items-center gap-1.5">
                <RobuxCoinIcon
                  className={`w-[18px] h-[18px] ${isDark ? 'brightness-0 invert' : ''}`}
                />
                <span className="font-['Montserrat',sans-serif] text-[18px] font-bold tabular-nums">
                  {robuxBalance.toLocaleString()}
                </span>
              </div>
            </div>
            <span className="text-[12px] font-semibold text-[#335FFF]">@{displayName}</span>
          </div>

          <p className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>
            All Robux purchases, gifts, and transfers on this session update your balance instantly.
          </p>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#335FFF] hover:bg-[#274FE0] text-white text-[12.5px] font-bold rounded-[8px] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {mode === 'redeem-codes' && (
        <div className="space-y-4 text-[13px]">
          <p className={isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'}>
            Enter a Roblox gift card PIN or promo code to apply it to <strong>{displayName}</strong>.
          </p>
          <input
            type="text"
            value={redeemCode}
            onChange={(e) => {
              setRedeemCode(e.target.value);
              setRedeemMessage(null);
            }}
            placeholder="Enter code (e.g. RBX-1234-5678)"
            className={`w-full h-[40px] px-3 rounded-[9px] border text-[13.5px] focus:outline-none focus:border-[#335FFF] ${
              isDark
                ? 'bg-[#11141B] border-[#2A3142] text-white'
                : 'bg-white border-[#D4D7DD] text-[#202225]'
            }`}
          />
          {redeemMessage && (
            <div className="text-[12.5px] font-semibold text-[#10B981]">{redeemMessage}</div>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 text-[12.5px] font-semibold rounded-[8px] cursor-pointer ${
                isDark
                  ? 'bg-[#222836] hover:bg-[#2C3344] text-white'
                  : 'bg-[#f2f4f5] hover:bg-[#e5e7eb] text-[#232527]'
              }`}
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                if (!redeemCode.trim()) return;
                setRedeemMessage(`Code "${redeemCode.trim().toUpperCase()}" submitted!`);
                setRedeemCode('');
              }}
              className="px-4 py-2 bg-[#335FFF] hover:bg-[#274FE0] text-white text-[12.5px] font-bold rounded-[8px] cursor-pointer"
            >
              Redeem
            </button>
          </div>
        </div>
      )}
    </ModalBackdrop>
  );
}

type QuickPayStep = 'quick-pay' | 'working' | 'success';

type PaymentBrandId = 'visa' | 'mastercard' | 'paypal' | 'discovery' | 'amex';

const SAVED_PAYMENT_METHODS: {
  id: PaymentBrandId;
  label: string;
  last4?: string;
  exp?: string;
  subtext?: string;
}[] = [
  { id: 'visa', label: 'Visa', last4: '7236', exp: '06/28' },
  { id: 'mastercard', label: 'Mastercard', last4: '4910', exp: '11/27' },
  { id: 'paypal', label: 'PayPal', subtext: 'Linked account' },
  { id: 'discovery', label: 'Discovery', last4: '8421', exp: '09/29' },
  { id: 'amex', label: 'American Express', last4: '1004', exp: '03/28' },
];

function PaymentBrandBadge({ brand }: { brand: PaymentBrandId }) {
  if (brand === 'visa') {
    return (
      <span className="w-[46px] h-[28px] rounded-[6px] border border-[#d6dce8] bg-white inline-flex items-center justify-center shrink-0">
        <span className="text-[#1434CB] text-[11px] font-black italic tracking-tight leading-none">
          VISA
        </span>
      </span>
    );
  }
  if (brand === 'mastercard') {
    return (
      <span className="w-[46px] h-[28px] rounded-[6px] border border-[#d6dce8] bg-white inline-flex items-center justify-center shrink-0">
        <svg viewBox="0 0 32 20" className="w-[26px] h-[16px]" aria-hidden="true">
          <circle cx="12" cy="10" r="7.5" fill="#EB001B" />
          <circle cx="20" cy="10" r="7.5" fill="#F79E1B" fillOpacity="0.92" />
        </svg>
      </span>
    );
  }
  if (brand === 'paypal') {
    return (
      <span className="w-[46px] h-[28px] rounded-[6px] border border-[#d6dce8] bg-white inline-flex flex-col items-center justify-center shrink-0 leading-none">
        <svg viewBox="0 0 24 18" className="w-[14px] h-[12px]" aria-hidden="true">
          <path
            d="M7.5 2h5.2c2.5 0 4 1.2 3.6 3.5-.4 2.5-2.2 3.8-4.7 3.8H9.8l-.8 4.7H6.2L7.5 2Z"
            fill="#003087"
          />
          <path
            d="M10.1 5.2h4.6c2.1 0 3.3 1 3 3-.4 2.1-1.9 3.2-4 3.2h-1.6l-.7 4.2H9l1.1-10.4Z"
            fill="#0079C1"
          />
        </svg>
        <span className="text-[7px] font-extrabold italic tracking-tight text-[#003087] -mt-[1px]">
          PayPal
        </span>
      </span>
    );
  }
  if (brand === 'discovery') {
    return (
      <span className="w-[46px] h-[28px] rounded-[6px] border border-[#d6dce8] bg-white inline-flex items-center justify-center relative overflow-hidden shrink-0">
        <span className="text-[7px] font-black tracking-tight text-[#18191B] z-10 inline-flex items-center">
          DISC
          <span className="inline-block w-[5.5px] h-[5.5px] rounded-full bg-[#FF6000] mx-[0.5px]" />
          VER
        </span>
        <span
          aria-hidden="true"
          className="absolute -bottom-[5px] -right-[3px] w-[18px] h-[12px] rounded-tl-full bg-[#FF6000]"
        />
      </span>
    );
  }
  return (
    <span className="w-[46px] h-[28px] rounded-[6px] border border-[#1E6CC2] bg-[#1F72C4] inline-flex items-center justify-center shrink-0">
      <span className="text-white text-[8px] font-black tracking-tight leading-none">
        AM EX
      </span>
    </span>
  );
}

export function BuyRobuxPackageModal({
  pkg,
  colorTheme = 'light',
  uiStyle = 'classic',
  onClose,
  onConfirm,
}: {
  pkg: RobuxPackage | null;
  colorTheme?: 'light' | 'dark';
  uiStyle?: BuyRobuxUiStyle;
  onClose: () => void;
  onConfirm: (pkg: RobuxPackage) => void;
}) {
  const [step, setStep] = useState<QuickPayStep>('quick-pay');
  const [paymentIdx, setPaymentIdx] = useState(0);
  const [paymentDropdownOpen, setPaymentDropdownOpen] = useState(false);
  const [isHoldingPay, setIsHoldingPay] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);

  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number | null>(null);
  const workingTimerRef = useRef<number | null>(null);
  const paymentPickerRef = useRef<HTMLDivElement | null>(null);

  const isDark = colorTheme === 'dark';
  const open = Boolean(pkg);

  const cancelHoldPay = () => {
    if (holdRafRef.current !== null) {
      window.cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    holdStartRef.current = null;
    setIsHoldingPay(false);
    setHoldProgress(0);
  };

  useEffect(() => {
    cancelHoldPay();
    setPaymentDropdownOpen(false);
    if (workingTimerRef.current !== null) {
      window.clearTimeout(workingTimerRef.current);
      workingTimerRef.current = null;
    }
    if (open) {
      setStep('quick-pay');
    }
  }, [open, pkg?.id]);

  useEffect(() => {
    if (!paymentDropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (paymentPickerRef.current && !paymentPickerRef.current.contains(e.target as Node)) {
        setPaymentDropdownOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutsideClick);
    return () => window.removeEventListener('mousedown', handleOutsideClick);
  }, [paymentDropdownOpen]);

  useEffect(() => {
    return () => {
      if (holdRafRef.current !== null) {
        window.cancelAnimationFrame(holdRafRef.current);
      }
      if (workingTimerRef.current !== null) {
        window.clearTimeout(workingTimerRef.current);
      }
    };
  }, []);

  const startWorkingPhase = () => {
    cancelHoldPay();
    setStep('working');
    if (workingTimerRef.current !== null) {
      window.clearTimeout(workingTimerRef.current);
    }
    workingTimerRef.current = window.setTimeout(() => {
      workingTimerRef.current = null;
      setStep('success');
    }, 3000);
  };

  const HOLD_DURATION_MS = 3000;

  const startHoldPay = () => {
    if (!pkg || step !== 'quick-pay' || isHoldingPay) return;
    cancelHoldPay();
    setIsHoldingPay(true);
    holdStartRef.current = performance.now();

    const tick = (now: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = now - holdStartRef.current;
      const ratio = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(ratio);

      if (ratio >= 1) {
        startWorkingPhase();
        return;
      }
      holdRafRef.current = window.requestAnimationFrame(tick);
    };

    holdRafRef.current = window.requestAnimationFrame(tick);
  };

  const activePayment = SAVED_PAYMENT_METHODS[paymentIdx % SAVED_PAYMENT_METHODS.length];
  const currencySymbol = pkg?.price.match(/^[^\d]+/)?.[0] || '£';

  return (
    <AnimatePresence>
      {pkg && (
        <motion.div
          key="quick-pay-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => {
            if (step === 'quick-pay') onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={
            step === 'quick-pay'
              ? 'Quick Pay'
              : step === 'working'
                ? 'Processing payment'
                : 'Purchase successful'
          }
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
            uiStyle === 'glass' && step !== 'quick-pay'
              ? 'bg-black/35 backdrop-blur-[2px]'
              : 'bg-black/45'
          }`}
        >
          <AnimatePresence mode="wait">
            {step === 'quick-pay' && (
              <motion.div
                key="quick-pay-card"
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
                className={`w-full max-w-[500px] rounded-[14px] border shadow-[0_24px_64px_rgba(0,0,0,0.28)] ${
                  isDark
                    ? 'bg-[#171B24] border-[#2A3142] text-[#F3F4F6]'
                    : 'bg-white border-[#dcdfe6] text-[#202225]'
                }`}
              >
                {/* Header */}
                <div className="px-6 pt-5 pb-3 flex items-center justify-between">
                  <h3 className="text-[19px] font-bold tracking-[-0.015em]">Quick Pay</h3>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close Quick Pay"
                    className={`p-1.5 rounded-[8px] transition-colors cursor-pointer ${
                      isDark
                        ? 'text-[#9CA3AF] hover:bg-[#222836] hover:text-white'
                        : 'text-[#606266] hover:bg-[#f2f4f5] hover:text-[#202225]'
                    }`}
                  >
                    <X className="w-[18px] h-[18px]" strokeWidth={2} />
                  </button>
                </div>

                {/* Robux Package Summary (no bonus item) */}
                <div className="px-6 pb-5">
                  <div className="flex items-center gap-3.5 py-2.5">
                    <RobuxCoinIcon
                      className={`w-[36px] h-[36px] shrink-0 ${
                        isDark ? 'brightness-0 invert' : ''
                      }`}
                    />
                    <div>
                      <div className="font-['Montserrat',sans-serif] text-[20px] font-bold leading-tight">
                        {pkg.amount.toLocaleString()} Robux
                      </div>
                      <div
                        className={`text-[14px] font-medium mt-0.5 tabular-nums ${
                          isDark ? 'text-[#D1D5DB]' : 'text-[#202225]'
                        }`}
                      >
                        {pkg.price}
                      </div>
                    </div>
                  </div>

                  {/* Subtotal / Tax Breakdown */}
                  <div
                    className={`mt-2 pt-3 pb-3 border-t border-b space-y-1.5 text-[13.5px] ${
                      isDark ? 'border-[#262C3B]' : 'border-[#e5e7eb]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={isDark ? 'text-[#D1D5DB]' : 'text-[#393b3d]'}>Subtotal</span>
                      <span className="tabular-nums">{pkg.price}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 ${
                          isDark ? 'text-[#D1D5DB]' : 'text-[#393b3d]'
                        }`}
                      >
                        <span>Tax</span>
                        <Info className="w-3.5 h-3.5 text-[#8e9297]" />
                      </span>
                      <span className="tabular-nums">{currencySymbol}0.00</span>
                    </div>
                  </div>

                  {/* Total due */}
                  <div className="py-3 flex items-center justify-between text-[14.5px] font-bold">
                    <span>Total due</span>
                    <span className="tabular-nums">{pkg.price}</span>
                  </div>

                  {/* Saved Payment Method Selector */}
                  <div ref={paymentPickerRef} className="mt-1 space-y-2 relative">
                    <div className={`text-[13px] ${isDark ? 'text-[#D1D5DB]' : 'text-[#393b3d]'}`}>
                      The amount will be charged to:
                    </div>

                    <button
                      type="button"
                      onClick={() => setPaymentDropdownOpen((v) => !v)}
                      aria-expanded={paymentDropdownOpen}
                      aria-haspopup="listbox"
                      className={`w-full h-[46px] px-3.5 rounded-[10px] border flex items-center justify-between transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#11141B] border-[#323A4D] hover:border-[#4D77FF]'
                          : 'bg-white border-[#8e9297] hover:border-[#202225]'
                      }`}
                    >
                      <div className="flex items-center gap-3 text-[14px] min-w-0">
                        <PaymentBrandBadge brand={activePayment.id} />
                        {activePayment.last4 ? (
                          <>
                            <span className="font-semibold tracking-wider tabular-nums">
                              ****{activePayment.last4}
                            </span>
                            <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>
                              Exp: {activePayment.exp}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="font-semibold">{activePayment.label}</span>
                            {activePayment.subtext && (
                              <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}>
                                {activePayment.subtext}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                          paymentDropdownOpen ? 'rotate-180' : ''
                        } ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}
                      />
                    </button>

                    <AnimatePresence>
                      {paymentDropdownOpen && (
                        <motion.div
                          role="listbox"
                          aria-label="Select payment method"
                          initial={{ opacity: 0, y: -4, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.98 }}
                          transition={{ duration: 0.14 }}
                          className={`absolute left-0 right-0 top-[76px] z-30 rounded-[12px] border py-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.22)] ${
                            isDark
                              ? 'bg-[#171B24] border-[#323A4D]'
                              : 'bg-white border-[#d2d5dc]'
                          }`}
                        >
                          {SAVED_PAYMENT_METHODS.map((method, idx) => {
                            const selected = activePayment.id === method.id;
                            return (
                              <button
                                key={method.id}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => {
                                  setPaymentIdx(idx);
                                  setPaymentDropdownOpen(false);
                                }}
                                className={`w-full px-4 py-2 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                                  selected
                                    ? isDark
                                      ? 'bg-[#222836]'
                                      : 'bg-[#f3f5f8]'
                                    : isDark
                                      ? 'hover:bg-[#1E2432]'
                                      : 'hover:bg-[#f6f7f9]'
                                }`}
                              >
                                <div className="flex items-center gap-3.5">
                                  <PaymentBrandBadge brand={method.id} />
                                  <span
                                    className={`text-[14.5px] font-normal ${
                                      isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
                                    }`}
                                  >
                                    {method.label}
                                  </span>
                                </div>
                                {selected && (
                                  <Check className="w-4 h-4 text-[#2558FF] shrink-0" strokeWidth={2.5} />
                                )}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      type="button"
                      onClick={() => setPaymentDropdownOpen((v) => !v)}
                      className="text-[13px] font-medium text-[#0066cc] hover:underline cursor-pointer"
                    >
                      Use a different payment method
                    </button>
                  </div>

                  {/* Legal Notice */}
                  <p
                    className={`mt-3.5 text-[10.5px] leading-[1.4] ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#393b3d]'
                    }`}
                  >
                    I agree I am purchasing a limited license to access the product governed by the{' '}
                    <span className="font-semibold underline">Terms of the License</span>. By
                    purchasing Robux, you agree to our{' '}
                    <span className="font-semibold underline">Terms of Use</span>, including the
                    arbitration clause and revocation policy, and our{' '}
                    <span className="font-semibold underline">Privacy Policy</span>. You can delete
                    your saved payment information anytime from the{' '}
                    <span className="font-semibold underline">Billing Settings</span> page. Your
                    payment information will be stored by Stripe, Inc. By submitting payment
                    information, you agree to{' '}
                    <span className="font-semibold underline">Stripe Terms of Use</span> and{' '}
                    <span className="font-semibold underline">Privacy Policy</span>.
                  </p>

                  {/* Action Buttons: Pay Now (Hold) & Cancel */}
                  <div className="mt-5 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        if (e.button !== 0 && e.pointerType === 'mouse') return;
                        startHoldPay();
                      }}
                      onPointerUp={cancelHoldPay}
                      onPointerLeave={cancelHoldPay}
                      onPointerCancel={cancelHoldPay}
                      onKeyDown={(e) => {
                        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                          e.preventDefault();
                          startHoldPay();
                        }
                      }}
                      onKeyUp={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          cancelHoldPay();
                        }
                      }}
                      onBlur={cancelHoldPay}
                      className={`relative overflow-hidden h-[40px] min-w-[152px] px-5 rounded-[8px] text-[14px] font-bold text-white transition-colors select-none touch-none cursor-pointer ${
                        isHoldingPay ? 'bg-[#193BB8]' : 'bg-[#2558FF] hover:bg-[#1E4BE0]'
                      }`}
                    >
                      {isHoldingPay && (
                        <span
                          aria-hidden="true"
                          style={{ width: `${Math.round(holdProgress * 1000) / 10}%` }}
                          className="absolute inset-y-0 left-0 bg-[#3B76FF] pointer-events-none"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">
                        {isHoldingPay
                          ? `Holding... ${Math.max(1, Math.ceil((1 - holdProgress) * 3))}s`
                          : 'Pay Now (Hold)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={onClose}
                      className={`h-[40px] px-6 rounded-[8px] text-[14px] font-semibold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#262C3A] hover:bg-[#323A4D] text-white'
                          : 'bg-[#e3e5e8] hover:bg-[#d6d8dd] text-[#202225]'
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 2: Working... Modal */}
            {step === 'working' &&
              (uiStyle === 'glass' ? (
                <motion.div
                  key="quick-pay-working-glass"
                  initial={{ opacity: 0, scale: 0.92, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -6 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className={`relative w-full max-w-[360px] rounded-[16px] border px-7 py-6 overflow-hidden backdrop-blur-2xl ${
                    isDark
                      ? 'bg-[#111520]/55 border-white/15 text-white shadow-[0_24px_64px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]'
                      : 'bg-white/55 border-white/80 text-[#111214] shadow-[0_24px_64px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.9)]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/90 to-transparent pointer-events-none"
                  />

                  <div className="flex items-center gap-5">
                    <div className="relative w-[48px] h-[48px] shrink-0 flex items-center justify-center">
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 rounded-full blur-[6px] ${
                          isDark ? 'bg-white/15' : 'bg-black/10'
                        }`}
                      />
                      <motion.svg
                        viewBox="0 0 48 48"
                        className="w-[46px] h-[46px]"
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                      >
                        <circle
                          cx="24"
                          cy="24"
                          r="19"
                          fill="none"
                          stroke={isDark ? 'rgba(255,255,255,0.14)' : 'rgba(17,18,20,0.12)'}
                          strokeWidth="4.2"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r="19"
                          fill="none"
                          stroke={isDark ? '#0B0C0E' : '#111214'}
                          strokeWidth="4.4"
                          strokeLinecap="round"
                          strokeDasharray="82 40"
                        />
                      </motion.svg>
                      <motion.svg
                        viewBox="0 0 48 48"
                        className="absolute inset-0 w-[46px] h-[46px]"
                        animate={{ rotate: -360 }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                      >
                        <circle
                          cx="24"
                          cy="24"
                          r="12"
                          fill="none"
                          stroke={isDark ? 'rgba(255,255,255,0.35)' : 'rgba(17,18,20,0.45)'}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeDasharray="24 52"
                        />
                      </motion.svg>
                    </div>

                    <div className="min-w-0">
                      <div className="text-[17px] font-bold tracking-[-0.015em]">Working...</div>
                      <div
                        className={`text-[12.5px] mt-0.5 ${
                          isDark ? 'text-white/70' : 'text-[#202225]/70'
                        }`}
                      >
                        Confirming {pkg.amount.toLocaleString()} Robux
                      </div>
                    </div>
                  </div>

                  <motion.div
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 3, ease: 'linear' }}
                    style={{ transformOrigin: 'left' }}
                    className={`absolute bottom-0 left-0 right-0 h-[3px] ${
                      isDark ? 'bg-black/75' : 'bg-[#111214]/80'
                    }`}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="quick-pay-working-classic"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  onClick={(e) => e.stopPropagation()}
                  className={`w-full max-w-[330px] rounded-[4px] px-6 py-5 shadow-[0_8px_28px_rgba(0,0,0,0.26)] flex items-center gap-4 ${
                    isDark ? 'bg-[#171B24] text-[#D1D5DB]' : 'bg-white text-[#606266]'
                  }`}
                >
                  <motion.svg
                    viewBox="0 0 40 40"
                    className="w-[34px] h-[34px] shrink-0"
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                  >
                    <circle
                      cx="20"
                      cy="20"
                      r="15"
                      fill="none"
                      stroke="#1D8576"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray="66 32"
                    />
                  </motion.svg>
                  <span className="text-[15.5px] font-normal tracking-[-0.005em]">Working...</span>
                </motion.div>
              ))}

            {/* STEP 3: Purchase Successful Modal */}
            {step === 'success' &&
              (uiStyle === 'glass' ? (
                <motion.div
                  key="quick-pay-success-glass"
                  initial={{ opacity: 0, scale: 0.92, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 8 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className={`relative w-full max-w-[390px] rounded-[16px] border px-6 py-5 overflow-hidden backdrop-blur-2xl ${
                    isDark
                      ? 'bg-[#111520]/58 border-white/15 text-white shadow-[0_24px_64px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]'
                      : 'bg-white/58 border-white/80 text-[#111214] shadow-[0_24px_64px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.9)]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/90 to-transparent pointer-events-none"
                  />

                  <div className="flex items-start gap-3.5">
                    <div className="w-[38px] h-[38px] rounded-full bg-[#2558FF]/15 border border-[#2558FF]/35 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-[19px] h-[19px] text-[#2558FF]" strokeWidth={2.6} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15.5px] font-semibold leading-snug">
                        Purchase successful, your product will be delivered shortly.
                      </p>
                      <div
                        className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-bold ${
                          isDark ? 'bg-white/10 text-white' : 'bg-black/6 text-[#111214]'
                        }`}
                      >
                        <RobuxCoinIcon
                          className={`w-[14px] h-[14px] ${isDark ? 'brightness-0 invert' : ''}`}
                        />
                        <span>+{pkg.amount.toLocaleString()} Robux</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onConfirm(pkg)}
                      className="w-full sm:w-auto min-w-[118px] h-[40px] px-7 rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] active:bg-[#193FC0] text-white text-[14.5px] font-bold shadow-[0_6px_18px_rgba(37,88,255,0.34)] transition-colors cursor-pointer"
                    >
                      Okay
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="quick-pay-success-classic"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  onClick={(e) => e.stopPropagation()}
                  className={`w-full max-w-[320px] rounded-[4px] px-6 pt-5 pb-4 shadow-[0_8px_28px_rgba(0,0,0,0.26)] ${
                    isDark ? 'bg-[#171B24] text-[#F3F4F6]' : 'bg-white text-[#202225]'
                  }`}
                >
                  <p className="text-[15px] leading-[1.45] font-normal">
                    Purchase successful, your product will be delivered shortly.
                  </p>

                  <div className="mt-5 flex justify-start">
                    <button
                      type="button"
                      onClick={() => onConfirm(pkg)}
                      className={`px-1 py-1 text-[14.5px] font-bold tracking-[0.01em] transition-opacity hover:opacity-75 cursor-pointer ${
                        isDark ? 'text-white' : 'text-[#202225]'
                      }`}
                    >
                      OK
                    </button>
                  </div>
                </motion.div>
              ))}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ChatDrawer({
  threads,
  colorTheme = 'light',
  forceMobile = false,
  onSendMessage,
}: {
  threads: ChatThread[];
  colorTheme?: 'light' | 'dark';
  forceMobile?: boolean;
  onSendMessage: (threadId: string, text: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState(threads[0]?.id ?? 'chat-1');
  const [draft, setDraft] = useState('');
  const isDark = colorTheme === 'dark';

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeThread) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft('');
  };

  return (
    <div
      className={`fixed bottom-0 z-40 select-none ${
        forceMobile ? 'right-2 w-[235px]' : 'right-2 sm:right-4 w-[250px] sm:w-[300px]'
      }`}
    >
      {/* Collapsed / Header Bar */}
      <div
        className={`rblx-mali-modal border border-b-0 rounded-t-[8px] shadow-[0_-2px_10px_rgba(0,0,0,0.08)] ${
          isDark
            ? 'bg-[#171B24] border-[#2A3142]'
            : 'bg-[#f7f7f8] border-[#e2e3e8]'
        }`}
      >
        <div
          onClick={() => setExpanded((v) => !v)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setExpanded((v) => !v);
            }
          }}
          className={`h-[44px] px-4 flex items-center justify-between cursor-pointer rounded-t-[8px] transition-colors ${
            isDark ? 'hover:bg-[#1E2330]' : 'hover:bg-[#efeff2]'
          }`}
        >
          <span className={`text-[14px] font-bold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
            Chat
          </span>
          <span className={`flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-[#232527]'}`}>
            {expanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <img
                src="/assets/ui/icon-chat-compose.png"
                alt=""
                className={`w-[18px] h-[18px] object-contain select-none ${
                  isDark ? 'brightness-0 invert' : ''
                }`}
                draggable={false}
              />
            )}
          </span>
        </div>

        <AnimatePresence>
          {expanded && activeThread && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={`border-t overflow-hidden ${
                isDark ? 'border-[#2A3142] bg-[#11141B]' : 'border-[#E5E7EB] bg-white'
              }`}
            >
              {/* Thread switcher */}
              <div
                className={`flex items-center gap-1 px-2 py-1.5 border-b ${
                  isDark ? 'border-[#242936] bg-[#141821]' : 'border-[#F0F1F3] bg-[#F8F9FA]'
                }`}
              >
                {threads.map((thread) => (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setActiveThreadId(thread.id)}
                    className={`px-2 py-1 rounded-[6px] text-[11.5px] font-semibold truncate cursor-pointer transition-colors ${
                      thread.id === activeThread.id
                        ? isDark
                          ? 'bg-[#222836] text-white border border-[#2F374A]'
                          : 'bg-white text-[#202225] shadow-xs border border-[#E5E7EB]'
                        : isDark
                          ? 'text-[#9CA3AF] hover:text-white'
                          : 'text-[#606266] hover:text-[#202225]'
                    }`}
                  >
                    {thread.username}
                  </button>
                ))}
              </div>

              {/* Messages */}
              <div className="h-[180px] overflow-y-auto p-2.5 space-y-2">
                {activeThread.activity && (
                  <div className="text-[11px] text-[#335FFF] font-medium text-center pb-1">
                    {activeThread.activity}
                  </div>
                )}
                {activeThread.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-2.5 py-1.5 rounded-[10px] text-[12px] leading-snug ${
                        msg.sender === 'me'
                          ? 'bg-[#335FFF] text-white'
                          : isDark
                            ? 'bg-[#1F2533] text-[#F3F4F6]'
                            : 'bg-[#F2F4F5] text-[#232527]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Compose */}
              <form
                onSubmit={handleSubmit}
                className={`flex items-center gap-1.5 p-2 border-t ${
                  isDark ? 'border-[#242936]' : 'border-[#E5E7EB]'
                }`}
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Say something..."
                  className={`flex-1 h-[30px] px-2.5 text-[12px] rounded-[7px] focus:outline-none focus:ring-1 focus:ring-[#335FFF] ${
                    isDark
                      ? 'bg-[#1D222E] text-white placeholder-[#9CA3AF] focus:bg-[#171B24]'
                      : 'bg-[#F2F4F5] text-[#202225] focus:bg-white'
                  }`}
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="w-[30px] h-[30px] flex items-center justify-center rounded-[7px] bg-[#335FFF] hover:bg-[#274FE0] text-white cursor-pointer"
                >
                  <SendPlaneIcon className="w-3.5 h-3.5" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
