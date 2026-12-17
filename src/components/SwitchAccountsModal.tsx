import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, GripHorizontal, Plus, X } from 'lucide-react';
import { RobloxPlusHexIcon, UserAvatar, VerifiedBadgeIcon } from './RobloxIcons';

export interface SavedRobloxAccount {
  id: string;
  displayName: string;
  username: string;
  avatarUrl: string;
  hasVerifiedBadge: boolean;
  hasRobloxPlus: boolean;
}

interface SwitchAccountsModalProps {
  open: boolean;
  accounts: SavedRobloxAccount[];
  activeAccountId: string;
  onClose: () => void;
  onSelectAccount: (accountId: string) => void;
  onAddAccount: (usernameOrId: string) => Promise<{ ok: boolean; error?: string }>;
}

export function SwitchAccountsModal({
  open,
  accounts,
  activeAccountId,
  onClose,
  onSelectAccount,
  onAddAccount,
}: SwitchAccountsModalProps) {
  const [addWindowOpen, setAddWindowOpen] = useState(false);
  const [addInput, setAddInput] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const [dragPos, setDragPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') return { x: 80, y: 140 };
    return {
      x: Math.max(16, Math.round(window.innerWidth / 2 - 148)),
      y: Math.max(60, Math.round(window.innerHeight / 2 - 110)),
    };
  });

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const addInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setAddWindowOpen(false);
      setAddInput('');
      setAddError(null);
      setAdding(false);
    }
  }, [open]);

  useEffect(() => {
    if (addWindowOpen) {
      setDragPos({
        x: Math.max(16, Math.round(window.innerWidth / 2 - 148)),
        y: Math.max(60, Math.round(window.innerHeight / 2 - 90)),
      });
      const t = window.setTimeout(() => addInputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [addWindowOpen]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const maxX = Math.max(16, window.innerWidth - 312);
      const maxY = Math.max(16, window.innerHeight - 180);
      setDragPos({
        x: Math.min(maxX, Math.max(12, drag.origX + dx)),
        y: Math.min(maxY, Math.max(12, drag.origY + dy)),
      });
    };

    const handlePointerUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adding) return;
    const clean = addInput.replace(/^@/, '').trim();
    if (!clean) {
      setAddError('Enter a Roblox username.');
      return;
    }
    setAddError(null);
    setAdding(true);
    const res = await onAddAccount(clean);
    setAdding(false);
    if (!res.ok) {
      setAddError(res.error || 'Could not find Roblox user.');
      return;
    }
    setAddInput('');
    setAddWindowOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="switch-accounts-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] bg-black/45 backdrop-blur-[1.5px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Switch Accounts"
        >
          {/* Main Light-Theme Switch Accounts Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-[16px] bg-white border border-[#E5E7EB] text-[#202225] shadow-[0_24px_60px_rgba(0,0,0,0.22)] overflow-hidden"
          >
            {/* Header */}
            <div className="relative px-4 py-3.5 border-b border-[#E5E7EB] flex items-center justify-center">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Switch Accounts"
                className="absolute left-3.5 w-[30px] h-[30px] rounded-[8px] flex items-center justify-center text-[#4B5563] hover:text-[#111213] hover:bg-[#f2f3f5] transition-colors cursor-pointer"
              >
                <X className="w-[19px] h-[19px]" strokeWidth={2} />
              </button>
              <h2 className="text-[17px] font-bold tracking-[-0.015em] text-[#202225]">
                Switch Accounts
              </h2>
            </div>

            {/* Accounts List */}
            <div className="px-4 py-3 space-y-1 max-h-[340px] overflow-y-auto">
              {accounts.map((acc) => {
                const isActive = acc.id === activeAccountId;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      onSelectAccount(acc.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 px-2 py-2.5 rounded-[12px] hover:bg-[#f4f5f7] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <UserAvatar size={46} src={acc.avatarUrl} alt={acc.displayName} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="text-[15px] font-bold text-[#202225] truncate">
                            {acc.displayName}
                          </span>
                          {acc.hasVerifiedBadge && (
                            <VerifiedBadgeIcon className="w-[16px] h-[16px]" />
                          )}
                          {acc.hasRobloxPlus && (
                            <RobloxPlusHexIcon className="w-[16px] h-[16px]" />
                          )}
                        </div>
                        <div className="text-[13.5px] text-[#606266] truncate">
                          @{acc.username}
                        </div>
                      </div>
                    </div>

                    {isActive && (
                      <span
                        aria-label="Active account"
                        className="w-[26px] h-[26px] rounded-full border-[1.75px] border-[#16A34A] flex items-center justify-center text-[#16A34A] shrink-0"
                      >
                        <Check className="w-[15px] h-[15px]" strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Add Account Row */}
              <button
                type="button"
                onClick={() => {
                  setAddError(null);
                  setAddWindowOpen(true);
                }}
                className="w-full flex items-center gap-3.5 px-2 py-2.5 rounded-[12px] hover:bg-[#f4f5f7] transition-colors text-left cursor-pointer"
              >
                <span className="w-[46px] h-[46px] rounded-full bg-[#E5E7EB] text-[#6B7280] flex items-center justify-center shrink-0">
                  <Plus className="w-[22px] h-[22px]" strokeWidth={2} />
                </span>
                <span className="text-[15px] font-bold text-[#202225]">Add Account</span>
              </button>
            </div>
          </motion.div>

          {/* Small Draggable Add Account Floating Window */}
          {addWindowOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ left: dragPos.x, top: dragPos.y }}
              className="fixed z-[110] w-[296px] rounded-[14px] bg-white border border-[#DCDFE6] shadow-[0_18px_46px_rgba(0,0,0,0.28)] text-[#202225] overflow-hidden"
            >
              {/* Draggable Handle Header */}
              <div
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).closest('button')) return;
                  dragRef.current = {
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: dragPos.x,
                    origY: dragPos.y,
                  };
                }}
                className="px-3.5 py-2.5 bg-[#F7F8FA] border-b border-[#E5E7EB] flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none"
              >
                <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-[#202225]">
                  <GripHorizontal className="w-4 h-4 text-[#9CA3AF]" />
                  <span>Add Account</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAddWindowOpen(false)}
                  aria-label="Close Add Account"
                  className="w-[24px] h-[24px] rounded-[6px] flex items-center justify-center text-[#606266] hover:text-[#111213] hover:bg-[#E5E7EB]/60 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2.2} />
                </button>
              </div>

              <form onSubmit={handleSubmitAdd} className="p-3.5 space-y-2.5">
                <input
                  ref={addInputRef}
                  type="text"
                  value={addInput}
                  disabled={adding}
                  onChange={(e) => {
                    setAddInput(e.target.value);
                    if (addError) setAddError(null);
                  }}
                  placeholder="Roblox username or ID"
                  aria-label="Roblox username or ID"
                  className="w-full h-[38px] px-3 rounded-[9px] bg-[#F4F5F7] border border-[#DCDFE6] focus:border-[#2558FF] text-[13.5px] text-[#202225] placeholder-[#6B7280] focus:outline-none"
                />

                {addError && (
                  <p className="text-[11.5px] text-[#DC2626] font-medium">{addError}</p>
                )}

                <button
                  type="submit"
                  disabled={adding}
                  className="w-full h-[36px] rounded-[9px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[13.5px] font-bold transition-colors cursor-pointer disabled:opacity-70"
                >
                  {adding ? 'Adding...' : 'Add'}
                </button>
              </form>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
