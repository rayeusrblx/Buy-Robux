import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Send as SendPlaneIcon, ChevronDown, Monitor, Smartphone } from 'lucide-react';
import { ChatThread, FriendRequest, MembershipPlan, RobuxPackage } from '../data/plans';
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
            className={`rounded-[14px] border shadow-2xl w-full max-w-[440px] overflow-hidden ${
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
            <RobloxPlusHexIcon className="w-6 h-6 text-[#335FFF]" />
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
  | null;

export function InfoModal({
  mode,
  displayName = 'flanguh',
  avatarUrl = '/assets/ui/flanguh-pfp.png',
  colorTheme = 'light',
  onClose,
  onSubscribePlus,
  onLogoutConfirm,
}: {
  mode: InfoModalMode;
  displayName?: string;
  avatarUrl?: string;
  colorTheme?: 'light' | 'dark';
  onClose: () => void;
  onSubscribePlus: () => void;
  onLogoutConfirm?: () => void;
}) {
  const [currency, setCurrency] = useState('GBP (£)');
  const isDark = colorTheme === 'dark';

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
            <AdoptMeIconTile />
            <div>
              <div className={`text-[14px] font-bold ${isDark ? 'text-white' : 'text-[#202225]'}`}>
                [🍪] Adopt Me!
              </div>
              <div className="text-[12.5px] font-semibold text-[#335FFF]">+1 Pet Pen Slot</div>
              <div className={`text-[11.5px] mt-0.5 ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                Included automatically with an active Roblox Plus membership
              </div>
            </div>
          </div>
          <p className={`text-[13px] leading-relaxed ${isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'}`}>
            Subscribe to any Roblox Plus tier to unlock this personalized bonus item directly in
            Adopt Me! on your next join.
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
    </ModalBackdrop>
  );
}

export function BuyRobuxPackageModal({
  pkg,
  colorTheme = 'light',
  onClose,
  onConfirm,
}: {
  pkg: RobuxPackage | null;
  colorTheme?: 'light' | 'dark';
  onClose: () => void;
  onConfirm: (pkg: RobuxPackage) => void;
}) {
  const isDark = colorTheme === 'dark';

  return (
    <ModalBackdrop open={Boolean(pkg)} onClose={onClose} title="Buy Robux" colorTheme={colorTheme}>
      {pkg && (
        <div className="space-y-4 text-[13px]">
          <div
            className={`flex items-center justify-between p-3.5 rounded-[10px] border ${
              isDark ? 'bg-[#11141B] border-[#262B38]' : 'bg-[#f7f7f8] border-[#e6e7ec]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <RobuxCoinIcon className="w-6 h-6" />
              <div>
                <div
                  className={`font-['Montserrat',sans-serif] text-[17px] font-bold ${
                    isDark ? 'text-white' : 'text-[#202225]'
                  }`}
                >
                  {pkg.amount.toLocaleString()} Robux
                </div>
                <div className={`text-[12px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'}`}>
                  Includes {pkg.bonusText} bonus
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11.5px] text-[#6b6e75] line-through tabular-nums">
                {pkg.originalAmount.toLocaleString()}
              </div>
              <div className={`text-[15px] font-bold tabular-nums ${isDark ? 'text-white' : 'text-[#202225]'}`}>
                {pkg.price}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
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
              onClick={() => onConfirm(pkg)}
              className="px-4 py-2 bg-[#3a65ff] hover:bg-[#2c54e6] text-white text-[12.5px] font-bold rounded-[8px] cursor-pointer"
            >
              Pay {pkg.price}
            </button>
          </div>
        </div>
      )}
    </ModalBackdrop>
  );
}

export function ChatDrawer({
  threads,
  colorTheme = 'light',
  onSendMessage,
}: {
  threads: ChatThread[];
  colorTheme?: 'light' | 'dark';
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
    <div className="fixed bottom-0 right-4 z-40 w-[300px] select-none">
      {/* Collapsed / Header Bar */}
      <div
        className={`border border-b-0 rounded-t-[8px] shadow-[0_-2px_10px_rgba(0,0,0,0.08)] ${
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
                  isDark ? 'invert brightness-200' : ''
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
