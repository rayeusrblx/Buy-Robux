interface KVNamespaceLike {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string) => Promise<void>;
  delete?: (key: string) => Promise<void>;
}

interface Env {
  ASSETS: {
    fetch: (input: Request | URL | string) => Promise<Response>;
  };
  SITE_STATUS_KV?: KVNamespaceLike;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  KEY_ADMIN_PASSCODE?: string;
  KEY_ADMIN_SECRET?: string;
}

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

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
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
  const uniqueIds = Array.from(new Set(userIds.map((id) => Math.trunc(id)))).slice(0, 50);
  if (uniqueIds.length === 0) return map;

  try {
    const resp = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${encodeURIComponent(
        uniqueIds.join(',')
      )}&size=150x150&format=Png&isCircular=false`,
      { headers: { Accept: 'application/json' } }
    );
    if (!resp.ok) return map;
    const json = (await resp.json()) as {
      data?: Array<{ targetId?: number; imageUrl?: string }>;
    };
    for (const item of json.data ?? []) {
      if (typeof item.targetId === 'number' && isSafeRobloxCdnUrl(item.imageUrl)) {
        map.set(item.targetId, item.imageUrl);
      }
    }
  } catch {
    // Ignore thumbnail lookup failures
  }
  return map;
}

async function fetchExactUserByUsername(
  clean: string
): Promise<{
  id: number;
  name: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  created?: string;
} | null> {
  if (!VALID_USERNAME_RE.test(clean)) return null;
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
  const resp = await fetch(`https://users.roblox.com/v1/users/${encodeURIComponent(cleanId)}`, {
    headers: { Accept: 'application/json' },
  });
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
  return null;
}

async function handleRobloxUser(url: URL): Promise<Response> {
  const rawQuery = url.searchParams.get('query') ?? '';
  const clean = rawQuery.replace(/^@/, '').trim();

  if (!clean || (!VALID_USERNAME_RE.test(clean) && !VALID_USER_ID_RE.test(clean))) {
    return jsonResponse({ error: 'Enter a valid Roblox username or numeric User ID.' }, 400);
  }

  try {
    const userRecord = VALID_USER_ID_RE.test(clean)
      ? await fetchExactUserById(clean)
      : await fetchExactUserByUsername(clean);

    if (!userRecord) {
      return jsonResponse({ error: `Roblox user "${clean}" was not found.` }, 404);
    }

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

    const payload: RobloxUserLookup = {
      id: userRecord.id,
      username: userRecord.name,
      displayName: userRecord.displayName,
      hasVerifiedBadge: userRecord.hasVerifiedBadge,
      avatarUrl: avatarMap.get(userRecord.id) ?? null,
      createdYear,
      friendsCount: typeof friendsResult?.count === 'number' ? friendsResult.count : null,
    };

    return jsonResponse(payload, 200);
  } catch {
    return jsonResponse({ error: 'Unable to reach Roblox profile servers right now.' }, 502);
  }
}

const WORKER_EXCLUDED_WEARING_TYPES = new Set([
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

async function handleRobloxProfile(url: URL): Promise<Response> {
  const rawQuery = url.searchParams.get('query') ?? '';
  const clean = rawQuery.replace(/^@/, '').trim();

  if (!clean || (!VALID_USERNAME_RE.test(clean) && !VALID_USER_ID_RE.test(clean))) {
    return jsonResponse({ error: 'Enter a valid Roblox username or numeric User ID.' }, 400);
  }

  try {
    const userRecord = VALID_USER_ID_RE.test(clean)
      ? await fetchExactUserById(clean)
      : await fetchExactUserByUsername(clean);

    if (!userRecord) {
      return jsonResponse({ error: `Roblox profile "${clean}" was not found.` }, 404);
    }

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
        !WORKER_EXCLUDED_WEARING_TYPES.has(a.assetType?.name ?? '')
    );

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
        // Ignore thumbnail failures
      }
    }

    const rawFullUrl = fullBodyJson?.data?.[0]?.imageUrl;
    return jsonResponse(
      {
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
        currentlyWearing: rawAssets.map((a) => ({
          id: a.id,
          name: a.name,
          assetType: a.assetType?.name ?? 'Accessory',
          imageUrl: assetThumbMap.get(a.id) ?? null,
        })),
      },
      200
    );
  } catch {
    return jsonResponse({ error: 'Unable to reach Roblox profile servers right now.' }, 502);
  }
}

async function handleRobloxFriends(url: URL): Promise<Response> {
  const rawId = (url.searchParams.get('userId') ?? '').trim();
  if (!VALID_USER_ID_RE.test(rawId)) {
    return jsonResponse({ error: 'Valid numeric userId is required.' }, 400);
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
      return jsonResponse(
        { count: typeof countResp?.count === 'number' ? countResp.count : 0, data: [] },
        200
      );
    }

    const friendIds = rawFriends.map((f) => f.id);
    const [headshotMap, usersBatchJson] = await Promise.all([
      fetchBatchAvatarHeadshots(friendIds),
      fetch('https://users.roblox.com/v1/users', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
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

    return jsonResponse(
      { count: typeof countResp?.count === 'number' ? countResp.count : items.length, data: items },
      200
    );
  } catch {
    return jsonResponse({ error: 'Unable to reach Roblox friends servers right now.' }, 502);
  }
}

async function handleRobloxUserGames(url: URL): Promise<Response> {
  const rawId = (url.searchParams.get('userId') ?? '').trim();
  if (!VALID_USER_ID_RE.test(rawId)) {
    return jsonResponse({ error: 'Valid numeric userId is required.' }, 400);
  }

  try {
    const gamesResp = await fetch(
      `https://games.roblox.com/v2/users/${encodeURIComponent(
        rawId
      )}/games?accessFilter=2&limit=10&sortOrder=Asc`,
      { headers: { Accept: 'application/json' } }
    );
    if (!gamesResp.ok) {
      return jsonResponse({ data: [] }, 200);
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
      return jsonResponse({ data: [] }, 200);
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
          data?: Array<{ universeId?: number; thumbnails?: Array<{ imageUrl?: string }> }>;
        };
        for (const entry of thumbJson.data ?? []) {
          const urlVal = entry.thumbnails?.[0]?.imageUrl;
          if (typeof entry.universeId === 'number' && isSafeRobloxCdnUrl(urlVal)) {
            thumbMap.set(entry.universeId, urlVal);
          }
        }
      }
    } catch {
      // Ignore thumbnail failures
    }

    return jsonResponse(
      {
        data: rawGames.map((g) => ({
          id: g.id,
          name: g.name,
          rootPlaceId: typeof g.rootPlace?.id === 'number' ? g.rootPlace.id : null,
          visits: typeof g.placeVisits === 'number' ? g.placeVisits : 0,
          thumbnailUrl: thumbMap.get(g.id) ?? null,
        })),
      },
      200
    );
  } catch {
    return jsonResponse({ data: [] }, 200);
  }
}

async function handleRobloxAssetPrices(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as { ids?: unknown };
    const rawIds = Array.isArray(body.ids) ? body.ids : [];
    const ids = rawIds
      .filter((v): v is number => typeof v === 'number' && Number.isInteger(v) && v > 0)
      .slice(0, 30);

    if (ids.length === 0) {
      return jsonResponse({ prices: {} }, 200);
    }

    const resp = await fetch('https://catalog.roblox.com/v1/catalog/items/details', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: ids.map((id) => ({ itemType: 1, id })) }),
    });
    if (!resp.ok) {
      return jsonResponse({ prices: {} }, 200);
    }
    const json = (await resp.json()) as {
      data?: Array<{ id?: number; price?: number | null; lowestPrice?: number | null }>;
    };
    const prices: Record<string, number | null> = {};
    for (const item of json.data ?? []) {
      if (typeof item.id === 'number') {
        prices[String(item.id)] =
          typeof item.price === 'number'
            ? item.price
            : typeof item.lowestPrice === 'number'
              ? item.lowestPrice
              : null;
      }
    }
    return jsonResponse({ prices }, 200);
  } catch {
    return jsonResponse({ prices: {} }, 200);
  }
}

async function handleRobloxSearch(url: URL): Promise<Response> {
  const rawQuery = url.searchParams.get('query') ?? '';
  const clean = rawQuery.replace(/^@/, '').trim();

  if (!clean || !VALID_SEARCH_RE.test(clean)) {
    return jsonResponse({ data: [] }, 200);
  }

  try {
    const exactPromise = VALID_USER_ID_RE.test(clean)
      ? fetchExactUserById(clean)
      : VALID_USERNAME_RE.test(clean)
        ? fetchExactUserByUsername(clean)
        : Promise.resolve(null);

    const keywordPromise =
      clean.length >= 3
        ? fetch(
            `https://users.roblox.com/v1/users/search?keyword=${encodeURIComponent(clean)}&limit=25`,
            { headers: { Accept: 'application/json' } }
          )
            .then(async (resp) => {
              if (!resp.ok) return [];
              const json = (await resp.json()) as {
                data?: Array<{
                  id?: number;
                  name?: string;
                  displayName?: string;
                  hasVerifiedBadge?: boolean;
                }>;
              };
              return (json.data ?? [])
                .filter(
                  (u): u is { id: number; name: string; displayName?: string; hasVerifiedBadge?: boolean } =>
                    typeof u.id === 'number' && typeof u.name === 'string'
                )
                .map((u) => ({
                  id: u.id,
                  name: u.name,
                  displayName: u.displayName || u.name,
                  hasVerifiedBadge: Boolean(u.hasVerifiedBadge),
                }));
            })
            .catch(() => [])
        : Promise.resolve([]);

    const [exactMatch, keywordUsers] = await Promise.all([exactPromise, keywordPromise]);

    const combined = new Map<
      number,
      { id: number; name: string; displayName: string; hasVerifiedBadge: boolean }
    >();
    if (exactMatch) {
      combined.set(exactMatch.id, exactMatch);
    }
    for (const u of keywordUsers) {
      if (!combined.has(u.id)) {
        combined.set(u.id, u);
      }
    }

    const ordered = Array.from(combined.values()).sort((a, b) => {
      const aExact = a.name.toLowerCase() === clean.toLowerCase() ? 1 : 0;
      const bExact = b.name.toLowerCase() === clean.toLowerCase() ? 1 : 0;
      return bExact - aExact;
    });

    const avatarMap = await fetchBatchAvatarHeadshots(ordered.map((u) => u.id));
    const data: RobloxSearchPerson[] = ordered.map((u) => ({
      id: u.id,
      username: u.name,
      displayName: u.displayName,
      hasVerifiedBadge: u.hasVerifiedBadge,
      avatarUrl: avatarMap.get(u.id) ?? null,
    }));

    return jsonResponse({ data }, 200);
  } catch {
    return jsonResponse({ error: 'Unable to reach Roblox search servers right now.' }, 502);
  }
}

interface WorkerSiteState {
  fakeDeleted: boolean;
  updatedAt: number;
  adminPasscodeSalt?: string;
  adminPasscodeHash?: string;
  adminPasscodeAlgo?: 'pbkdf2-v1';
  hmacSecret?: string;
}

interface WorkerAccessKey {
  id: string;
  key: string;
  durationLabel: string;
  durationMs: number | null;
  createdAt: number;
  expiresAt: number | null;
}

const SITE_STATE_CACHE_KEY = 'https://site-status.internal/v1/state.json';
const SITE_STATE_KV_KEY = 'site-status-v1';
const ACCESS_KEYS_CACHE_KEY = 'https://site-status.internal/v1/keys.json';
const ACCESS_KEYS_KV_KEY = 'access-keys-v1';
const ACCESS_KEY_ITEM_PREFIX = 'access-key-v1:';
const ACCESS_KEY_LOWER_PREFIX = 'access-key-lower-v1:';
const VALID_WORKER_KEY_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

function hasSupabaseConfig(env: Env): boolean {
  return Boolean((env.SUPABASE_URL ?? '').trim() && (env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim());
}

function hasPersistentStorage(env: Env): boolean {
  return Boolean(env.SITE_STATUS_KV) || hasSupabaseConfig(env);
}

async function supabaseKvGet(env: Env, docKey: string): Promise<string | null> {
  const baseUrl = (env.SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
  if (!baseUrl || !serviceKey) return null;
  try {
    const resp = await fetch(
      `${baseUrl}/rest/v1/app_kv?key=eq.${encodeURIComponent(docKey)}&select=value&limit=1`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          Accept: 'application/json',
        },
      }
    );
    if (!resp.ok) return null;
    const rows = (await resp.json()) as Array<{ value?: unknown }>;
    const val = rows?.[0]?.value;
    return typeof val === 'string' ? val : val !== undefined && val !== null ? JSON.stringify(val) : null;
  } catch {
    return null;
  }
}

async function supabaseKvPut(env: Env, docKey: string, serialized: string): Promise<void> {
  const baseUrl = (env.SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
  if (!baseUrl || !serviceKey) return;
  try {
    await fetch(`${baseUrl}/rest/v1/app_kv?on_conflict=key`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify([{ key: docKey, value: serialized }]),
    });
  } catch {
    // Ignore Supabase REST write failure
  }
}

const workerRateLimits = new Map<string, { count: number; resetAt: number }>();

function checkWorkerRateLimit(request: Request): boolean {
  const ip =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For') ||
    'unknown';
  const now = Date.now();
  const entry = workerRateLimits.get(ip);
  if (!entry || entry.resetAt <= now) {
    workerRateLimits.set(ip, { count: 1, resetAt: now + 60 * 1000 });
    return true;
  }
  if (entry.count >= 25) {
    return false;
  }
  entry.count += 1;
  return true;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16) & 0xff;
  }
  return out;
}

function getEdgeCache(): Cache | null {
  try {
    const cacheStorage = caches as unknown as { default?: Cache };
    return cacheStorage?.default ?? null;
  } catch {
    return null;
  }
}

let memorySiteState: WorkerSiteState | null = null;
let memoryKeys: WorkerAccessKey[] | null = null;

async function loadWorkerSiteState(env: Env): Promise<WorkerSiteState> {
  if (env.SITE_STATUS_KV) {
    try {
      const raw = await env.SITE_STATUS_KV.get(SITE_STATE_KV_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WorkerSiteState>;
        return {
          fakeDeleted: Boolean(parsed.fakeDeleted),
          updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
          adminPasscodeSalt: parsed.adminPasscodeSalt,
          adminPasscodeHash: parsed.adminPasscodeHash,
          adminPasscodeAlgo: parsed.adminPasscodeAlgo,
          hmacSecret: parsed.hmacSecret,
        };
      }
    } catch {
      // Ignore KV read failure
    }
  } else if (hasSupabaseConfig(env)) {
    const raw = await supabaseKvGet(env, SITE_STATE_KV_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<WorkerSiteState>;
        return {
          fakeDeleted: Boolean(parsed.fakeDeleted),
          updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
          adminPasscodeSalt: parsed.adminPasscodeSalt,
          adminPasscodeHash: parsed.adminPasscodeHash,
          adminPasscodeAlgo: parsed.adminPasscodeAlgo,
          hmacSecret: parsed.hmacSecret,
        };
      } catch {
        // Ignore parse failure
      }
    }
  } else if (memorySiteState) {
    return memorySiteState;
  }

  const edgeCache = getEdgeCache();
  if (edgeCache) {
    try {
      const cached = await edgeCache.match(SITE_STATE_CACHE_KEY);
      if (cached) {
        const parsed = (await cached.json()) as Partial<WorkerSiteState>;
        return {
          fakeDeleted: Boolean(parsed.fakeDeleted),
          updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
          adminPasscodeSalt: parsed.adminPasscodeSalt,
          adminPasscodeHash: parsed.adminPasscodeHash,
          adminPasscodeAlgo: parsed.adminPasscodeAlgo,
          hmacSecret: parsed.hmacSecret,
        };
      }
    } catch {
      // Ignore cache read failure
    }
  }

  return { fakeDeleted: false, updatedAt: Date.now() };
}

async function saveWorkerSiteState(env: Env, state: WorkerSiteState): Promise<void> {
  const serialized = JSON.stringify(state);
  if (env.SITE_STATUS_KV) {
    try {
      await env.SITE_STATUS_KV.put(SITE_STATE_KV_KEY, serialized);
    } catch {
      // Ignore KV write failure
    }
  } else if (hasSupabaseConfig(env)) {
    await supabaseKvPut(env, SITE_STATE_KV_KEY, serialized);
  } else {
    memorySiteState = state;
  }

  const edgeCache = getEdgeCache();
  if (edgeCache) {
    try {
      await edgeCache.put(
        SITE_STATE_CACHE_KEY,
        new Response(serialized, {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'public, max-age=31536000',
          },
        })
      );
    } catch {
      // Ignore cache write failure
    }
  }
}

function sanitizeWorkerKeys(rawList: unknown): WorkerAccessKey[] {
  if (!Array.isArray(rawList)) return [];
  const cleaned: WorkerAccessKey[] = [];
  for (const entry of rawList) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<WorkerAccessKey>;
    if (
      typeof item.id === 'string' &&
      VALID_WORKER_KEY_ID_RE.test(item.id) &&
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

async function loadWorkerKeys(env: Env): Promise<WorkerAccessKey[]> {
  if (env.SITE_STATUS_KV) {
    try {
      const raw = await env.SITE_STATUS_KV.get(ACCESS_KEYS_KV_KEY);
      if (raw) {
        return sanitizeWorkerKeys(JSON.parse(raw));
      }
    } catch {
      // Ignore KV read failure
    }
  } else if (hasSupabaseConfig(env)) {
    const raw = await supabaseKvGet(env, ACCESS_KEYS_KV_KEY);
    if (raw) {
      try {
        return sanitizeWorkerKeys(JSON.parse(raw));
      } catch {
        // Ignore parse error
      }
    }
  } else if (memoryKeys) {
    return memoryKeys;
  }

  const edgeCache = getEdgeCache();
  if (edgeCache) {
    try {
      const cached = await edgeCache.match(ACCESS_KEYS_CACHE_KEY);
      if (cached) {
        return sanitizeWorkerKeys(await cached.json());
      }
    } catch {
      // Ignore cache read failure
    }
  }

  return [];
}

async function saveWorkerKeys(env: Env, keys: WorkerAccessKey[]): Promise<void> {
  const sliced = keys.slice(0, 500);
  const serialized = JSON.stringify(sliced);
  if (env.SITE_STATUS_KV) {
    try {
      await env.SITE_STATUS_KV.put(ACCESS_KEYS_KV_KEY, serialized);
    } catch {
      // Ignore KV write failure
    }
  } else if (hasSupabaseConfig(env)) {
    await supabaseKvPut(env, ACCESS_KEYS_KV_KEY, serialized);
  } else {
    memoryKeys = sliced;
  }

  const edgeCache = getEdgeCache();
  if (edgeCache) {
    try {
      await edgeCache.put(
        ACCESS_KEYS_CACHE_KEY,
        new Response(serialized, {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'public, max-age=31536000',
          },
        })
      );
    } catch {
      // Ignore cache write failure
    }
  }
}

async function loadSingleWorkerKeyByKv(env: Env, rawKey: string): Promise<WorkerAccessKey | null> {
  if (!env.SITE_STATUS_KV) return null;
  const exactId = await sha256Hex(rawKey);
  const lowerId = await sha256Hex(rawKey.toLowerCase());
  try {
    const exactRaw = await env.SITE_STATUS_KV.get(`${ACCESS_KEY_ITEM_PREFIX}${exactId}`);
    if (exactRaw) {
      const parsed = sanitizeWorkerKeys([JSON.parse(exactRaw)]);
      if (parsed[0]) return parsed[0];
    }
    const lowerRaw = await env.SITE_STATUS_KV.get(`${ACCESS_KEY_LOWER_PREFIX}${lowerId}`);
    if (lowerRaw) {
      const parsed = sanitizeWorkerKeys([JSON.parse(lowerRaw)]);
      if (parsed[0]) return parsed[0];
    }
  } catch {
    // Ignore KV per-key read failure
  }
  return null;
}

async function saveSingleWorkerKeyKv(env: Env, item: WorkerAccessKey): Promise<void> {
  if (!env.SITE_STATUS_KV) return;
  const lowerId = await sha256Hex(item.key.toLowerCase());
  const serialized = JSON.stringify(item);
  try {
    await Promise.all([
      env.SITE_STATUS_KV.put(`${ACCESS_KEY_ITEM_PREFIX}${item.id}`, serialized),
      env.SITE_STATUS_KV.put(`${ACCESS_KEY_LOWER_PREFIX}${lowerId}`, serialized),
    ]);
  } catch {
    // Ignore KV per-key write failure
  }
}

async function deleteSingleWorkerKeyKv(env: Env, item: WorkerAccessKey | undefined, id: string): Promise<void> {
  if (!env.SITE_STATUS_KV) return;
  try {
    if (env.SITE_STATUS_KV.delete) {
      await env.SITE_STATUS_KV.delete(`${ACCESS_KEY_ITEM_PREFIX}${id}`);
      if (item) {
        const lowerId = await sha256Hex(item.key.toLowerCase());
        await env.SITE_STATUS_KV.delete(`${ACCESS_KEY_LOWER_PREFIX}${lowerId}`);
      }
    } else {
      await env.SITE_STATUS_KV.put(`${ACCESS_KEY_ITEM_PREFIX}${id}`, '');
      if (item) {
        const lowerId = await sha256Hex(item.key.toLowerCase());
        await env.SITE_STATUS_KV.put(`${ACCESS_KEY_LOWER_PREFIX}${lowerId}`, '');
      }
    }
  } catch {
    // Ignore KV per-key delete failure
  }
}

async function sha256Hex(value: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return toHex(new Uint8Array(buf));
}

async function hashWorkerPasscodePbkdf2(passcode: string, saltHex: string): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passcode),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const saltBytes = hexToBytes(saltHex);
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return toHex(new Uint8Array(bits));
}

async function hashWorkerPasscodeLegacy(passcode: string, saltHex: string): Promise<string> {
  return sha256Hex(`${saltHex}:${passcode}`);
}

function constantTimeStrEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function signWorkerToken(secret: string, expiresAt: number): Promise<string> {
  const payload = String(expiresAt);
  const key = await importHmacKey(secret);
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return `${payload}.${toHex(new Uint8Array(sigBuf))}`;
}

async function verifyWorkerToken(secret: string | undefined, authHeader: string | null): Promise<boolean> {
  if (!secret || !authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const dot = token.indexOf('.');
  if (dot <= 0) return false;
  const expStr = token.slice(0, dot);
  const sigHex = token.slice(dot + 1);
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Date.now() || !/^[a-f0-9]+$/i.test(sigHex)) return false;

  const key = await importHmacKey(secret);
  const sigBytes = hexToBytes(sigHex);
  return crypto.subtle.verify(
    'HMAC',
    key,
    sigBytes.buffer as ArrayBuffer,
    new TextEncoder().encode(expStr)
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Check API routes FIRST before serving static assets / index.html
    if (url.pathname === '/api/site-status' && request.method === 'GET') {
      const state = await loadWorkerSiteState(env);
      const persistent = hasPersistentStorage(env);
      return jsonResponse(
        {
          fakeDeleted: state.fakeDeleted,
          updatedAt: state.updatedAt,
          authConfigured: Boolean((env.KEY_ADMIN_PASSCODE ?? '').trim() || state.adminPasscodeHash),
          persistent,
        },
        200
      );
    }

    if (url.pathname === '/api/admin/session' && request.method === 'GET') {
      const state = await loadWorkerSiteState(env);
      const secret = (env.KEY_ADMIN_SECRET ?? '').trim() || state.hmacSecret;
      const authenticated = await verifyWorkerToken(secret, request.headers.get('Authorization'));
      return jsonResponse({ authenticated }, 200);
    }

    if (url.pathname === '/api/admin/claim' && request.method === 'POST') {
      if (!checkWorkerRateLimit(request)) {
        return jsonResponse({ error: 'Too many attempts. Wait a minute and try again.' }, 429);
      }
      const state = await loadWorkerSiteState(env);
      const envCode = (env.KEY_ADMIN_PASSCODE ?? '').trim();
      if (envCode || state.adminPasscodeHash) {
        return jsonResponse({ error: 'Admin passcode is already configured.' }, 409);
      }
      const body = (await request.json().catch(() => ({}))) as { passcode?: unknown };
      const raw = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      if (raw.length < 4 || raw.length > 128) {
        return jsonResponse({ error: 'Passcode must be between 4 and 128 characters.' }, 400);
      }
      const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
      const hash = await hashWorkerPasscodePbkdf2(raw, salt);
      const hmacSecret = (env.KEY_ADMIN_SECRET ?? '').trim() || toHex(crypto.getRandomValues(new Uint8Array(32)));
      const nextState: WorkerSiteState = {
        ...state,
        adminPasscodeSalt: salt,
        adminPasscodeHash: hash,
        adminPasscodeAlgo: 'pbkdf2-v1',
        hmacSecret,
        updatedAt: Date.now(),
      };
      await saveWorkerSiteState(env, nextState);
      const token = await signWorkerToken(hmacSecret, Date.now() + 24 * 60 * 60 * 1000);
      return jsonResponse({ ok: true, token }, 200);
    }

    if (url.pathname === '/api/admin/login' && request.method === 'POST') {
      if (!checkWorkerRateLimit(request)) {
        return jsonResponse({ error: 'Too many attempts. Wait a minute and try again.' }, 429);
      }
      const state = await loadWorkerSiteState(env);
      const envCode = (env.KEY_ADMIN_PASSCODE ?? '').trim();
      if (!envCode && !state.adminPasscodeHash) {
        return jsonResponse({ error: 'Admin passcode has not been set up yet.' }, 409);
      }
      const body = (await request.json().catch(() => ({}))) as { passcode?: unknown };
      const candidate = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      let valid = false;
      if (envCode) {
        valid = constantTimeStrEqual(await sha256Hex(candidate), await sha256Hex(envCode));
      } else if (state.adminPasscodeSalt && state.adminPasscodeHash) {
        const derived =
          state.adminPasscodeAlgo === 'pbkdf2-v1'
            ? await hashWorkerPasscodePbkdf2(candidate, state.adminPasscodeSalt)
            : await hashWorkerPasscodeLegacy(candidate, state.adminPasscodeSalt);
        valid = constantTimeStrEqual(derived, state.adminPasscodeHash);
      }
      if (!candidate || !valid) {
        return jsonResponse({ error: 'Incorrect admin passcode.' }, 401);
      }
      const hmacSecret = (env.KEY_ADMIN_SECRET ?? '').trim() || state.hmacSecret || toHex(crypto.getRandomValues(new Uint8Array(32)));
      if (!state.hmacSecret) {
        await saveWorkerSiteState(env, { ...state, hmacSecret });
      }
      const token = await signWorkerToken(hmacSecret, Date.now() + 24 * 60 * 60 * 1000);
      return jsonResponse({ ok: true, token }, 200);
    }

    if (url.pathname === '/api/admin/logout' && request.method === 'POST') {
      return jsonResponse({ ok: true }, 200);
    }

    if (url.pathname === '/api/site-status' && request.method === 'POST') {
      const state = await loadWorkerSiteState(env);
      const secret = (env.KEY_ADMIN_SECRET ?? '').trim() || state.hmacSecret;
      const valid = await verifyWorkerToken(secret, request.headers.get('Authorization'));
      if (!valid) {
        return jsonResponse({ error: 'Admin authentication required.' }, 401);
      }
      const body = (await request.json().catch(() => ({}))) as { fakeDeleted?: unknown };
      if (typeof body.fakeDeleted !== 'boolean') {
        return jsonResponse({ error: 'Invalid site status payload.' }, 400);
      }
      const nextState: WorkerSiteState = {
        ...state,
        fakeDeleted: body.fakeDeleted,
        updatedAt: Date.now(),
      };
      await saveWorkerSiteState(env, nextState);
      return jsonResponse(
        {
          fakeDeleted: nextState.fakeDeleted,
          updatedAt: nextState.updatedAt,
          authConfigured: true,
          persistent: hasPersistentStorage(env),
        },
        200
      );
    }

    if (url.pathname === '/api/site-status/restore' && request.method === 'POST') {
      if (!checkWorkerRateLimit(request)) {
        return jsonResponse({ error: 'Too many attempts. Wait a minute and try again.' }, 429);
      }
      const body = (await request.json().catch(() => ({}))) as { heldMs?: unknown };
      const heldMs = typeof body.heldMs === 'number' ? body.heldMs : 0;
      if (!Number.isFinite(heldMs) || heldMs < 5000) {
        return jsonResponse({ error: 'Hold for 5 seconds to restore.' }, 400);
      }
      const state = await loadWorkerSiteState(env);
      const nextState: WorkerSiteState = {
        ...state,
        fakeDeleted: false,
        updatedAt: Date.now(),
      };
      await saveWorkerSiteState(env, nextState);
      return jsonResponse(
        {
          fakeDeleted: false,
          updatedAt: nextState.updatedAt,
          authConfigured: Boolean((env.KEY_ADMIN_PASSCODE ?? '').trim() || nextState.adminPasscodeHash),
          persistent: hasPersistentStorage(env),
        },
        200
      );
    }

    if (url.pathname === '/api/keys/verify' && request.method === 'POST') {
      if (!checkWorkerRateLimit(request)) {
        return jsonResponse({ ok: false, error: 'Too many key attempts. Wait a minute and try again.' }, 429);
      }
      const body = (await request.json().catch(() => ({}))) as { key?: unknown };
      const rawKey = typeof body.key === 'string' ? body.key.trim() : '';
      if (!rawKey || rawKey.length > 128) {
        return jsonResponse({ ok: false, error: 'Invalid access key.' }, 400);
      }
      const keys = await loadWorkerKeys(env);
      const keyId = await sha256Hex(rawKey);
      const lower = rawKey.toLowerCase();
      let match =
        keys.find((item) => item.id === keyId && item.key === rawKey) ??
        keys.find((item) => item.key.toLowerCase() === lower) ??
        null;
      if (!match) {
        match = await loadSingleWorkerKeyByKv(env, rawKey);
      }
      if (!match) {
        return jsonResponse(
          { ok: false, error: 'Invalid access key. Try again or create one in Admin Panel.' },
          404
        );
      }
      if (match.expiresAt !== null && match.expiresAt <= Date.now()) {
        return jsonResponse(
          { ok: false, error: 'This key has expired. Create a new key in Admin Panel.' },
          403
        );
      }
      return jsonResponse({ ok: true, item: match }, 200);
    }

    if (url.pathname.startsWith('/api/keys/status/') && request.method === 'GET') {
      const id = decodeURIComponent(url.pathname.slice('/api/keys/status/'.length)).trim();
      if (!VALID_WORKER_KEY_ID_RE.test(id)) {
        return jsonResponse({ active: false, reason: 'deleted' }, 400);
      }
      const keys = await loadWorkerKeys(env);
      let match: WorkerAccessKey | null = keys.find((item) => item.id === id) ?? null;
      if (!match && env.SITE_STATUS_KV) {
        try {
          const singleRaw = await env.SITE_STATUS_KV.get(`${ACCESS_KEY_ITEM_PREFIX}${id}`);
          if (singleRaw) {
            match = sanitizeWorkerKeys([JSON.parse(singleRaw)])[0] ?? null;
          }
        } catch {
          // Ignore
        }
      }
      if (!match) {
        return jsonResponse({ active: false, reason: 'deleted' }, 200);
      }
      if (match.expiresAt !== null && match.expiresAt <= Date.now()) {
        return jsonResponse({ active: false, reason: 'expired', expiresAt: match.expiresAt }, 200);
      }
      return jsonResponse({ active: true, expiresAt: match.expiresAt }, 200);
    }

    if (url.pathname === '/api/keys' && request.method === 'GET') {
      const state = await loadWorkerSiteState(env);
      const secret = (env.KEY_ADMIN_SECRET ?? '').trim() || state.hmacSecret;
      const valid = await verifyWorkerToken(secret, request.headers.get('Authorization'));
      if (!valid) {
        return jsonResponse({ error: 'Admin authentication required.' }, 401);
      }
      const keys = await loadWorkerKeys(env);
      return jsonResponse({ items: keys, persistent: hasPersistentStorage(env) }, 200);
    }

    if (url.pathname === '/api/keys' && request.method === 'POST') {
      const state = await loadWorkerSiteState(env);
      const secret = (env.KEY_ADMIN_SECRET ?? '').trim() || state.hmacSecret;
      const valid = await verifyWorkerToken(secret, request.headers.get('Authorization'));
      if (!valid) {
        return jsonResponse({ error: 'Admin authentication required.' }, 401);
      }
      const body = (await request.json().catch(() => ({}))) as {
        key?: unknown;
        durationMs?: unknown;
        durationLabel?: unknown;
      };
      const rawKey = typeof body.key === 'string' ? body.key.trim() : '';
      if (!rawKey || rawKey.length > 128) {
        return jsonResponse({ error: 'Key must be between 1 and 128 characters.' }, 400);
      }
      const rawLabel =
        typeof body.durationLabel === 'string' ? body.durationLabel.trim().slice(0, 64) : '';
      const durationLabel = rawLabel || 'Lifetime';
      const durationMs =
        typeof body.durationMs === 'number' && Number.isFinite(body.durationMs) && body.durationMs > 0
          ? Math.round(body.durationMs)
          : null;

      const keys = await loadWorkerKeys(env);
      const keyId = await sha256Hex(rawKey);
      const now = Date.now();
      const existing = keys.find(
        (item) => item.id === keyId || item.key.toLowerCase() === rawKey.toLowerCase()
      );
      if (existing && (existing.expiresAt === null || existing.expiresAt > now)) {
        return jsonResponse({ error: `Key "${rawKey}" already exists.` }, 409);
      }

      const nextItem: WorkerAccessKey = {
        id: keyId,
        key: rawKey,
        durationLabel,
        durationMs,
        createdAt: now,
        expiresAt: durationMs !== null ? now + durationMs : null,
      };
      const nextKeys = [nextItem, ...keys.filter((item) => item.id !== keyId)].slice(0, 500);
      await saveWorkerKeys(env, nextKeys);
      await saveSingleWorkerKeyKv(env, nextItem);
      return jsonResponse({ ok: true, item: nextItem }, 200);
    }

    if (url.pathname.startsWith('/api/keys/') && request.method === 'DELETE') {
      const state = await loadWorkerSiteState(env);
      const secret = (env.KEY_ADMIN_SECRET ?? '').trim() || state.hmacSecret;
      const valid = await verifyWorkerToken(secret, request.headers.get('Authorization'));
      if (!valid) {
        return jsonResponse({ error: 'Admin authentication required.' }, 401);
      }
      const id = decodeURIComponent(url.pathname.slice('/api/keys/'.length)).trim();
      if (!VALID_WORKER_KEY_ID_RE.test(id)) {
        return jsonResponse({ error: 'Invalid key ID.' }, 400);
      }
      const keys = await loadWorkerKeys(env);
      const removed = keys.find((item) => item.id === id);
      const nextKeys = keys.filter((item) => item.id !== id);
      await saveWorkerKeys(env, nextKeys);
      await deleteSingleWorkerKeyKv(env, removed, id);
      return jsonResponse({ ok: true }, 200);
    }

    if (url.pathname === '/api/roblox/profile') {
      return handleRobloxProfile(url);
    }

    if (url.pathname === '/api/roblox/friends') {
      return handleRobloxFriends(url);
    }

    if (url.pathname === '/api/roblox/user-games') {
      return handleRobloxUserGames(url);
    }

    if (url.pathname === '/api/roblox/asset-prices' && request.method === 'POST') {
      return handleRobloxAssetPrices(request);
    }

    if (url.pathname === '/api/roblox/user') {
      return handleRobloxUser(url);
    }

    if (url.pathname === '/api/roblox/search') {
      return handleRobloxSearch(url);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'API route not found.' }, 404);
    }

    // Serve static assets and index.html ONLY for non-API paths
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status === 404 && request.method === 'GET') {
      const indexUrl = new URL('/index.html', url.origin);
      return env.ASSETS.fetch(new Request(indexUrl.toString(), request));
    }
    return assetResponse;
  },
};
