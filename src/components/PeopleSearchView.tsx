import React, { useEffect, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { AdminFriend } from './AdminPanelModal';
import { VerifiedBadgeIcon } from './RobloxIcons';

export interface RealRobloxPerson {
  id: number;
  username: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
}

interface PeopleSearchViewProps {
  searchQuery: string;
  onChangeSearchQuery: (nextQuery: string) => void;
  friends: AdminFriend[];
  pendingFriends: AdminFriend[];
  onAddFriendPerson: (person: RealRobloxPerson) => void;
  onSelectPersonToSendRobux?: (person: RealRobloxPerson) => void;
  colorTheme: 'light' | 'dark';
}

export function PeopleSearchView({
  searchQuery,
  onChangeSearchQuery,
  friends,
  pendingFriends,
  onAddFriendPerson,
  onSelectPersonToSendRobux,
  colorTheme,
}: PeopleSearchViewProps) {
  const [inputValue, setInputValue] = useState(searchQuery);
  const [results, setResults] = useState<RealRobloxPerson[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const isDark = colorTheme === 'dark';

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  // Debounce local page search input into committed searchQuery
  useEffect(() => {
    const clean = inputValue.trim();
    if (clean === searchQuery.trim()) return;
    if (!clean) return;
    const timer = window.setTimeout(() => {
      onChangeSearchQuery(clean);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [inputValue, searchQuery, onChangeSearchQuery]);

  // Fetch real Roblox accounts whenever searchQuery changes
  useEffect(() => {
    const clean = searchQuery.replace(/^@/, '').trim();
    if (!clean) {
      setResults([]);
      setIsLoading(false);
      setErrorText(null);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setIsLoading(true);
    setErrorText(null);

    const run = async () => {
      try {
        if (/^\d+$/.test(clean)) {
          const resp = await fetch(`/api/roblox/user?query=${encodeURIComponent(clean)}`, {
            signal: controller.signal,
          });
          if (!cancelled && resp.ok) {
            const u = (await resp.json()) as RealRobloxPerson;
            setResults([u]);
            setIsLoading(false);
            return;
          }
        }

        const resp = await fetch(`/api/roblox/search?query=${encodeURIComponent(clean)}`, {
          signal: controller.signal,
        });
        if (!cancelled && resp.ok) {
          const json = (await resp.json()) as { data?: RealRobloxPerson[] };
          const list = json.data ?? [];
          if (list.length > 0) {
            setResults(list);
            setIsLoading(false);
            return;
          }
        }

        const fallbackResp = await fetch(
          `/api/roblox/user?query=${encodeURIComponent(clean)}`,
          { signal: controller.signal }
        );
        if (!cancelled && fallbackResp.ok) {
          const u = (await fallbackResp.json()) as RealRobloxPerson;
          setResults([u]);
        } else if (!cancelled) {
          setResults([]);
        }
      } catch {
        if (!cancelled && !controller.signal.aborted) {
          setErrorText('Could not reach Roblox servers right now.');
          setResults([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void run();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputValue.trim();
    if (clean) {
      onChangeSearchQuery(clean);
    }
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-8 pt-6 pb-14">
      {/* Page Heading */}
      <h1
        className={`text-[19px] leading-snug mb-3 ${
          isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
        }`}
      >
        <span className="font-bold">People Results for </span>
        <span className="font-normal">{searchQuery}</span>
      </h1>

      {/* Large Search Bar */}
      <form onSubmit={handleSubmit} className="mb-4">
        <div
          className={`h-[44px] w-full rounded-[8px] border px-3.5 flex items-center gap-2.5 transition-colors ${
            isDark
              ? 'bg-[#171B24] border-[#3B4254] focus-within:border-[#6B93FF]'
              : 'bg-white border-[#8e9297] focus-within:border-[#202225]'
          }`}
        >
          <Search
            className={`w-[18px] h-[18px] shrink-0 ${
              isDark ? 'text-[#D1D5DB]' : 'text-[#202225]'
            }`}
            strokeWidth={2}
          />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search people"
            aria-label="Search Roblox people"
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            className={`w-full bg-transparent text-[15px] focus:outline-none ${
              isDark ? 'text-white placeholder-[#9CA3AF]' : 'text-[#202225] placeholder-[#606266]'
            }`}
          />
          {inputValue && (
            <button
              type="button"
              onClick={() => setInputValue('')}
              aria-label="Clear people search"
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                isDark
                  ? 'bg-[#2C3344] hover:bg-[#3A4358] text-[#D1D5DB]'
                  : 'bg-[#606266] hover:bg-[#393b3d] text-white'
              }`}
            >
              <X className="w-3 h-3" strokeWidth={2.6} />
            </button>
          )}
        </div>
      </form>

      {/* Results Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className={`rounded-[8px] border p-4 animate-pulse ${
                isDark
                  ? 'bg-[#171B24] border-[#262B38]'
                  : 'bg-[var(--rblx-card-bg)] border-[var(--rblx-card-border)]'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-[78px] h-[78px] rounded-full shrink-0 ${
                    isDark ? 'bg-[#222836]' : 'bg-[#e5e7eb]'
                  }`}
                />
                <div className="flex-1 space-y-2 pt-2">
                  <div
                    className={`h-4 w-28 rounded ${isDark ? 'bg-[#222836]' : 'bg-[#e5e7eb]'}`}
                  />
                  <div
                    className={`h-3 w-24 rounded ${isDark ? 'bg-[#1E2430]' : 'bg-[#eef0f3]'}`}
                  />
                  <div
                    className={`h-3 w-14 rounded ${isDark ? 'bg-[#1E2430]' : 'bg-[#eef0f3]'}`}
                  />
                </div>
              </div>
              <div
                className={`mt-3.5 h-[32px] w-full rounded-[8px] ${
                  isDark ? 'bg-[#222836]' : 'bg-[#e5e7eb]'
                }`}
              />
            </div>
          ))}
        </div>
      ) : errorText ? (
        <div
          className={`rounded-[10px] border py-10 px-6 text-center text-[14px] ${
            isDark
              ? 'bg-[#171B24] border-[#262B38] text-[#9CA3AF]'
              : 'bg-[var(--rblx-card-bg)] border-[var(--rblx-card-border)] text-[#606266]'
          }`}
        >
          {errorText}
        </div>
      ) : results.length === 0 ? (
        <div
          className={`rounded-[10px] border py-10 px-6 text-center text-[14px] ${
            isDark
              ? 'bg-[#171B24] border-[#262B38] text-[#9CA3AF]'
              : 'bg-[var(--rblx-card-bg)] border-[var(--rblx-card-border)] text-[#606266]'
          }`}
        >
          No Roblox accounts found for &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {results.map((person) => {
            const isFriend = friends.some(
              (f) => f.username.toLowerCase() === person.username.toLowerCase()
            );
            const isPending =
              !isFriend &&
              pendingFriends.some(
                (p) => p.username.toLowerCase() === person.username.toLowerCase()
              );

            return (
              <div
                key={person.id}
                className={`rounded-[8px] border p-4 flex flex-col justify-between transition-colors ${
                  isDark
                    ? 'bg-[#171B24] border-[#262B38]'
                    : 'bg-[var(--rblx-card-bg)] border-[var(--rblx-card-border)]'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectPersonToSendRobux?.(person)}
                    title={`Send Robux to @${person.username}`}
                    className="w-[78px] h-[78px] rounded-full overflow-hidden shrink-0 bg-[#d5d8de] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#335fff]"
                  >
                    {person.avatarUrl ? (
                      <img
                        src={person.avatarUrl}
                        alt={person.displayName}
                        className="w-full h-full object-cover"
                        draggable={false}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[24px] font-bold text-[#393b3d]">
                        {person.displayName[0]}
                      </div>
                    )}
                  </button>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center gap-1 min-w-0">
                      <span
                        className={`text-[15.5px] font-bold leading-tight truncate ${
                          isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
                        }`}
                      >
                        {person.displayName}
                      </span>
                      {person.hasVerifiedBadge && (
                        <VerifiedBadgeIcon className="w-[16px] h-[16px] shrink-0" />
                      )}
                    </div>
                    <div
                      className={`text-[13px] leading-tight truncate mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      @{person.username}
                    </div>
                    <div
                      className={`text-[12.5px] leading-tight mt-0.5 ${
                        isDark ? 'text-[#9CA3AF]' : 'text-[#606266]'
                      }`}
                    >
                      Offline
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!isFriend && !isPending) {
                      onAddFriendPerson(person);
                    }
                  }}
                  className={`mt-3.5 w-full h-[32px] rounded-[8px] text-[13.5px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    isFriend || isPending
                      ? isDark
                        ? 'bg-[#1F2937] text-[#9CA3AF] cursor-default'
                        : 'bg-[#e9ebee] text-[#606266] cursor-default'
                      : isDark
                        ? 'bg-[#2C3344] hover:bg-[#384156] text-[#F3F4F6] cursor-pointer'
                        : 'bg-[#d9dce0] hover:bg-[#cccfd4] active:bg-[#c1c5cb] text-[#393b3d] cursor-pointer'
                  }`}
                >
                  {isFriend ? (
                    <>
                      <Check className="w-3.5 h-3.5" strokeWidth={2.4} />
                      <span>Friends</span>
                    </>
                  ) : isPending ? (
                    <span>Pending Request</span>
                  ) : (
                    <span>Add friend</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
