interface Env {
  ASSETS: {
    fetch: (input: Request | URL | string) => Promise<Response>;
  };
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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Check API routes FIRST before serving static assets / index.html
    if (url.pathname === '/api/site-status') {
      return jsonResponse(
        {
          fakeDeleted: false,
          updatedAt: Date.now(),
          authConfigured: false,
          persistent: false,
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
