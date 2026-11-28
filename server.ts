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

const VALID_USERNAME_RE = /^[a-zA-Z0-9_]{1,32}$/;
const VALID_USER_ID_RE = /^\d{1,16}$/;
const VALID_SEARCH_RE = /^[\p{L}\p{N}_.\- ]{1,32}$/u;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const avatarCache = new Map<number, CacheEntry<string>>();
const userCache = new Map<string, CacheEntry<RobloxUserLookup>>();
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
  for (const id of userIds.slice(0, 25)) {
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
