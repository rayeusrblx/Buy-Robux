interface KVNamespaceLike {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string) => Promise<void>;
}

interface Env {
  ASSETS: {
    fetch: (input: Request | URL | string) => Promise<Response>;
  };
  SITE_STATUS_KV?: KVNamespaceLike;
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
  hmacSecret?: string;
}

const SITE_STATE_CACHE_KEY = 'https://site-status.internal/v1/state.json';
const SITE_STATE_KV_KEY = 'site-status-v1';

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function getEdgeCache(): Cache | null {
  try {
    const cacheStorage = caches as unknown as { default?: Cache };
    return cacheStorage?.default ?? null;
  } catch {
    return null;
  }
}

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
          hmacSecret: parsed.hmacSecret,
        };
      }
    } catch {
      // Ignore KV read failure
    }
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

async function sha256Hex(value: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return toHex(new Uint8Array(buf));
}

async function hashWorkerPasscode(passcode: string, saltHex: string): Promise<string> {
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

async function signWorkerToken(secret: string, expiresAt: number): Promise<string> {
  const payload = String(expiresAt);
  const sig = await sha256Hex(`${secret}.${payload}`);
  return `${payload}.${sig}`;
}

async function verifyWorkerToken(secret: string | undefined, authHeader: string | null): Promise<boolean> {
  if (!secret || !authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const dot = token.indexOf('.');
  if (dot <= 0) return false;
  const expStr = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Date.now()) return false;
  const expected = await sha256Hex(`${secret}.${expStr}`);
  return constantTimeStrEqual(sig, expected);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Check API routes FIRST before serving static assets / index.html
    if (url.pathname === '/api/site-status' && request.method === 'GET') {
      const state = await loadWorkerSiteState(env);
      const persistent = Boolean(env.SITE_STATUS_KV || getEdgeCache());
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

    if (url.pathname === '/api/admin/claim' && request.method === 'POST') {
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
      const hash = await hashWorkerPasscode(raw, salt);
      const hmacSecret = (env.KEY_ADMIN_SECRET ?? '').trim() || toHex(crypto.getRandomValues(new Uint8Array(32)));
      const nextState: WorkerSiteState = {
        ...state,
        adminPasscodeSalt: salt,
        adminPasscodeHash: hash,
        hmacSecret,
        updatedAt: Date.now(),
      };
      await saveWorkerSiteState(env, nextState);
      const token = await signWorkerToken(hmacSecret, Date.now() + 24 * 60 * 60 * 1000);
      return jsonResponse({ ok: true, token }, 200);
    }

    if (url.pathname === '/api/admin/login' && request.method === 'POST') {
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
        const derived = await hashWorkerPasscode(candidate, state.adminPasscodeSalt);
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
          persistent: Boolean(env.SITE_STATUS_KV || getEdgeCache()),
        },
        200
      );
    }

    if (url.pathname === '/api/site-status/restore' && request.method === 'POST') {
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
          persistent: Boolean(env.SITE_STATUS_KV || getEdgeCache()),
        },
        200
      );
    }

    if (url.pathname.startsWith('/api/roblox/user')) {
      return handleRobloxUser(url);
    }

    if (url.pathname.startsWith('/api/roblox/search')) {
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
