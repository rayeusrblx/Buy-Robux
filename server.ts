import crypto from 'crypto';
import fs from 'fs';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface RobloxUserLookup {
  id: number;
  username: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
  createdYear: number | null;
  friendsCount: number | null;
}

interface RobloxSearchPerson {
  id: number;
  username: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
}

interface RobloxWearingItem {
  id: number;
  name: string;
  assetType: string;
  imageUrl: string | null;
}

interface RobloxProfileLookup {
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

const EXCLUDED_WEARING_TYPES = new Set([
  'ClimbAnimation',
  'FallAnimation',
  'IdleAnimation',
  'JumpAnimation',
  'RunAnimation',
  'SwimAnimation',
  'WalkAnimation',
  'MoodAnimation',
  'EmoteAnimation',
  'PoseAnimation',
  'DeathAnimation',
]);

const VALID_USERNAME_RE = /^[a-zA-Z0-9_]{1,32}$/;
const VALID_USER_ID_RE = /^\d{1,16}$/;
const VALID_SEARCH_RE = /^[\p{L}\p{N}_.\- ]{1,32}$/u;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const avatarCache = new Map<number, CacheEntry<string>>();
const userCache = new Map<string, CacheEntry<RobloxUserLookup>>();
const profileCache = new Map<string, CacheEntry<RobloxProfileLookup>>();
const searchCache = new Map<string, CacheEntry<{ items: RobloxSearchPerson[]; full: boolean }>>();

function getCached<T>(map: Map<string | number, CacheEntry<T>>, key: string | number): T | null {
  const entry = map.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return null;
  }
  return entry.value;
}

function isSafeRobloxCdnUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'tr.rbxcdn.com' || parsed.hostname.endsWith('.rbxcdn.com'))
    );
  } catch {
    return false;
  }
}

async function fetchBatchAvatarHeadshots(userIds: number[]): Promise<Map<number, string>> {
  const map = new Map<number, string>();
  if (userIds.length === 0) return map;

  const missingIds: number[] = [];
  for (const id of userIds.slice(0, 50)) {
    const cleanId = Math.trunc(id);
    const cached = getCached(avatarCache, cleanId);
    if (cached) {
      map.set(cleanId, cached);
    } else if (!missingIds.includes(cleanId)) {
      missingIds.push(cleanId);
    }
  }

  if (missingIds.length === 0) return map;

  try {
    const resp = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${encodeURIComponent(
        missingIds.map(String).join(',')
      )}&size=150x150&format=Png&isCircular=false`,
      { headers: { Accept: 'application/json' } }
    );
    if (!resp.ok) return map;
    const json = (await resp.json()) as {
      data?: Array<{ targetId?: number; imageUrl?: string }>;
    };
    const expiresAt = Date.now() + 10 * 60 * 1000;
    for (const item of json.data ?? []) {
      if (typeof item.targetId === 'number' && isSafeRobloxCdnUrl(item.imageUrl)) {
        map.set(item.targetId, item.imageUrl);
        avatarCache.set(item.targetId, { value: item.imageUrl, expiresAt });
      }
    }
  } catch {
    // Ignore thumbnail fetch failure
  }
  return map;
}

async function fetchExactUserByUsername(
  clean: string
): Promise<{ id: number; name: string; displayName: string; hasVerifiedBadge: boolean } | null> {
  if (!VALID_USERNAME_RE.test(clean)) return null;
  try {
    const resp = await fetch('https://users.roblox.com/v1/usernames/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        usernames: [clean],
        excludeBannedUsers: false,
      }),
    });
    if (!resp.ok) return null;
    const json = (await resp.json()) as {
      data?: Array<{
        id?: number;
        name?: string;
        displayName?: string;
        hasVerifiedBadge?: boolean;
      }>;
    };
    const first = json.data?.[0];
    if (first && typeof first.id === 'number' && typeof first.name === 'string') {
      return {
        id: first.id,
        name: first.name,
        displayName: first.displayName || first.name,
        hasVerifiedBadge: Boolean(first.hasVerifiedBadge),
      };
    }
  } catch {
    // Ignore network error
  }
  return null;
}

async function fetchExactUserById(
  cleanId: string
): Promise<{
  id: number;
  name: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  created?: string;
} | null> {
  if (!VALID_USER_ID_RE.test(cleanId)) return null;
  try {
    const resp = await fetch(
      `https://users.roblox.com/v1/users/${encodeURIComponent(cleanId)}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      id?: number;
      name?: string;
      displayName?: string;
      hasVerifiedBadge?: boolean;
      created?: string;
    };
    if (typeof data.id === 'number' && typeof data.name === 'string') {
      return {
        id: data.id,
        name: data.name,
        displayName: data.displayName || data.name,
        hasVerifiedBadge: Boolean(data.hasVerifiedBadge),
        created: data.created,
      };
    }
  } catch {
    // Ignore network error
  }
  return null;
}

async function fetchRobloxUser(rawQuery: string): Promise<RobloxUserLookup | null> {
  const clean = rawQuery.replace(/^@/, '').trim();
  if (!clean || clean.length > 32) return null;

  const cacheKey = clean.toLowerCase();
  const cachedUser = getCached(userCache, cacheKey);
  if (cachedUser) return cachedUser;

  let userRecord: {
    id: number;
    name: string;
    displayName: string;
    hasVerifiedBadge: boolean;
    created?: string;
  } | null = null;

  if (VALID_USER_ID_RE.test(clean)) {
    userRecord = await fetchExactUserById(clean);
  } else if (VALID_USERNAME_RE.test(clean)) {
    userRecord = await fetchExactUserByUsername(clean);
  } else {
    return null;
  }

  if (!userRecord) return null;

  const [avatarMap, detailResult, friendsResult] = await Promise.all([
    fetchBatchAvatarHeadshots([userRecord.id]),
    userRecord.created
      ? Promise.resolve({ created: userRecord.created })
      : fetch(`https://users.roblox.com/v1/users/${encodeURIComponent(String(userRecord.id))}`, {
          headers: { Accept: 'application/json' },
        })
          .then((r) => (r.ok ? (r.json() as Promise<{ created?: string }>) : null))
          .catch(() => null),
    fetch(
      `https://friends.roblox.com/v1/users/${encodeURIComponent(String(userRecord.id))}/friends/count`,
      { headers: { Accept: 'application/json' } }
    )
      .then((r) => (r.ok ? (r.json() as Promise<{ count?: number }>) : null))
      .catch(() => null),
  ]);

  let createdYear: number | null = null;
  if (detailResult?.created) {
    const parsedYear = new Date(detailResult.created).getUTCFullYear();
    if (Number.isFinite(parsedYear) && parsedYear > 1990) {
      createdYear = parsedYear;
    }
  }

  const resolved: RobloxUserLookup = {
    id: userRecord.id,
    username: userRecord.name,
    displayName: userRecord.displayName,
    hasVerifiedBadge: userRecord.hasVerifiedBadge,
    avatarUrl: avatarMap.get(userRecord.id) ?? null,
    createdYear,
    friendsCount: typeof friendsResult?.count === 'number' ? friendsResult.count : null,
  };

  userCache.set(cacheKey, { value: resolved, expiresAt: Date.now() + 3 * 60 * 1000 });
  userCache.set(String(resolved.id), { value: resolved, expiresAt: Date.now() + 3 * 60 * 1000 });
  return resolved;
}

async function fetchRobloxProfile(rawQuery: string): Promise<RobloxProfileLookup | null> {
  const clean = rawQuery.replace(/^@/, '').trim();
  if (!clean || clean.length > 32) return null;

  const cacheKey = clean.toLowerCase();
  const cached = getCached(profileCache, cacheKey);
  if (cached) return cached;

  let userRecord: {
    id: number;
    name: string;
    displayName: string;
    hasVerifiedBadge: boolean;
  } | null = null;

  if (VALID_USER_ID_RE.test(clean)) {
    userRecord = await fetchExactUserById(clean);
  } else if (VALID_USERNAME_RE.test(clean)) {
    userRecord = await fetchExactUserByUsername(clean);
  } else {
    return null;
  }

  if (!userRecord) return null;

  const uid = String(userRecord.id);
  const [
    detailJson,
    headshotMap,
    fullBodyJson,
    friendsJson,
    followersJson,
    followingJson,
    avatarJson,
  ] = await Promise.all([
    fetch(`https://users.roblox.com/v1/users/${encodeURIComponent(uid)}`, {
      headers: { Accept: 'application/json' },
    })
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{ description?: string; created?: string }>)
          : null
      )
      .catch(() => null),
    fetchBatchAvatarHeadshots([userRecord.id]),
    fetch(
      `https://thumbnails.roblox.com/v1/users/avatar?userIds=${encodeURIComponent(
        uid
      )}&size=420x420&format=Png&isCircular=false`,
      { headers: { Accept: 'application/json' } }
    )
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{ data?: Array<{ imageUrl?: string }> }>)
          : null
      )
      .catch(() => null),
    fetch(`https://friends.roblox.com/v1/users/${encodeURIComponent(uid)}/friends/count`, {
      headers: { Accept: 'application/json' },
    })
      .then((r) => (r.ok ? (r.json() as Promise<{ count?: number }>) : null))
      .catch(() => null),
    fetch(`https://friends.roblox.com/v1/users/${encodeURIComponent(uid)}/followers/count`, {
      headers: { Accept: 'application/json' },
    })
      .then((r) => (r.ok ? (r.json() as Promise<{ count?: number }>) : null))
      .catch(() => null),
    fetch(`https://friends.roblox.com/v1/users/${encodeURIComponent(uid)}/followings/count`, {
      headers: { Accept: 'application/json' },
    })
      .then((r) => (r.ok ? (r.json() as Promise<{ count?: number }>) : null))
      .catch(() => null),
    fetch(`https://avatar.roblox.com/v1/users/${encodeURIComponent(uid)}/avatar`, {
      headers: { Accept: 'application/json' },
    })
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{
              assets?: Array<{
                id?: number;
                name?: string;
                assetType?: { name?: string };
              }>;
            }>)
          : null
      )
      .catch(() => null),
  ]);

  const rawAssets = (avatarJson?.assets ?? []).filter(
    (a): a is { id: number; name: string; assetType?: { name?: string } } =>
      typeof a.id === 'number' &&
      typeof a.name === 'string' &&
      !EXCLUDED_WEARING_TYPES.has(a.assetType?.name ?? '')
  );

  // Batch fetch thumbnails for worn assets
  const assetThumbMap = new Map<number, string>();
  if (rawAssets.length > 0) {
    const ids = rawAssets.slice(0, 40).map((a) => a.id);
    try {
      const thumbResp = await fetch(
        `https://thumbnails.roblox.com/v1/assets?assetIds=${encodeURIComponent(
          ids.join(',')
        )}&returnPolicy=PlaceHolder&size=150x150&format=Png&isCircular=false`,
        { headers: { Accept: 'application/json' } }
      );
      if (thumbResp.ok) {
        const thumbJson = (await thumbResp.json()) as {
          data?: Array<{ targetId?: number; imageUrl?: string }>;
        };
        for (const item of thumbJson.data ?? []) {
          if (typeof item.targetId === 'number' && isSafeRobloxCdnUrl(item.imageUrl)) {
            assetThumbMap.set(item.targetId, item.imageUrl);
          }
        }
      }
    } catch {
      // Ignore asset thumbnail failures
    }
  }

  const currentlyWearing: RobloxWearingItem[] = rawAssets.map((a) => ({
    id: a.id,
    name: a.name,
    assetType: a.assetType?.name ?? 'Accessory',
    imageUrl: assetThumbMap.get(a.id) ?? null,
  }));

  const rawFullUrl = fullBodyJson?.data?.[0]?.imageUrl;
  const profile: RobloxProfileLookup = {
    id: userRecord.id,
    username: userRecord.name,
    displayName: userRecord.displayName,
    hasVerifiedBadge: userRecord.hasVerifiedBadge,
    description: typeof detailJson?.description === 'string' ? detailJson.description : '',
    created: typeof detailJson?.created === 'string' ? detailJson.created : null,
    avatarUrl: headshotMap.get(userRecord.id) ?? null,
    fullAvatarUrl: isSafeRobloxCdnUrl(rawFullUrl) ? rawFullUrl : null,
    friendsCount: typeof friendsJson?.count === 'number' ? friendsJson.count : 0,
    followersCount: typeof followersJson?.count === 'number' ? followersJson.count : 0,
    followingCount: typeof followingJson?.count === 'number' ? followingJson.count : 0,
    currentlyWearing,
  };

  profileCache.set(cacheKey, { value: profile, expiresAt: Date.now() + 2 * 60 * 1000 });
  profileCache.set(uid, { value: profile, expiresAt: Date.now() + 2 * 60 * 1000 });
  return profile;
}

async function searchRobloxUsers(rawKeyword: string): Promise<RobloxSearchPerson[]> {
  const clean = rawKeyword.replace(/^@/, '').trim();
  if (!clean || !VALID_SEARCH_RE.test(clean)) return [];

  const cacheKey = clean.toLowerCase();
  const cached = getCached(searchCache, cacheKey);
  if (cached && cached.full) {
    return cached.items;
  }

  // Always run exact username/ID lookup alongside keyword search so any exact user
  // is found even if Roblox's keyword search endpoint rate-limits (429) or requires >=3 chars.
  const exactPromise = VALID_USER_ID_RE.test(clean)
    ? fetchExactUserById(clean)
    : VALID_USERNAME_RE.test(clean)
      ? fetchExactUserByUsername(clean)
      : Promise.resolve(null);

  const keywordPromise: Promise<{
    ok: boolean;
    users: Array<{ id: number; name: string; displayName: string; hasVerifiedBadge: boolean }>;
  }> =
    clean.length >= 3
      ? fetch(
          `https://users.roblox.com/v1/users/search?keyword=${encodeURIComponent(clean)}&limit=25`,
          { headers: { Accept: 'application/json' } }
        )
          .then(async (resp) => {
            if (!resp.ok) return { ok: false, users: [] };
            const json = (await resp.json()) as {
              data?: Array<{
                id?: number;
                name?: string;
                displayName?: string;
                hasVerifiedBadge?: boolean;
              }>;
            };
            const list = (json.data ?? [])
              .filter(
                (
                  u
                ): u is {
                  id: number;
                  name: string;
                  displayName?: string;
                  hasVerifiedBadge?: boolean;
                } => typeof u.id === 'number' && typeof u.name === 'string'
              )
              .map((u) => ({
                id: u.id,
                name: u.name,
                displayName: u.displayName || u.name,
                hasVerifiedBadge: Boolean(u.hasVerifiedBadge),
              }));
            return { ok: true, users: list };
          })
          .catch(() => ({ ok: false, users: [] }))
      : Promise.resolve({ ok: false, users: [] });

  const [exactMatch, keywordResult] = await Promise.all([exactPromise, keywordPromise]);

  const combinedMap = new Map<
    number,
    { id: number; name: string; displayName: string; hasVerifiedBadge: boolean; avatarUrl?: string | null }
  >();

  if (exactMatch) {
    combinedMap.set(exactMatch.id, {
      id: exactMatch.id,
      name: exactMatch.name,
      displayName: exactMatch.displayName,
      hasVerifiedBadge: exactMatch.hasVerifiedBadge,
    });
  }

  for (const u of keywordResult.users) {
    if (!combinedMap.has(u.id)) {
      combinedMap.set(u.id, u);
    }
  }

  // If keyword search was rate-limited, supplement with matching results from cached prefix searches
  if (!keywordResult.ok) {
    for (const [k, entry] of searchCache.entries()) {
      if (entry.expiresAt > Date.now() && cacheKey.startsWith(k)) {
        for (const item of entry.value.items) {
          if (
            !combinedMap.has(item.id) &&
            (item.username.toLowerCase().includes(cacheKey) ||
              item.displayName.toLowerCase().includes(cacheKey))
          ) {
            combinedMap.set(item.id, {
              id: item.id,
              name: item.username,
              displayName: item.displayName,
              hasVerifiedBadge: item.hasVerifiedBadge,
              avatarUrl: item.avatarUrl,
            });
          }
        }
      }
    }
  }

  const orderedUsers = Array.from(combinedMap.values()).sort((a, b) => {
    const aExact = a.name.toLowerCase() === cacheKey ? 1 : 0;
    const bExact = b.name.toLowerCase() === cacheKey ? 1 : 0;
    return bExact - aExact;
  });

  const idsNeedingAvatar = orderedUsers.filter((u) => !u.avatarUrl).map((u) => u.id);
  const avatarMap = await fetchBatchAvatarHeadshots(idsNeedingAvatar);

  const finalResults: RobloxSearchPerson[] = orderedUsers.map((u) => ({
    id: u.id,
    username: u.name,
    displayName: u.displayName,
    hasVerifiedBadge: u.hasVerifiedBadge,
    avatarUrl: u.avatarUrl ?? avatarMap.get(u.id) ?? null,
  }));

  if (finalResults.length > 0) {
    searchCache.set(cacheKey, {
      value: { items: finalResults, full: keywordResult.ok },
      expiresAt: Date.now() + (keywordResult.ok ? 2 * 60 * 1000 : 15 * 1000),
    });
  }

  return finalResults;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  const DATA_DIR = path.resolve(__dirname, '.data');
  const SITE_STATUS_FILE = path.resolve(DATA_DIR, 'site-status.json');
  const ACCESS_KEYS_FILE = path.resolve(DATA_DIR, 'access-keys.json');
  const VALID_KEY_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

  interface PersistedSiteState {
    fakeDeleted: boolean;
    updatedAt: number;
    adminPasscodeSalt?: string;
    adminPasscodeHash?: string;
  }

  interface StoredAccessKey {
    id: string;
    key: string;
    durationLabel: string;
    durationMs: number | null;
    createdAt: number;
    expiresAt: number | null;
  }

  function loadPersistedSiteState(): PersistedSiteState {
    try {
      if (fs.existsSync(SITE_STATUS_FILE)) {
        const raw = fs.readFileSync(SITE_STATUS_FILE, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PersistedSiteState>;
        return {
          fakeDeleted: Boolean(parsed.fakeDeleted),
          updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
          adminPasscodeSalt:
            typeof parsed.adminPasscodeSalt === 'string' ? parsed.adminPasscodeSalt : undefined,
          adminPasscodeHash:
            typeof parsed.adminPasscodeHash === 'string' ? parsed.adminPasscodeHash : undefined,
        };
      }
    } catch {
      // Fallback to clean state if unreadable
    }
    return { fakeDeleted: false, updatedAt: Date.now() };
  }

  function savePersistedSiteState(state: PersistedSiteState): void {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmpFile = path.resolve(DATA_DIR, `site-status.${process.pid}.tmp`);
      fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
      fs.renameSync(tmpFile, SITE_STATUS_FILE);
    } catch {
      // Best-effort persistence on read-only filesystems
    }
  }

  function sanitizeStoredKeys(rawList: unknown): StoredAccessKey[] {
    if (!Array.isArray(rawList)) return [];
    const cleaned: StoredAccessKey[] = [];
    for (const entry of rawList) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Partial<StoredAccessKey>;
      if (
        typeof item.id === 'string' &&
        VALID_KEY_ID_RE.test(item.id) &&
        typeof item.key === 'string' &&
        item.key.length >= 1 &&
        item.key.length <= 128 &&
        typeof item.durationLabel === 'string' &&
        item.durationLabel.length >= 1 &&
        item.durationLabel.length <= 64 &&
        typeof item.createdAt === 'number' &&
        Number.isFinite(item.createdAt)
      ) {
        cleaned.push({
          id: item.id,
          key: item.key,
          durationLabel: item.durationLabel,
          durationMs:
            typeof item.durationMs === 'number' && Number.isFinite(item.durationMs) && item.durationMs > 0
              ? Math.round(item.durationMs)
              : null,
          createdAt: Math.round(item.createdAt),
          expiresAt:
            typeof item.expiresAt === 'number' && Number.isFinite(item.expiresAt) && item.expiresAt > 0
              ? Math.round(item.expiresAt)
              : null,
        });
      }
    }
    return cleaned.sort((a, b) => b.createdAt - a.createdAt).slice(0, 500);
  }

  function loadPersistedKeys(): StoredAccessKey[] {
    try {
      if (fs.existsSync(ACCESS_KEYS_FILE)) {
        const raw = fs.readFileSync(ACCESS_KEYS_FILE, 'utf8');
        return sanitizeStoredKeys(JSON.parse(raw));
      }
    } catch {
      // Fallback to empty list if unreadable
    }
    return [];
  }

  function savePersistedKeys(keys: StoredAccessKey[]): void {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmpFile = path.resolve(DATA_DIR, `access-keys.${process.pid}.tmp`);
      fs.writeFileSync(tmpFile, JSON.stringify(keys.slice(0, 500), null, 2), 'utf8');
      fs.renameSync(tmpFile, ACCESS_KEYS_FILE);
    } catch {
      // Best-effort persistence on read-only filesystems
    }
  }

  function computeKeyId(rawKey: string): string {
    return crypto.createHash('sha256').update(rawKey.trim()).digest('hex');
  }

  let siteState: PersistedSiteState = loadPersistedSiteState();
  let storedKeys: StoredAccessKey[] = loadPersistedKeys();
  const adminSessions = new Map<string, number>();
  const loginAttempts = new Map<string, { count: number; resetAt: number }>();

  function getEnvPasscode(): string {
    return (process.env.KEY_ADMIN_PASSCODE ?? '').trim();
  }

  function hashPasscode(passcode: string, saltHex: string): string {
    return crypto.scryptSync(passcode, Buffer.from(saltHex, 'hex'), 64).toString('hex');
  }

  function constantTimeEquals(a: string, b: string): boolean {
    const hashA = crypto.createHash('sha256').update(a).digest();
    const hashB = crypto.createHash('sha256').update(b).digest();
    return crypto.timingSafeEqual(hashA, hashB);
  }

  function verifyPasscode(candidate: string): boolean {
    const envCode = getEnvPasscode();
    if (envCode.length > 0) {
      return constantTimeEquals(candidate, envCode);
    }
    if (siteState.adminPasscodeSalt && siteState.adminPasscodeHash) {
      const derived = hashPasscode(candidate, siteState.adminPasscodeSalt);
      const bufA = Buffer.from(derived, 'hex');
      const bufB = Buffer.from(siteState.adminPasscodeHash, 'hex');
      return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
    }
    return false;
  }

  function issueAdminToken(): string {
    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, Date.now() + 24 * 60 * 60 * 1000);
    return token;
  }

  function getBearerToken(req: express.Request): string | null {
    const header = req.headers.authorization;
    if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
    const token = header.slice(7).trim();
    return token.length > 0 ? token : null;
  }

  function isValidAdminSession(req: express.Request): boolean {
    const token = getBearerToken(req);
    if (!token) return false;
    const expiresAt = adminSessions.get(token);
    if (!expiresAt || expiresAt <= Date.now()) {
      adminSessions.delete(token);
      return false;
    }
    return true;
  }

  function checkRateLimit(req: express.Request): boolean {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const entry = loginAttempts.get(ip);
    if (!entry || entry.resetAt <= now) {
      loginAttempts.set(ip, { count: 1, resetAt: now + 60 * 1000 });
      return true;
    }
    if (entry.count >= 25) {
      return false;
    }
    entry.count += 1;
    return true;
  }

  app.get('/api/site-status', (_req, res) => {
    siteState = loadPersistedSiteState();
    const envSet = getEnvPasscode().length > 0;
    const claimed = Boolean(siteState.adminPasscodeHash);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    res.json({
      fakeDeleted: siteState.fakeDeleted,
      updatedAt: siteState.updatedAt,
      authConfigured: envSet || claimed,
      persistent: true,
    });
  });

  app.get('/api/admin/session', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ authenticated: isValidAdminSession(req) });
  });

  app.post('/api/admin/claim', (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many attempts. Wait a minute and try again.' });
      return;
    }
    if (getEnvPasscode().length > 0 || siteState.adminPasscodeHash) {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const rawPasscode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (rawPasscode.length < 4 || rawPasscode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 4 and 128 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(rawPasscode, salt);
    siteState = {
      ...siteState,
      adminPasscodeSalt: salt,
      adminPasscodeHash: hash,
      updatedAt: Date.now(),
    };
    savePersistedSiteState(siteState);
    const token = issueAdminToken();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/login', (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many attempts. Wait a minute and try again.' });
      return;
    }
    const envSet = getEnvPasscode().length > 0;
    if (!envSet && !siteState.adminPasscodeHash) {
      res.status(409).json({ error: 'Admin passcode has not been set up yet.' });
      return;
    }
    const candidate = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!candidate || !verifyPasscode(candidate)) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }
    const token = issueAdminToken();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) adminSessions.delete(token);
    res.json({ ok: true });
  });

  app.post('/api/site-status', (req, res) => {
    if (!isValidAdminSession(req)) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    if (typeof req.body?.fakeDeleted !== 'boolean') {
      res.status(400).json({ error: 'Invalid site status payload.' });
      return;
    }
    siteState = {
      ...siteState,
      fakeDeleted: req.body.fakeDeleted,
      updatedAt: Date.now(),
    };
    savePersistedSiteState(siteState);
    res.json({
      fakeDeleted: siteState.fakeDeleted,
      updatedAt: siteState.updatedAt,
      authConfigured: true,
      persistent: true,
    });
  });

  app.post('/api/site-status/restore', (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ error: 'Too many attempts. Wait a minute and try again.' });
      return;
    }
    const heldMs = typeof req.body?.heldMs === 'number' ? req.body.heldMs : 0;
    if (!Number.isFinite(heldMs) || heldMs < 5000) {
      res.status(400).json({ error: 'Hold for 5 seconds to restore.' });
      return;
    }
    siteState = {
      ...siteState,
      fakeDeleted: false,
      updatedAt: Date.now(),
    };
    savePersistedSiteState(siteState);
    res.json({
      fakeDeleted: false,
      updatedAt: siteState.updatedAt,
      authConfigured: getEnvPasscode().length > 0 || Boolean(siteState.adminPasscodeHash),
      persistent: true,
    });
  });

  app.post('/api/keys/verify', (req, res) => {
    if (!checkRateLimit(req)) {
      res.status(429).json({ ok: false, error: 'Too many key attempts. Wait a minute and try again.' });
      return;
    }
    const rawKey = typeof req.body?.key === 'string' ? req.body.key.trim() : '';
    if (!rawKey || rawKey.length > 128) {
      res.status(400).json({ ok: false, error: 'Invalid access key.' });
      return;
    }
    storedKeys = loadPersistedKeys();
    const keyId = computeKeyId(rawKey);
    const lower = rawKey.toLowerCase();
    const match =
      storedKeys.find((item) => item.id === keyId && item.key === rawKey) ??
      storedKeys.find((item) => item.key.toLowerCase() === lower);
    if (!match) {
      res.status(404).json({
        ok: false,
        error: 'Invalid access key. Try again or create one in Admin Panel.',
      });
      return;
    }
    if (match.expiresAt !== null && match.expiresAt <= Date.now()) {
      res.status(403).json({
        ok: false,
        error: 'This key has expired. Create a new key in Admin Panel.',
      });
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, item: match });
  });

  app.get('/api/keys/status/:id', (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!VALID_KEY_ID_RE.test(id)) {
      res.status(400).json({ active: false, reason: 'deleted' });
      return;
    }
    storedKeys = loadPersistedKeys();
    const match = storedKeys.find((item) => item.id === id);
    res.setHeader('Cache-Control', 'no-store');
    if (!match) {
      res.json({ active: false, reason: 'deleted' });
      return;
    }
    if (match.expiresAt !== null && match.expiresAt <= Date.now()) {
      res.json({ active: false, reason: 'expired', expiresAt: match.expiresAt });
      return;
    }
    res.json({ active: true, expiresAt: match.expiresAt });
  });

  app.get('/api/keys', (req, res) => {
    if (!isValidAdminSession(req)) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    storedKeys = loadPersistedKeys();
    res.setHeader('Cache-Control', 'no-store');
    res.json({ items: storedKeys, persistent: true });
  });

  app.post('/api/keys', (req, res) => {
    if (!isValidAdminSession(req)) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    const rawKey = typeof req.body?.key === 'string' ? req.body.key.trim() : '';
    if (!rawKey || rawKey.length > 128) {
      res.status(400).json({ error: 'Key must be between 1 and 128 characters.' });
      return;
    }
    const rawLabel =
      typeof req.body?.durationLabel === 'string' ? req.body.durationLabel.trim().slice(0, 64) : '';
    const durationLabel = rawLabel || 'Lifetime';
    const rawDurationMs = req.body?.durationMs;
    const durationMs =
      typeof rawDurationMs === 'number' && Number.isFinite(rawDurationMs) && rawDurationMs > 0
        ? Math.round(rawDurationMs)
        : null;

    storedKeys = loadPersistedKeys();
    const keyId = computeKeyId(rawKey);
    const now = Date.now();
    const existing = storedKeys.find(
      (item) => item.id === keyId || item.key.toLowerCase() === rawKey.toLowerCase()
    );
    if (existing && (existing.expiresAt === null || existing.expiresAt > now)) {
      res.status(409).json({ error: `Key "${rawKey}" already exists.` });
      return;
    }

    const nextItem: StoredAccessKey = {
      id: keyId,
      key: rawKey,
      durationLabel,
      durationMs,
      createdAt: now,
      expiresAt: durationMs !== null ? now + durationMs : null,
    };

    storedKeys = [nextItem, ...storedKeys.filter((item) => item.id !== keyId)].slice(0, 500);
    savePersistedKeys(storedKeys);
    res.json({ ok: true, item: nextItem });
  });

  app.delete('/api/keys/:id', (req, res) => {
    if (!isValidAdminSession(req)) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!VALID_KEY_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid key ID.' });
      return;
    }
    storedKeys = loadPersistedKeys();
    storedKeys = storedKeys.filter((item) => item.id !== id);
    savePersistedKeys(storedKeys);
    res.json({ ok: true });
  });

  app.get('/api/roblox/user', async (req, res) => {
    const rawQuery = typeof req.query.query === 'string' ? req.query.query : '';
    const clean = rawQuery.replace(/^@/, '').trim();

    if (!clean || (!VALID_USERNAME_RE.test(clean) && !VALID_USER_ID_RE.test(clean))) {
      res.status(400).json({ error: 'Enter a valid Roblox username or numeric User ID.' });
      return;
    }

    try {
      const user = await fetchRobloxUser(clean);
      if (!user) {
        res.status(404).json({ error: `Roblox user "${clean}" was not found.` });
        return;
      }
      res.json(user);
    } catch {
      res.status(502).json({ error: 'Unable to reach Roblox profile servers right now.' });
    }
  });

  app.get('/api/roblox/profile', async (req, res) => {
    const rawQuery = typeof req.query.query === 'string' ? req.query.query : '';
    const clean = rawQuery.replace(/^@/, '').trim();

    if (!clean || (!VALID_USERNAME_RE.test(clean) && !VALID_USER_ID_RE.test(clean))) {
      res.status(400).json({ error: 'Enter a valid Roblox username or numeric User ID.' });
      return;
    }

    try {
      const profile = await fetchRobloxProfile(clean);
      if (!profile) {
        res.status(404).json({ error: `Roblox profile "${clean}" was not found.` });
        return;
      }
      res.json(profile);
    } catch {
      res.status(502).json({ error: 'Unable to reach Roblox profile servers right now.' });
    }
  });

  app.get('/api/roblox/search', async (req, res) => {
    const rawQuery = typeof req.query.query === 'string' ? req.query.query : '';
    const clean = rawQuery.replace(/^@/, '').trim();

    if (!clean || !VALID_SEARCH_RE.test(clean)) {
      res.json({ data: [] });
      return;
    }

    try {
      const results = await searchRobloxUsers(clean);
      res.json({ data: results });
    } catch {
      res.status(502).json({ error: 'Unable to reach Roblox search servers right now.' });
    }
  });

  app.get('/api/roblox/friends', async (req, res) => {
    const rawId = typeof req.query.userId === 'string' ? req.query.userId.trim() : '';
    if (!VALID_USER_ID_RE.test(rawId)) {
      res.status(400).json({ error: 'Valid numeric userId is required.' });
      return;
    }

    try {
      const [friendsResp, countResp] = await Promise.all([
        fetch(`https://friends.roblox.com/v1/users/${encodeURIComponent(rawId)}/friends`, {
          headers: { Accept: 'application/json' },
        })
          .then((r) =>
            r.ok
              ? (r.json() as Promise<{
                  data?: Array<{
                    id?: number;
                    name?: string;
                    displayName?: string;
                    isOnline?: boolean;
                  }>;
                }>)
              : null
          )
          .catch(() => null),
        fetch(`https://friends.roblox.com/v1/users/${encodeURIComponent(rawId)}/friends/count`, {
          headers: { Accept: 'application/json' },
        })
          .then((r) => (r.ok ? (r.json() as Promise<{ count?: number }>) : null))
          .catch(() => null),
      ]);

      const rawFriends = (friendsResp?.data ?? [])
        .filter((f): f is { id: number; name?: string; displayName?: string; isOnline?: boolean } =>
          typeof f.id === 'number' && Number.isFinite(f.id)
        )
        .slice(0, 24);

      if (rawFriends.length === 0) {
        res.json({
          count: typeof countResp?.count === 'number' ? countResp.count : 0,
          data: [],
        });
        return;
      }

      const friendIds = rawFriends.map((f) => f.id);
      const [headshotMap, usersBatchJson] = await Promise.all([
        fetchBatchAvatarHeadshots(friendIds),
        fetch('https://users.roblox.com/v1/users', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userIds: friendIds, excludeBannedUsers: false }),
        })
          .then((r) =>
            r.ok
              ? (r.json() as Promise<{
                  data?: Array<{ id?: number; name?: string; displayName?: string }>;
                }>)
              : null
          )
          .catch(() => null),
      ]);

      const userMetaMap = new Map<number, { name: string; displayName: string }>();
      for (const u of usersBatchJson?.data ?? []) {
        if (typeof u.id === 'number' && typeof u.name === 'string') {
          userMetaMap.set(u.id, {
            name: u.name,
            displayName: typeof u.displayName === 'string' && u.displayName ? u.displayName : u.name,
          });
        }
      }

      const items = rawFriends.map((f) => {
        const meta = userMetaMap.get(f.id);
        const fallbackName = typeof f.name === 'string' && f.name ? f.name : `User${f.id}`;
        const fallbackDisplay =
          typeof f.displayName === 'string' && f.displayName ? f.displayName : fallbackName;
        return {
          id: f.id,
          username: meta?.name ?? fallbackName,
          displayName: meta?.displayName ?? fallbackDisplay,
          avatarUrl: headshotMap.get(f.id) ?? null,
          isOnline: Boolean(f.isOnline),
        };
      });

      res.json({
        count: typeof countResp?.count === 'number' ? countResp.count : items.length,
        data: items,
      });
    } catch {
      res.status(502).json({ error: 'Unable to reach Roblox friends servers right now.' });
    }
  });

  app.get('/api/roblox/user-games', async (req, res) => {
    const rawId = typeof req.query.userId === 'string' ? req.query.userId.trim() : '';
    if (!VALID_USER_ID_RE.test(rawId)) {
      res.status(400).json({ error: 'Valid numeric userId is required.' });
      return;
    }

    try {
      const gamesResp = await fetch(
        `https://games.roblox.com/v2/users/${encodeURIComponent(
          rawId
        )}/games?accessFilter=2&limit=10&sortOrder=Asc`,
        { headers: { Accept: 'application/json' } }
      );
      if (!gamesResp.ok) {
        res.json({ data: [] });
        return;
      }
      const gamesJson = (await gamesResp.json()) as {
        data?: Array<{
          id?: number;
          name?: string;
          rootPlace?: { id?: number };
          placeVisits?: number;
        }>;
      };

      const rawGames = (gamesJson.data ?? []).filter(
        (g): g is { id: number; name: string; rootPlace?: { id?: number }; placeVisits?: number } =>
          typeof g.id === 'number' && typeof g.name === 'string' && g.name.trim().length > 0
      );

      if (rawGames.length === 0) {
        res.json({ data: [] });
        return;
      }

      const universeIds = rawGames.map((g) => g.id);
      const thumbMap = new Map<number, string>();
      try {
        const thumbResp = await fetch(
          `https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${encodeURIComponent(
            universeIds.join(',')
          )}&countPerUniverse=1&defaults=true&size=768x432&format=Png&isCircular=false`,
          { headers: { Accept: 'application/json' } }
        );
        if (thumbResp.ok) {
          const thumbJson = (await thumbResp.json()) as {
            data?: Array<{
              universeId?: number;
              thumbnails?: Array<{ imageUrl?: string }>;
            }>;
          };
          for (const entry of thumbJson.data ?? []) {
            const url = entry.thumbnails?.[0]?.imageUrl;
            if (typeof entry.universeId === 'number' && isSafeRobloxCdnUrl(url)) {
              thumbMap.set(entry.universeId, url);
            }
          }
        }
      } catch {
        // Ignore thumbnail failures
      }

      const missingIds = universeIds.filter((id) => !thumbMap.has(id));
      if (missingIds.length > 0) {
        try {
          const iconResp = await fetch(
            `https://thumbnails.roblox.com/v1/games/icons?universeIds=${encodeURIComponent(
              missingIds.join(',')
            )}&returnPolicy=PlaceHolder&size=512x512&format=Png&isCircular=false`,
            { headers: { Accept: 'application/json' } }
          );
          if (iconResp.ok) {
            const iconJson = (await iconResp.json()) as {
              data?: Array<{ targetId?: number; imageUrl?: string }>;
            };
            for (const entry of iconJson.data ?? []) {
              if (typeof entry.targetId === 'number' && isSafeRobloxCdnUrl(entry.imageUrl)) {
                thumbMap.set(entry.targetId, entry.imageUrl);
              }
            }
          }
        } catch {
          // Ignore icon fallback failures
        }
      }

      res.json({
        data: rawGames.map((g) => ({
          id: g.id,
          name: g.name,
          rootPlaceId: typeof g.rootPlace?.id === 'number' ? g.rootPlace.id : null,
          visits: typeof g.placeVisits === 'number' ? g.placeVisits : 0,
          thumbnailUrl: thumbMap.get(g.id) ?? null,
        })),
      });
    } catch {
      res.json({ data: [] });
    }
  });

  app.post('/api/roblox/asset-prices', async (req, res) => {
    const rawIds = Array.isArray(req.body?.ids) ? req.body.ids : [];
    const ids = rawIds
      .filter((v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v > 0)
      .slice(0, 30);

    if (ids.length === 0) {
      res.json({ prices: {} });
      return;
    }

    try {
      const resp = await fetch('https://catalog.roblox.com/v1/catalog/items/details', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: ids.map((id: number) => ({ itemType: 1, id })),
        }),
      });
      if (!resp.ok) {
        res.json({ prices: {} });
        return;
      }
      const json = (await resp.json()) as {
        data?: Array<{ id?: number; price?: number | null; lowestPrice?: number | null }>;
      };
      const prices: Record<string, number | null> = {};
      for (const item of json.data ?? []) {
        if (typeof item.id === 'number') {
          const val =
            typeof item.price === 'number'
              ? item.price
              : typeof item.lowestPrice === 'number'
                ? item.lowestPrice
                : null;
          prices[String(item.id)] = val;
        }
      }
      res.json({ prices });
    } catch {
      res.json({ prices: {} });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
