import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, MoreHorizontal, X } from 'lucide-react';
import { ProfilePresenceStatus } from '../data/themes';
import { RobloxPlusHexIcon, UserAvatar, VerifiedBadgeIcon } from './RobloxIcons';
import { RobloxFooter } from './RobuxPackagesAndFaq';

export interface RobloxWearingItem {
  id: number;
  name: string;
  assetType: string;
  imageUrl: string | null;
}

export interface RobloxProfileData {
  id: number;
  username: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  description: string;
  created: string | null;
  avatarUrl: string | null;
  fullAvatarUrl: string | null;
  friendsCount: number;
  followersCount: number;
  followingCount: number;
  currentlyWearing: RobloxWearingItem[];
}

export function ProfilePresenceIcon({
  status,
  size = 'md',
}: {
  status: ProfilePresenceStatus;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim =
    size === 'lg'
      ? 'w-[28px] h-[28px]'
      : size === 'sm'
        ? 'w-[20px] h-[20px]'
        : 'w-[24px] h-[24px]';

  if (status === 'in-game') {
    return (
      <span
        aria-label="In Game"
        className={`${dim} rounded-full bg-[#02B757] flex items-center justify-center shrink-0`}
      >
        <svg
          viewBox="0 0 24 24"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <path
            d="M8.0 6.8H16.0L19.6 9.6V15.4C19.6 16.4 18.6 16.9 17.7 16.3C16.1 15.2 14.1 14.6 12.0 14.6C9.9 14.6 7.9 15.2 6.3 16.3C5.4 16.9 4.4 16.4 4.4 15.4V9.6L8.0 6.8Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M6.8 11.4H10.2M8.5 9.7V13.1"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.75"
            strokeLinecap="square"
          />
          <circle cx="14.2" cy="10.4" r="1.05" fill="#FFFFFF" />
          <circle cx="16.2" cy="12.3" r="1.05" fill="#FFFFFF" />
        </svg>
      </span>
    );
  }

  if (status === 'studio') {
    return (
      <span
        aria-label="Studio"
        className={`${dim} rounded-full bg-[#F57C00] overflow-hidden flex items-center justify-center shrink-0`}
      >
        <img
          src="/assets/aistudio/IMG_20261220_212703_8eb8b745.jpg"
          alt="Studio"
          draggable={false}
          className="w-full h-full object-cover object-[48.4%_49.6%] scale-[1.09] select-none"
        />
      </span>
    );
  }

  return (
    <span
      aria-label="Online"
      className={`${dim} rounded-full bg-[#00A2FF] flex items-center justify-center shrink-0`}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="7.4"
          r="3.05"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.95"
        />
        <path
          d="M8.6 13.8H15.4C16.2 13.8 16.9 14.3 17.2 15.1L17.9 16.9C18.2 17.7 17.7 18.5 16.9 18.8C15.3 19.4 13.7 19.7 12 19.7C10.3 19.7 8.7 19.4 7.1 18.8C6.3 18.5 5.8 17.7 6.1 16.9L6.8 15.1C7.1 14.3 7.8 13.8 8.6 13.8Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.95"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function formatJoinDate(iso: string | null): string {
  if (!iso) return 'Unknown';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatCompactCount(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n >= 1_000_000_000) {
    return `${(Math.floor((n / 1_000_000_000) * 10) / 10).toString().replace(/\.0$/, '')}B`;
  }
  if (n >= 1_000_000) {
    return `${(Math.floor((n / 1_000_000) * 10) / 10).toString().replace(/\.0$/, '')}M`;
  }
  if (n >= 1_000) {
    return `${(Math.floor((n / 1_000) * 10) / 10).toString().replace(/\.0$/, '')}K`;
  }
  return n.toLocaleString();
}

interface ProfileViewProps {
  displayName: string;
  username: string;
  avatarUrl: string;
  verifiedBadge: boolean;
  robloxPlusBadge: boolean;
  presenceStatus: ProfilePresenceStatus;
  bioOverride: string | null;
  onSaveBio: (nextBio: string) => void;
  colorTheme: 'light' | 'dark';
  onFooterLinkClick?: (label: string) => void;
}

export function ProfileView({
  displayName,
  username,
  avatarUrl,
  verifiedBadge,
  robloxPlusBadge,
  presenceStatus,
  bioOverride,
  onSaveBio,
  colorTheme,
  onFooterLinkClick,
}: ProfileViewProps) {
  const [profileData, setProfileData] = useState<RobloxProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [is3D, setIs3D] = useState<boolean>(false);
  const [aboutModalOpen, setAboutModalOpen] = useState<boolean>(false);
  const [editBioOpen, setEditBioOpen] = useState<boolean>(false);
  const [draftBio, setDraftBio] = useState<string>('');

  const isDark = colorTheme === 'dark';

  useEffect(() => {
    const clean = username.replace(/^@/, '').trim();
    if (!clean) return;
    let cancelled = false;
    setLoading(true);

    fetch(`/api/roblox/profile?query=${encodeURIComponent(clean)}`)
      .then((r) => (r.ok ? (r.json() as Promise<RobloxProfileData>) : null))
      .then((data) => {
        if (cancelled) return;
        setProfileData(data);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setProfileData(null);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  const effectiveBio =
    bioOverride !== null
      ? bioOverride.trim()
      : (profileData?.description ?? '').trim();
  const displayBioText = effectiveBio || 'No bio yet';
  const resolvedAvatar = avatarUrl || profileData?.avatarUrl || '/assets/ui/flanguh-pfp.png';
  const resolvedFullAvatar = profileData?.fullAvatarUrl || resolvedAvatar;
  const friendsCount = profileData?.friendsCount ?? 0;
  const followersCount = profileData?.followersCount ?? 0;
  const followingCount = profileData?.followingCount ?? 0;
  const wearingItems = profileData?.currentlyWearing ?? [];
  const joinDateLabel = formatJoinDate(profileData?.created ?? null);

  const openEditBio = () => {
    setDraftBio(effectiveBio);
    setEditBioOpen(true);
  };

  return (
    <div className="min-h-full flex flex-col">
      <div className="max-w-[940px] w-full mx-auto px-4 sm:px-6 pt-5 pb-8 flex-1">
        {/* Top Banner + Overlapping Avatar */}
        <div className="relative">
          <div
            className={`relative w-full h-[250px] sm:h-[290px] rounded-[14px] overflow-hidden flex items-center justify-center ${
              isDark
                ? 'bg-gradient-to-b from-[#2A3140] to-[#1D2330]'
                : 'bg-gradient-to-b from-[#CFD5DE] to-[#BFC6D1]'
            }`}
          >
            {loading && !profileData?.fullAvatarUrl ? (
              <div
                className={`w-[120px] h-[180px] rounded-[16px] animate-pulse ${
                  isDark ? 'bg-white/10' : 'bg-white/35'
                }`}
              />
            ) : (
              <img
                src={resolvedFullAvatar}
                alt={`${displayName} avatar`}
                draggable={false}
                className={`h-[88%] w-auto max-w-[92%] object-contain select-none transition-transform duration-500 ${
                  is3D ? 'scale-105 rotate-2' : ''
                }`}
              />
            )}

            {/* 3D Toggle Button Top-Right */}
            <button
              type="button"
              onClick={() => setIs3D((v) => !v)}
              className={`absolute top-4 right-4 min-w-[50px] h-[44px] px-3 rounded-[8px] text-[15px] font-bold transition-colors cursor-pointer ${
                is3D
                  ? 'bg-[#2558FF] text-white'
                  : isDark
                    ? 'bg-[#384152]/90 hover:bg-[#465166] text-white'
                    : 'bg-[#BEC4CF]/85 hover:bg-[#B2B9C5] text-[#202225]'
              }`}
            >
              3D
            </button>
          </div>

          {/* Avatar Row Overlapping Bottom Left */}
          <div className="flex items-start gap-3.5 px-1 -mt-[42px] relative z-10">
            <div className="relative shrink-0">
              <div
                className={`rounded-full p-[3px] ${
                  isDark ? 'bg-[#0E1117]' : 'bg-[var(--rblx-page-bg)]'
                }`}
              >
                <UserAvatar size={96} src={resolvedAvatar} alt={displayName} />
              </div>

              {/* Presence Status Dot (Online = blue person, In Game = green controller, Studio = orange wrench) */}
              <div
                className={`absolute bottom-[3px] right-[3px] rounded-full p-[2px] ${
                  isDark ? 'bg-[#0E1117]' : 'bg-[var(--rblx-page-bg)]'
                }`}
              >
                <ProfilePresenceIcon status={presenceStatus} size="md" />
              </div>
            </div>

            <div className="min-w-0 pt-[48px]">
              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                <h1
                  className={`text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.02em] truncate ${
                    isDark ? 'text-white' : 'text-[#202225]'
                  }`}
                >
                  {displayName}
                </h1>
                {verifiedBadge && <VerifiedBadgeIcon className="w-[22px] h-[22px]" />}
                {robloxPlusBadge && (
                  <RobloxPlusHexIcon
                    className={`w-[22px] h-[22px] ${isDark ? 'brightness-0 invert' : ''}`}
                  />
                )}
              </div>
              <div
                className={`text-[14px] leading-snug truncate ${
                  isDark ? 'text-[#9CA3AF]' : 'text-[#4B5563]'
                }`}
              >
                @{username}
              </div>
            </div>
          </div>
        </div>

        {/* Friends / Followers / Following Pill Counters */}
        <div className="mt-4 flex items-center gap-2.5 flex-wrap">
          {[
            { label: `${formatCompactCount(friendsCount)} Friends`, full: `${friendsCount.toLocaleString()} Friends` },
            { label: `${formatCompactCount(followersCount)} Followers`, full: `${followersCount.toLocaleString()} Followers` },
            { label: `${formatCompactCount(followingCount)} Following`, full: `${followingCount.toLocaleString()} Following` },
          ].map((stat) => (
            <span
              key={stat.label}
              title={stat.full}
              className={`px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold tabular-nums ${
                isDark
                  ? 'bg-[#1D2330] text-[#D1D5DB]'
                  : 'bg-[#F0F1F4] text-[#606266]'
              }`}
            >
              {stat.label}
            </span>
          ))}
        </div>

        {/* Bio + more */}
        <div className="mt-4">
          <p
            className={`text-[14.5px] leading-[1.45] whitespace-pre-wrap break-words ${
              isDark ? 'text-[#D1D5DB]' : 'text-[#393B3D]'
            }`}
          >
            {displayBioText}
          </p>
          <button
            type="button"
            onClick={() => setAboutModalOpen(true)}
            className={`mt-1 text-[14px] underline underline-offset-2 cursor-pointer transition-colors ${
              isDark
                ? 'text-[#9CA3AF] hover:text-white'
                : 'text-[#4B5563] hover:text-[#111213]'
            }`}
          >
            more
          </button>
        </div>

        {/* Action Buttons Row: Edit profile | Edit avatar | ... */}
        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAboutModalOpen(true)}
            className={`flex-1 h-[42px] rounded-[8px] text-[14.5px] font-bold transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#232938] hover:bg-[#2E364A] text-white'
                : 'bg-[#E5E7EB] hover:bg-[#D7DAE0] text-[#202225]'
            }`}
          >
            Edit profile
          </button>

          <button
            type="button"
            onClick={() => setIs3D((v) => !v)}
            className={`flex-1 h-[42px] rounded-[8px] text-[14.5px] font-bold transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#232938] hover:bg-[#2E364A] text-white'
                : 'bg-[#E5E7EB] hover:bg-[#D7DAE0] text-[#202225]'
            }`}
          >
            Edit avatar
          </button>

          <button
            type="button"
            onClick={() => setAboutModalOpen(true)}
            aria-label="More profile options"
            className={`w-[44px] h-[42px] rounded-[8px] flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#232938] hover:bg-[#2E364A] text-white'
                : 'bg-[#E5E7EB] hover:bg-[#D7DAE0] text-[#202225]'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Currently Wearing Section (Real Roblox Account Items) */}
        <section aria-labelledby="currently-wearing-heading" className="mt-8">
          <h2
            id="currently-wearing-heading"
            className={`text-[20px] font-extrabold tracking-[-0.015em] mb-3.5 ${
              isDark ? 'text-white' : 'text-[#202225]'
            }`}
          >
            Currently Wearing
          </h2>

          {loading ? (
            <div className="flex gap-3.5 overflow-x-auto pb-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-[152px] sm:w-[172px] shrink-0 animate-pulse">
                  <div
                    className={`aspect-square w-full rounded-[10px] ${
                      isDark ? 'bg-[#1B202C]' : 'bg-[#E6E8ED]'
                    }`}
                  />
                  <div
                    className={`mt-2 h-4 w-24 rounded ${
                      isDark ? 'bg-[#1B202C]' : 'bg-[#E6E8ED]'
                    }`}
                  />
                </div>
              ))}
            </div>
          ) : wearingItems.length === 0 ? (
            <div
              className={`rounded-[12px] border px-4 py-6 text-[13.5px] ${
                isDark
                  ? 'bg-[#171B24] border-[#262B38] text-[#9CA3AF]'
                  : 'bg-[#F7F7F8] border-[#E5E7EB] text-[#606266]'
              }`}
            >
              No currently wearing items found for @{username}.
            </div>
          ) : (
            <div className="flex gap-3.5 overflow-x-auto pb-2 scroll-smooth [&::-webkit-scrollbar]:h-[6px] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#CBD5E1]">
              {wearingItems.map((item) => (
                <div
                  key={item.id}
                  className="w-[156px] sm:w-[178px] shrink-0"
                >
                  <div
                    className={`aspect-square w-full rounded-[10px] overflow-hidden flex items-center justify-center p-2 ${
                      isDark ? 'bg-[#1F2533]' : 'bg-[#D5D7DD]'
                    }`}
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        draggable={false}
                        className="w-full h-full object-contain select-none"
                      />
                    ) : (
                      <span
                        className={`text-[12px] font-semibold text-center px-2 ${
                          isDark ? 'text-[#9CA3AF]' : 'text-[#4B5563]'
                        }`}
                      >
                        {item.assetType}
                      </span>
                    )}
                  </div>
                  <div
                    className={`mt-2 text-[14px] font-bold leading-tight truncate ${
                      isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
                    }`}
                    title={item.name}
                  >
                    {item.name}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Footer matching Roblox profile bottom */}
      <RobloxFooter colorTheme={colorTheme} onFooterLinkClick={onFooterLinkClick} />

      {/* About @username Modal (Attachment 3) */}
      <AnimatePresence>
        {aboutModalOpen && (
          <motion.div
            key="about-profile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => {
              if (!editBioOpen) setAboutModalOpen(false);
            }}
            role="dialog"
            aria-modal="true"
            aria-label={`About @${username}`}
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[540px] rounded-[20px] bg-white text-[#202225] shadow-[0_24px_60px_rgba(0,0,0,0.3)] px-7 py-6"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-[#202225]">
                  About @{username}
                </h2>
                <button
                  type="button"
                  onClick={() => setAboutModalOpen(false)}
                  aria-label="Close"
                  className="p-1.5 -mr-1.5 -mt-1 rounded-[8px] text-[#393B3D] hover:bg-[#f2f4f5] transition-colors cursor-pointer"
                >
                  <X className="w-[22px] h-[22px]" strokeWidth={1.8} />
                </button>
              </div>

              {/* Bio + Edit bio link */}
              <div className="mb-6">
                <p className="text-[15.5px] leading-[1.45] text-[#202225] whitespace-pre-wrap break-words">
                  {displayBioText}
                </p>
                <button
                  type="button"
                  onClick={openEditBio}
                  className="mt-1.5 text-[15px] text-[#4B5563] underline underline-offset-2 hover:text-[#111213] cursor-pointer"
                >
                  Edit bio
                </button>
              </div>

              {/* Social links */}
              <div className="mb-6">
                <h3 className="text-[18px] font-extrabold text-[#202225] mb-1.5">
                  Social links
                </h3>
                <p className="text-[15px] text-[#393B3D]">No social links yet</p>
              </div>

              {/* Previous names */}
              <div className="mb-6">
                <h3 className="text-[18px] font-extrabold text-[#202225] mb-1.5">
                  Previous names
                </h3>
                <p className="text-[15px] text-[#393B3D]">No previous names</p>
              </div>

              {/* Statistics */}
              <div>
                <h3 className="text-[18px] font-extrabold text-[#202225] mb-1.5">
                  Statistics
                </h3>
                <div className="inline-flex items-center gap-2 text-[15px] text-[#202225]">
                  <span className="w-[18px] h-[18px] rounded-full bg-[#202225] text-white inline-flex items-center justify-center shrink-0">
                    <Info className="w-[12px] h-[12px]" strokeWidth={2.5} />
                  </span>
                  <span>Join Date {joinDateLabel}</span>
                </div>
              </div>
            </motion.div>

            {/* Stacked Edit Bio Modal (Attachment 4) */}
            <AnimatePresence>
              {editBioOpen && (
                <motion.div
                  key="edit-bio-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditBioOpen(false);
                  }}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Edit Bio"
                  className="fixed inset-0 z-[95] bg-black/35 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: 10 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[490px] rounded-[20px] bg-white text-[#202225] shadow-[0_24px_64px_rgba(0,0,0,0.34)] px-6 py-5"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <h2 className="text-[21px] font-extrabold tracking-[-0.02em] text-[#202225]">
                        Edit Bio
                      </h2>
                      <button
                        type="button"
                        onClick={() => setEditBioOpen(false)}
                        aria-label="Close Edit Bio"
                        className="p-1.5 -mr-1.5 rounded-[8px] text-[#393B3D] hover:bg-[#f2f4f5] transition-colors cursor-pointer"
                      >
                        <X className="w-[21px] h-[21px]" strokeWidth={1.9} />
                      </button>
                    </div>

                    <p className="text-[14.5px] leading-[1.42] text-[#4B5563] mb-4">
                      Let others know more about you. Keep yourself safe, do not share personal
                      details.
                    </p>

                    <textarea
                      value={draftBio}
                      onChange={(e) => setDraftBio(e.target.value.slice(0, 1000))}
                      maxLength={1000}
                      rows={5}
                      placeholder="Say something..."
                      aria-label="Bio text"
                      className="w-full rounded-[10px] border border-[#AEB4BE] focus:border-[#2558FF] px-3.5 py-2.5 text-[15px] text-[#202225] placeholder-[#8E939D] resize-y focus:outline-none transition-colors"
                    />

                    <div className="mt-1.5 text-right text-[13.5px] font-semibold text-[#202225] tabular-nums">
                      {draftBio.length}/1000
                    </div>

                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSaveBio(draftBio);
                          setEditBioOpen(false);
                        }}
                        className="min-w-[112px] h-[44px] px-7 rounded-[10px] bg-[#2D5BFF] hover:bg-[#234CE0] active:bg-[#1C40C2] text-white text-[15.5px] font-bold transition-colors cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
