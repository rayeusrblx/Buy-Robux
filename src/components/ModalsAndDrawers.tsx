import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Check,
  Send as SendPlaneIcon,
  ChevronDown,
  ChevronUp,
  Monitor,
  Smartphone,
  Info,
  Lock,
  ArrowLeft,
  CreditCard,
  AlertTriangle,
} from 'lucide-react';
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

type QuickPayStep = 'select-payment' | 'card-details' | 'working' | 'success' | 'warning';

type CheckoutPaymentId = 'card' | 'paypal' | 'klarna' | 'roblox-card' | 'other';

function RobloxCheckoutWordmark({ className = 'text-[#202225]' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center font-['Montserrat',sans-serif] text-[22px] font-black tracking-[0.04em] leading-none select-none ${className}`}
      aria-label="ROBLOX"
    >
      <span>R</span>
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="w-[20px] h-[20px] -mx-[1px] shrink-0"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          transform="rotate(14 12 12)"
          d="M3 3H21V21H3V3ZM9.4 9.4V14.6H14.6V9.4H9.4Z"
        />
      </svg>
      <span>BLOX</span>
    </span>
  );
}

function CheckoutBrandBadge({
  brand,
  compact = false,
}: {
  brand: 'visa' | 'mastercard' | 'discover' | 'amex' | 'paypal' | 'klarna' | 'roblox-card' | 'other';
  compact?: boolean;
}) {
  const sizeClass = compact
    ? 'w-[28px] h-[18px] rounded-[3px]'
    : 'w-[48px] h-[30px] rounded-[5px]';

  if (brand === 'visa') {
    return (
      <span
        className={`${sizeClass} border border-[#d6dce8] bg-white inline-flex items-center justify-center shrink-0`}
      >
        <span
          className={`text-[#1434CB] font-black italic tracking-tight leading-none ${
            compact ? 'text-[7px]' : 'text-[11px]'
          }`}
        >
          VISA
        </span>
      </span>
    );
  }
  if (brand === 'mastercard') {
    return (
      <span
        className={`${sizeClass} ${
          compact ? 'bg-[#1D1F24] border-[#1D1F24]' : 'bg-white border-[#d6dce8]'
        } border inline-flex items-center justify-center shrink-0`}
      >
        <svg viewBox="0 0 32 20" className={compact ? 'w-[18px] h-[12px]' : 'w-[28px] h-[18px]'} aria-hidden="true">
          <circle cx="12" cy="10" r="7.5" fill="#EB001B" />
          <circle cx="20" cy="10" r="7.5" fill="#F79E1B" fillOpacity="0.92" />
        </svg>
      </span>
    );
  }
  if (brand === 'discover') {
    return (
      <span
        className={`${sizeClass} border border-[#d6dce8] bg-white inline-flex items-center justify-center relative overflow-hidden shrink-0`}
      >
        <span
          className={`font-black tracking-tight text-[#18191B] z-10 inline-flex items-center ${
            compact ? 'text-[4.2px]' : 'text-[7px]'
          }`}
        >
          DISC
          <span
            className={`inline-block rounded-full bg-[#FF6000] mx-[0.4px] ${
              compact ? 'w-[3px] h-[3px]' : 'w-[5.5px] h-[5.5px]'
            }`}
          />
          VER
        </span>
        <span
          aria-hidden="true"
          className={`absolute -bottom-[5px] -right-[3px] rounded-tl-full bg-[#FF6000] ${
            compact ? 'w-[12px] h-[8px]' : 'w-[18px] h-[12px]'
          }`}
        />
      </span>
    );
  }
  if (brand === 'amex') {
    return (
      <span
        className={`${sizeClass} border border-[#1E6CC2] bg-[#1F72C4] inline-flex items-center justify-center shrink-0`}
      >
        <span
          className={`text-white font-black tracking-tight leading-none ${
            compact ? 'text-[5.5px]' : 'text-[8.5px]'
          }`}
        >
          AMEX
        </span>
      </span>
    );
  }
  if (brand === 'paypal') {
    return (
      <span
        className={`${sizeClass} border border-[#d6dce8] bg-white inline-flex flex-col items-center justify-center shrink-0 leading-none`}
      >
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
  if (brand === 'klarna') {
    return (
      <span
        className={`${sizeClass} bg-[#FFB3C7] border border-[#FFB3C7] inline-flex items-center justify-center shrink-0`}
      >
        <span className="text-[#0B051D] text-[10px] font-black tracking-tight leading-none">
          Klarna
        </span>
      </span>
    );
  }
  if (brand === 'roblox-card') {
    return (
      <span
        className={`${sizeClass} bg-[#1A1C20] border border-[#1A1C20] inline-flex items-center justify-center shrink-0`}
      >
        <svg viewBox="0 0 24 24" fill="#FFFFFF" className="w-[16px] h-[16px]" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            transform="rotate(14 12 12)"
            d="M4 4H20V20H4V4ZM9.6 9.6V14.4H14.4V9.6H9.6Z"
          />
        </svg>
      </span>
    );
  }
  return (
    <span
      className={`${sizeClass} bg-[#9CA0A8] border border-[#8E939B] inline-flex flex-col justify-between p-[5px] shrink-0 overflow-hidden`}
    >
      <span className="block w-full h-[4px] bg-[#3E4148] rounded-[1px]" />
      <span className="block w-[10px] h-[3px] bg-white/75 rounded-[1px]" />
    </span>
  );
}

const CHECKOUT_PAYMENT_TYPES: { id: CheckoutPaymentId; label: string }[] = [
  { id: 'card', label: 'Credit / Debit Card' },
  { id: 'paypal', label: 'PayPal' },
  { id: 'klarna', label: 'Klarna' },
  { id: 'roblox-card', label: 'Redeem Roblox Card' },
  { id: 'other', label: 'Other' },
];

const BILLING_COUNTRIES = [
  'United Kingdom',
  'United States',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Spain',
  'Netherlands',
  'Other',
];

export function BuyRobuxPackageModal({
  pkg,
  colorTheme = 'light',
  uiStyle = 'classic',
  onClose,
  onCreditPackage,
  onConfirm,
}: {
  pkg: RobuxPackage | null;
  colorTheme?: 'light' | 'dark';
  uiStyle?: BuyRobuxUiStyle;
  onClose: () => void;
  onCreditPackage?: (pkg: RobuxPackage) => void;
  onConfirm: (pkg: RobuxPackage) => void;
}) {
  const [step, setStep] = useState<QuickPayStep>('select-payment');
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Transient fake checkout inputs — never transmitted or persisted
  const [emailInput, setEmailInput] = useState('');
  const [cardNumberInput, setCardNumberInput] = useState('');
  const [expiryInput, setExpiryInput] = useState('');
  const [securityCodeInput, setSecurityCodeInput] = useState('');
  const [nameOnCardInput, setNameOnCardInput] = useState('');
  const [billingCountry, setBillingCountry] = useState('United Kingdom');
  const [postalCodeInput, setPostalCodeInput] = useState('');
  const [saveDetailsChecked, setSaveDetailsChecked] = useState(false);

  const workingTimerRef = useRef<number | null>(null);
  const creditedRef = useRef(false);

  const isDark = colorTheme === 'dark';
  const open = Boolean(pkg);

  const resetFakeInputs = () => {
    setEmailInput('');
    setCardNumberInput('');
    setExpiryInput('');
    setSecurityCodeInput('');
    setNameOnCardInput('');
    setBillingCountry('United Kingdom');
    setPostalCodeInput('');
    setSaveDetailsChecked(false);
    setDetailsOpen(false);
  };

  useEffect(() => {
    if (workingTimerRef.current !== null) {
      window.clearTimeout(workingTimerRef.current);
      workingTimerRef.current = null;
    }
    resetFakeInputs();
    creditedRef.current = false;
    if (open) {
      setStep('select-payment');
    }
  }, [open, pkg?.id]);

  useEffect(() => {
    return () => {
      if (workingTimerRef.current !== null) {
        window.clearTimeout(workingTimerRef.current);
      }
    };
  }, []);

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkg || step !== 'card-details') return;
    // Clear transient fake inputs immediately and return to Buy Robux tab with Working... UI
    resetFakeInputs();
    setStep('working');
    if (workingTimerRef.current !== null) {
      window.clearTimeout(workingTimerRef.current);
    }
    workingTimerRef.current = window.setTimeout(() => {
      workingTimerRef.current = null;
      setStep('success');
    }, 2600);
  };

  const handleSuccessOk = () => {
    if (!pkg) return;
    if (!creditedRef.current) {
      creditedRef.current = true;
      onCreditPackage?.(pkg);
    }
    setStep('warning');
  };

  const handleWarningDone = () => {
    if (!pkg) return;
    if (!creditedRef.current) {
      creditedRef.current = true;
      onConfirm(pkg);
    } else {
      onClose();
    }
  };

  const bonusAmount = pkg ? Math.max(0, pkg.amount - pkg.originalAmount) : 0;
  const currencySymbol = pkg?.price.match(/^[^\d]+/)?.[0] || '£';

  return (
    <AnimatePresence>
      {pkg && (
        <>
          {/* STEP 1: Full-Screen Roblox Secure Checkout (Select payment type) */}
          {step === 'select-payment' && (
            <motion.div
              key="checkout-select-payment"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label="Secure checkout"
              className="fixed inset-0 z-[90] bg-white text-[#202225] overflow-y-auto"
            >
              <div className="max-w-[780px] mx-auto px-5 sm:px-8 pt-6 pb-12">
                {/* Top Roblox Wordmark + Close */}
                <div className="flex items-center justify-between mb-6">
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                    aria-label="Back to Buy Robux"
                  >
                    <RobloxCheckoutWordmark />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close checkout"
                    className="p-2 rounded-[8px] text-[#606266] hover:bg-[#f2f4f5] hover:text-[#202225] transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" strokeWidth={2} />
                  </button>
                </div>

                {/* Secure Checkout Title */}
                <div className="flex items-center gap-2.5 mb-5">
                  <Lock className="w-[22px] h-[22px] text-[#202225] fill-[#202225]" strokeWidth={1.8} />
                  <h1 className="text-[22px] sm:text-[24px] font-extrabold tracking-[-0.02em] text-[#202225]">
                    Secure checkout
                  </h1>
                </div>

                {/* Package Summary Card */}
                <div className="rounded-[12px] border border-[#DFE2E8] bg-white px-5 sm:px-6 py-5 mb-7">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-wrap min-w-0">
                      <span className="inline-flex items-center gap-1.5">
                        <RobuxCoinIcon className="w-[22px] h-[22px]" />
                        <span className="font-['Montserrat',sans-serif] text-[24px] font-extrabold tracking-[-0.02em] text-[#202225] tabular-nums">
                          {pkg.amount.toLocaleString()}
                        </span>
                      </span>

                      {bonusAmount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[#6B7280]">
                          <RobuxCoinIcon className="w-[17px] h-[17px] opacity-55" />
                          <span className="font-['Montserrat',sans-serif] text-[18px] font-semibold line-through tabular-nums">
                            {pkg.originalAmount.toLocaleString()}
                          </span>
                        </span>
                      )}
                    </div>

                    <span className="text-[22px] font-extrabold tracking-[-0.015em] text-[#202225] tabular-nums shrink-0">
                      {pkg.price}
                    </span>
                  </div>

                  {bonusAmount > 0 && (
                    <div className="mt-3">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFEFF3] text-[#202225] text-[13px] font-bold tabular-nums">
                        +{bonusAmount.toLocaleString()} bonus
                      </span>
                    </div>
                  )}
                </div>

                {/* Select Payment Type */}
                <h2 className="text-[18px] font-bold tracking-[-0.01em] text-[#202225] mb-3.5">
                  Select payment type:
                </h2>

                <div className="space-y-3">
                  {CHECKOUT_PAYMENT_TYPES.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setStep('card-details')}
                      className="w-full min-h-[66px] px-4 sm:px-5 py-3 rounded-[10px] border border-[#DCDEE4] bg-[#F7F7F8] hover:bg-[#EFEFF2] hover:border-[#BFC3CC] active:bg-[#E7E8EC] flex items-center justify-between gap-4 transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {method.id === 'card' ? (
                          <>
                            <CheckoutBrandBadge brand="visa" />
                            <CheckoutBrandBadge brand="mastercard" />
                            <CheckoutBrandBadge brand="discover" />
                            <CheckoutBrandBadge brand="amex" />
                          </>
                        ) : (
                          <CheckoutBrandBadge brand={method.id} />
                        )}
                      </div>
                      <span className="text-[15.5px] font-normal text-[#4B5563] whitespace-nowrap">
                        {method.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Legal Footer */}
                <p className="mt-6 text-[13.5px] leading-[1.45] text-[#4B5563]">
                  By purchasing Robux, you agree to our{' '}
                  <span className="font-bold text-[#202225]">Terms of Use</span>, including the
                  arbitration clause and revocation policy.
                </p>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Full-Screen Dark Header + Card Details Checkout Form */}
          {step === 'card-details' && (
            <motion.div
              key="checkout-card-details"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label="Enter payment details"
              className="fixed inset-0 z-[90] bg-white text-[#202225] overflow-y-auto"
            >
              {/* Dark Roblox Header */}
              <div className="bg-[#1C1D20] text-white px-5 pt-4 pb-6">
                <div className="max-w-[540px] mx-auto">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setStep('select-payment')}
                        aria-label="Back to payment methods"
                        className="p-1.5 -ml-1.5 rounded-[8px] text-[#9CA3AF] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={2.2} />
                      </button>
                      <RobloxCheckoutWordmark className="text-white" />
                    </div>

                    <button
                      type="button"
                      onClick={() => setDetailsOpen((v) => !v)}
                      className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#E5E7EB] border-b border-dotted border-white/40 pb-[1px] hover:text-white cursor-pointer"
                    >
                      <span>Details</span>
                      {detailsOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="mt-5 text-center">
                    <div className="text-[16px] font-medium text-[#D1D5DB]">
                      {pkg.amount} Robux
                    </div>
                    <div className="mt-1 text-[34px] font-extrabold tracking-[-0.02em] leading-tight tabular-nums">
                      {pkg.price}
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailsOpen((v) => !v)}
                      className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#34363B] hover:bg-[#404349] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                    >
                      <span>View details</span>
                      {detailsOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {detailsOpen && (
                    <div className="mt-4 pt-3.5 border-t border-white/15 space-y-1.5 text-[13px] text-[#D1D5DB]">
                      <div className="flex items-center justify-between">
                        <span>{pkg.amount.toLocaleString()} Robux package</span>
                        <span className="tabular-nums font-medium text-white">{pkg.price}</span>
                      </div>
                      {bonusAmount > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Bonus Robux included</span>
                          <span className="tabular-nums">+{bonusAmount.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span>VAT / Tax</span>
                        <span className="tabular-nums">{currencySymbol}0.00</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-white/10 font-bold text-white">
                        <span>Total due</span>
                        <span className="tabular-nums">{pkg.price}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* White Payment Form */}
              <form
                onSubmit={handlePaySubmit}
                noValidate
                className="max-w-[540px] mx-auto px-5 sm:px-6 pt-7 pb-10 space-y-6"
              >
                {/* Contact information */}
                <section>
                  <h2 className="text-[18px] font-bold text-[#202225] mb-3">
                    Contact information
                  </h2>
                  <label className="block text-[14px] font-medium text-[#4B5563] mb-1.5">
                    Email
                  </label>
                  <input
                    type="text"
                    inputMode="email"
                    autoComplete="off"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-[46px] px-3.5 rounded-[9px] border border-[#D8DBE2] focus:border-[#2F63FF] text-[15px] text-[#202225] placeholder-[#9CA3AF] focus:outline-none transition-colors"
                  />
                </section>

                {/* Payment method */}
                <section>
                  <h2 className="text-[18px] font-bold text-[#202225] mb-3">
                    Payment method
                  </h2>

                  <div className="rounded-[12px] border border-[#E5E7EB] p-4 sm:p-5 space-y-4">
                    {/* Card Header */}
                    <div className="flex items-center gap-2.5 text-[15px] font-bold text-[#202225]">
                      <CreditCard className="w-[18px] h-[18px] text-[#202225]" strokeWidth={2.2} />
                      <span>Card</span>
                    </div>

                    {/* Card information */}
                    <div>
                      <label className="block text-[14px] font-medium text-[#4B5563] mb-1.5">
                        Card information
                      </label>
                      <div className="rounded-[9px] border border-[#D8DBE2] overflow-hidden focus-within:border-[#2F63FF] transition-colors">
                        <div className="relative flex items-center border-b border-[#E5E7EB]">
                          <input
                            type="text"
                            autoComplete="off"
                            value={cardNumberInput}
                            onChange={(e) => setCardNumberInput(e.target.value)}
                            placeholder="Card number"
                            aria-label="Card number"
                            className="w-full h-[44px] pl-3.5 pr-[136px] text-[15px] text-[#202225] placeholder-[#9CA3AF] focus:outline-none"
                          />
                          <div className="pointer-events-none absolute right-2.5 flex items-center gap-1">
                            <CheckoutBrandBadge brand="visa" compact />
                            <CheckoutBrandBadge brand="mastercard" compact />
                            <CheckoutBrandBadge brand="amex" compact />
                            <CheckoutBrandBadge brand="discover" compact />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 divide-x divide-[#E5E7EB]">
                          <input
                            type="text"
                            autoComplete="off"
                            value={expiryInput}
                            onChange={(e) => setExpiryInput(e.target.value)}
                            placeholder="MM / YY"
                            aria-label="Expiration date"
                            className="w-full h-[44px] px-3.5 text-[15px] text-[#202225] placeholder-[#9CA3AF] focus:outline-none"
                          />
                          <div className="relative flex items-center">
                            <input
                              type="text"
                              autoComplete="off"
                              value={securityCodeInput}
                              onChange={(e) => setSecurityCodeInput(e.target.value)}
                              placeholder="Security code"
                              aria-label="Security code"
                              className="w-full h-[44px] pl-3.5 pr-10 text-[15px] text-[#202225] placeholder-[#9CA3AF] focus:outline-none"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute right-2.5 inline-flex flex-col items-end text-[#6B7280]"
                            >
                              <CreditCard className="w-[18px] h-[14px]" strokeWidth={1.6} />
                              <span className="text-[7px] font-bold leading-none -mt-[2px]">
                                123
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Name on card */}
                    <div>
                      <label className="block text-[14px] font-medium text-[#4B5563] mb-1.5">
                        Name on card
                      </label>
                      <input
                        type="text"
                        autoComplete="off"
                        value={nameOnCardInput}
                        onChange={(e) => setNameOnCardInput(e.target.value)}
                        placeholder="First and last name"
                        className="w-full h-[44px] px-3.5 rounded-[9px] border border-[#D8DBE2] focus:border-[#2F63FF] text-[15px] text-[#202225] placeholder-[#9CA3AF] focus:outline-none transition-colors"
                      />
                    </div>

                    {/* Billing information */}
                    <div>
                      <label className="block text-[14px] font-medium text-[#4B5563] mb-1.5">
                        Billing information
                      </label>
                      <div className="rounded-[9px] border border-[#D8DBE2] overflow-hidden focus-within:border-[#2F63FF] transition-colors">
                        <div className="relative border-b border-[#E5E7EB]">
                          <select
                            value={billingCountry}
                            onChange={(e) => setBillingCountry(e.target.value)}
                            aria-label="Billing country"
                            className="w-full h-[44px] pl-3.5 pr-10 appearance-none bg-white text-[15px] text-[#202225] focus:outline-none cursor-pointer"
                          >
                            {BILLING_COUNTRIES.map((country) => (
                              <option key={country} value={country}>
                                {country}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5563]" />
                        </div>
                        <input
                          type="text"
                          autoComplete="off"
                          value={postalCodeInput}
                          onChange={(e) => setPostalCodeInput(e.target.value)}
                          placeholder="Postal code"
                          aria-label="Postal code"
                          className="w-full h-[44px] px-3.5 text-[15px] text-[#202225] placeholder-[#9CA3AF] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Save payment details checkbox */}
                    <label className="inline-flex items-center gap-2.5 text-[14px] text-[#393B3D] cursor-pointer select-none pt-0.5">
                      <input
                        type="checkbox"
                        checked={saveDetailsChecked}
                        onChange={(e) => setSaveDetailsChecked(e.target.checked)}
                        className="w-[18px] h-[18px] rounded-[4px] border border-[#D1D5DB] accent-[#2F63FF] cursor-pointer"
                      />
                      <span>Save payment details for future purchases</span>
                    </label>
                  </div>
                </section>

                {/* Legal Agreement Copy */}
                <p className="text-[13px] leading-[1.48] text-[#4B5563] px-1">
                  <strong className="text-[#202225]">
                    I agree that I am purchasing a limited license to access the product governed by
                    the{' '}
                  </strong>
                  <span className="underline">Terms of License</span>. By submitting payment
                  information you agree to <span className="underline">Roblox Terms</span> and{' '}
                  <span className="underline">Privacy Policy</span> including the arbitration clause
                  and revocation policy.{' '}
                  <strong className="text-[#202225]">
                    If you save your payment information, this will be your default purchase method
                    for all future Roblox purchases.
                  </strong>{' '}
                  You can <span className="underline">delete your saved payment information</span>{' '}
                  anytime from the <span className="underline">Billing Settings</span> page. Your
                  payment information will be stored by Stripe, Inc. You agree to Stripe&rsquo;s{' '}
                  <span className="underline">Terms of Use</span> and{' '}
                  <span className="underline">Privacy Policy</span>. EU, UK and EEA residents: you
                  consent to the immediate performance of the contract and acknowledge that you
                  thereby lose your right of withdrawal.
                </p>

                {/* Blue Pay Button */}
                <button
                  type="submit"
                  className="w-full h-[46px] rounded-[8px] bg-[#2F63FF] hover:bg-[#2452E0] active:bg-[#1E46C4] text-white text-[16px] font-bold transition-colors cursor-pointer"
                >
                  Pay
                </button>

                {/* Stripe Footer */}
                <div className="pt-1 flex items-center justify-center gap-3 text-[12.5px] text-[#6B7280]">
                  <span>
                    Powered by <strong className="font-extrabold text-[#4B5563]">stripe</strong>
                  </span>
                  <span className="h-3.5 w-[1px] bg-[#D1D5DB]" aria-hidden="true" />
                  <span>Legal</span>
                  <span>Contact</span>
                </div>
              </form>
            </motion.div>
          )}

          {/* STEPS 3, 4 & 5: Working..., Successfully Purchased, & Black-Outline Warning Over Buy Robux Tab */}
          {(step === 'working' || step === 'success' || step === 'warning') && (
            <motion.div
              key="checkout-post-pay-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label={
                step === 'working'
                  ? 'Processing payment'
                  : step === 'success'
                    ? 'Purchase successful'
                    : 'Purchase security notice'
              }
              className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
                uiStyle === 'glass' ? 'bg-black/35 backdrop-blur-[2px]' : 'bg-black/45'
              }`}
            >
              <AnimatePresence mode="wait">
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
                      <span className="text-[15.5px] font-normal tracking-[-0.005em]">
                        Working...
                      </span>
                    </motion.div>
                  ))}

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
                          onClick={handleSuccessOk}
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
                          onClick={handleSuccessOk}
                          className={`px-1 py-1 text-[14.5px] font-bold tracking-[0.01em] transition-opacity hover:opacity-75 cursor-pointer ${
                            isDark ? 'text-white' : 'text-[#202225]'
                          }`}
                        >
                          OK
                        </button>
                      </div>
                    </motion.div>
                  ))}

                {step === 'warning' && (
                  <motion.div
                    key="quick-pay-warning-notice"
                    initial={{ opacity: 0, scale: 0.94, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 6 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[360px] rounded-[14px] bg-white border border-[#E5E7EB] px-6 py-7 shadow-[0_24px_60px_rgba(0,0,0,0.28)] flex flex-col items-center text-center text-[#111214]"
                  >
                    {/* Pure black outline warning triangle with exclamation mark (no color fill) */}
                    <AlertTriangle
                      className="w-[54px] h-[54px] text-black mb-4"
                      strokeWidth={1.85}
                      fill="none"
                    />

                    <p className="text-[15px] font-semibold leading-snug text-[#111214] mb-5">
                      If this wasn&rsquo;t you making this purchase, check your email
                    </p>

                    <button
                      type="button"
                      onClick={handleWarningDone}
                      className="w-full h-[42px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] active:bg-[#193FC0] text-white text-[15px] font-bold transition-colors cursor-pointer"
                    >
                      Okay!
                    </button>

                    <p className="mt-3 text-[12.5px] text-[#606266]">
                      email could be found in spam.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  );
}

export interface ChatFriendEntry {
  id: string;
  displayName: string;
  username: string;
  avatarUrl?: string;
  avatarColor?: string;
}

export function ChatDrawer({
  threads,
  friends = [],
  colorTheme = 'light',
  forceMobile = false,
  onSendMessage,
}: {
  threads: ChatThread[];
  friends?: ChatFriendEntry[];
  colorTheme?: 'light' | 'dark';
  forceMobile?: boolean;
  onSendMessage: (threadId: string, text: string, friend?: ChatFriendEntry) => void;
}) {
  const [listOpen, setListOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [openFriendId, setOpenFriendId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const isDark = colorTheme === 'dark';

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const visibleFriends = friends.filter((f) => {
    if (!normalizedSearch) return true;
    return (
      f.displayName.toLowerCase().includes(normalizedSearch) ||
      f.username.toLowerCase().includes(normalizedSearch)
    );
  });

  const openFriend = friends.find((f) => f.id === openFriendId) ?? null;

  const getThreadForFriend = (friend: ChatFriendEntry): ChatThread | undefined => {
    const byId = threads.find((t) => t.id === `friend-${friend.id}`);
    if (byId) return byId;
    return threads.find(
      (t) =>
        t.username.toLowerCase() === friend.username.toLowerCase() ||
        t.username.toLowerCase() === friend.displayName.toLowerCase()
    );
  };

  const activeThread = openFriend ? getThreadForFriend(openFriend) : undefined;
  const activeMessages = activeThread?.messages ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !openFriend) return;
    onSendMessage(`friend-${openFriend.id}`, draft.trim(), openFriend);
    setDraft('');
  };

  const nowTime = (() => {
    const d = new Date();
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  })();

  const renderFriendAvatar = (friend: ChatFriendEntry, sizePx: number) => {
    if (friend.avatarUrl) {
      return (
        <img
          src={friend.avatarUrl}
          alt={friend.displayName}
          draggable={false}
          style={{ width: sizePx, height: sizePx }}
          className="rounded-full object-cover shrink-0 bg-[#E5E7EB] border border-black/5 select-none"
        />
      );
    }
    return (
      <div
        style={{
          width: sizePx,
          height: sizePx,
          backgroundColor: friend.avatarColor || '#DCE8DF',
        }}
        className="rounded-full flex items-center justify-center font-bold text-[#202225] shrink-0 text-[13px]"
      >
        {(friend.displayName || friend.username || '?')[0].toUpperCase()}
      </div>
    );
  };

  return (
    <div
      className={`fixed bottom-0 z-40 select-none flex items-end gap-2.5 ${
        forceMobile ? 'right-2' : 'right-2 sm:right-4'
      }`}
    >
      {/* Side-by-Side Friend Conversation Window (opens to the left of Chat list) */}
      <AnimatePresence>
        {openFriend && (
          <motion.div
            key={`chat-convo-${openFriend.id}`}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className={`${
              forceMobile ? 'w-[240px]' : 'w-[260px] sm:w-[292px]'
            } rounded-t-[14px] border border-b-0 shadow-[0_6px_28px_rgba(0,0,0,0.16)] overflow-hidden flex flex-col ${
              isDark
                ? 'bg-[#171B24] border-[#2A3142] text-white'
                : 'bg-white border-[#E5E7EB] text-[#202225]'
            }`}
          >
            {/* Conversation Header */}
            <div
              className={`h-[48px] px-3 flex items-center justify-between gap-2 border-b shrink-0 ${
                isDark ? 'border-[#2A3142] bg-[#1C212C]' : 'border-[#E5E7EB] bg-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {renderFriendAvatar(openFriend, 30)}
                <span className="text-[14.5px] font-extrabold truncate">
                  {openFriend.displayName}
                </span>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  aria-label="Conversation settings"
                  className={`p-1.5 rounded-[7px] transition-colors cursor-pointer ${
                    isDark ? 'hover:bg-[#2A3142] text-[#D1D5DB]' : 'hover:bg-[#F2F4F5] text-[#232527]'
                  }`}
                >
                  <img
                    src="/assets/ui/icon-gear.png"
                    alt=""
                    draggable={false}
                    className={`w-[18px] h-[18px] object-contain ${isDark ? 'brightness-0 invert' : ''}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setOpenFriendId(null)}
                  aria-label="Close chat"
                  className={`p-1.5 rounded-[7px] transition-colors cursor-pointer ${
                    isDark ? 'hover:bg-[#2A3142] text-[#D1D5DB]' : 'hover:bg-[#F2F4F5] text-[#232527]'
                  }`}
                >
                  <X className="w-[18px] h-[18px]" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Conversation Body */}
            <div className="h-[270px] overflow-y-auto px-3.5 py-3 flex flex-col">
              {/* Friend Profile Header Card */}
              <div className="flex items-center gap-2.5 mb-2.5">
                {renderFriendAvatar(openFriend, 38)}
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold truncate">{openFriend.displayName}</div>
                  <div
                    className={`text-[12.5px] truncate ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                    }`}
                  >
                    @{openFriend.username}
                  </div>
                </div>
              </div>

              <div className="text-[14.5px] font-extrabold leading-snug mb-1.5">
                First conversation with {openFriend.displayName}
              </div>
              <p
                className={`text-[12.5px] leading-[1.42] mb-4 ${
                  isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'
                }`}
              >
                Be careful when you chat with strangers. Don&apos;t share personal info or move to
                another chat app. You can block or report anyone from their profile.
              </p>

              <div
                className={`text-center text-[11px] font-semibold mb-3 tabular-nums ${
                  isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                }`}
              >
                {activeMessages[0]?.time ?? nowTime}
              </div>

              {/* Messages */}
              {activeMessages.length > 0 && (
                <div className="space-y-2 mt-1">
                  {activeMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] px-3 py-1.5 rounded-[12px] text-[12.5px] leading-snug break-words ${
                          msg.sender === 'me'
                            ? 'bg-[#335FFF] text-white'
                            : isDark
                              ? 'bg-[#252D3F] text-[#F3F4F6]'
                              : 'bg-[#F0F1F4] text-[#232527]'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeMessages.length === 0 && (
                <p
                  className={`mt-auto pt-4 text-center text-[11.5px] font-semibold leading-[1.38] ${
                    isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                  }`}
                >
                  If {openFriend.displayName} is someone you know and trust, add them as a Trusted
                  Friend to begin chatting.
                </p>
              )}
            </div>

            {/* Compose Input */}
            <form onSubmit={handleSubmit} className="px-3 pb-3 pt-1.5 shrink-0">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Send a message"
                aria-label={`Send a message to ${openFriend.displayName}`}
                className={`w-full h-[38px] px-4 rounded-full border text-[13px] focus:outline-none transition-colors ${
                  isDark
                    ? 'bg-[#11141B] border-[#31384A] text-white placeholder-[#9CA3AF] focus:border-[#335FFF]'
                    : 'bg-white border-[#D7DAE0] text-[#202225] placeholder-[#8E939D] focus:border-[#335FFF]'
                }`}
              />
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat List Panel */}
      <div
        className={`${
          forceMobile ? 'w-[228px]' : 'w-[244px] sm:w-[292px]'
        } rblx-mali-modal border border-b-0 rounded-t-[14px] shadow-[0_-2px_18px_rgba(0,0,0,0.12)] overflow-hidden ${
          isDark
            ? 'bg-[#171B24] border-[#2A3142]'
            : 'bg-white border-[#E2E3E8]'
        }`}
      >
        <div
          onClick={() => setListOpen((v) => !v)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setListOpen((v) => !v);
            }
          }}
          className={`h-[44px] px-4 flex items-center justify-between cursor-pointer transition-colors ${
            isDark ? 'hover:bg-[#1E2330]' : 'hover:bg-[#F7F7F8]'
          }`}
        >
          <span className={`text-[15px] font-extrabold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
            Chat
          </span>
          <span className={`flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-[#232527]'}`}>
            <img
              src="/assets/ui/icon-chat-compose.png"
              alt=""
              className={`w-[18px] h-[18px] object-contain select-none ${
                isDark ? 'brightness-0 invert' : ''
              }`}
              draggable={false}
            />
          </span>
        </div>

        <AnimatePresence>
          {listOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              {/* Search for friends */}
              <div className="px-3 pb-2.5 pt-0.5">
                <div
                  className={`flex items-center gap-2 h-[36px] px-3 rounded-[9px] border ${
                    isDark
                      ? 'bg-[#11141B] border-[#31384A]'
                      : 'bg-white border-[#AEB4BE]'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`w-[16px] h-[16px] shrink-0 ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#393B3D]'
                    }`}
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for friends"
                    aria-label="Search for friends"
                    className={`w-full bg-transparent text-[13.5px] focus:outline-none ${
                      isDark
                        ? 'text-white placeholder-[#9CA3AF]'
                        : 'text-[#202225] placeholder-[#75777A]'
                    }`}
                  />
                </div>
              </div>

              {/* Friends List */}
              <div className="max-h-[290px] overflow-y-auto px-1.5 pb-2">
                {visibleFriends.length === 0 ? (
                  <div
                    className={`px-3 py-6 text-center text-[13px] ${
                      isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                    }`}
                  >
                    {friends.length === 0
                      ? 'No friends added yet.'
                      : 'No matching friends found.'}
                  </div>
                ) : (
                  visibleFriends.map((friend) => {
                    const thread = getThreadForFriend(friend);
                    const lastMsg = thread?.messages[thread.messages.length - 1];
                    const selected = openFriendId === friend.id;
                    return (
                      <button
                        key={friend.id}
                        type="button"
                        onClick={() => setOpenFriendId(friend.id)}
                        className={`w-full px-2.5 py-2 rounded-[9px] flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                          selected
                            ? isDark
                              ? 'bg-[#222836]'
                              : 'bg-[#F0F1F4]'
                            : isDark
                              ? 'hover:bg-[#1E2330]'
                              : 'hover:bg-[#F5F6F8]'
                        }`}
                      >
                        {renderFriendAvatar(friend, 38)}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[14px] font-medium truncate ${
                                isDark ? 'text-white' : 'text-[#202225]'
                              }`}
                            >
                              {friend.displayName}
                            </span>
                            <span
                              className={`text-[11.5px] shrink-0 tabular-nums ${
                                isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                              }`}
                            >
                              {lastMsg?.time ?? nowTime}
                            </span>
                          </div>
                          {lastMsg && (
                            <div
                              className={`text-[12.5px] truncate mt-0.5 ${
                                isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                              }`}
                            >
                              {lastMsg.text}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
