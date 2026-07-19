import Cookies from "js-cookie";
import type {
  Club,
  ClockAction,
  Fixture,
  FixtureLineups,
  Invite,
  Lineup,
  LineupPlayerInput,
  MatchEvent,
  NewsArticle,
  Paginated,
  PaginationParams,
  Player,
  PlayerProfile,
  Role,
  Standings,
  TokenResponse,
  Tournament,
  User,
} from "@/types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** Default page size for list UIs */
export const PAGE_SIZE = 20;
/** Larger page for dropdowns / pickers that need most options */
export const DROPDOWN_PAGE_SIZE = 100;

// ── Core fetch wrapper ────────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestInit = {},
  auth = false
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (auth) {
    const token = Cookies.get("access_token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
    // Always fetch fresh data — admin edits must show on public detail pages
    cache: "no-store",
  });

  if (!res.ok) {
    if (res.status === 401 && auth) {
      Cookies.remove("access_token");
      Cookies.remove("refresh_token");
      if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
        window.location.href = `/admin/login?from=${encodeURIComponent(window.location.pathname)}`;
      }
    }
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    const detail = err.detail;
    let message = "Request failed";
    if (typeof detail === "string") {
      message = detail;
    } else if (Array.isArray(detail)) {
      message = detail
        .map((d: { msg?: string; loc?: unknown[] }) => d.msg ?? JSON.stringify(d))
        .join("; ");
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function get<T>(path: string, auth = false) {
  return request<T>(path, { method: "GET" }, auth);
}

function post<T>(path: string, body: unknown, auth = false) {
  return request<T>(path, { method: "POST", body: JSON.stringify(body) }, auth);
}

function patch<T>(path: string, body: unknown, auth = false) {
  return request<T>(path, { method: "PATCH", body: JSON.stringify(body) }, auth);
}

function del(path: string, auth = false) {
  return request<void>(path, { method: "DELETE" }, auth);
}

function withPagination(
  params: Record<string, string | undefined>,
  pagination?: PaginationParams
) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") qs.set(k, v);
  }
  qs.set("limit", String(pagination?.limit ?? PAGE_SIZE));
  qs.set("offset", String(pagination?.offset ?? 0));
  return qs.toString();
}

export function emptyPage<T>(limit = PAGE_SIZE, offset = 0): Paginated<T> {
  return { items: [], total: 0, limit, offset, has_more: false };
}

/** Normalize list responses so callers always get a valid Paginated shape. */
export function normalizePage<T>(
  data: unknown,
  limit = PAGE_SIZE,
  offset = 0
): Paginated<T> {
  if (Array.isArray(data)) {
    return {
      items: data as T[],
      total: data.length,
      limit,
      offset,
      has_more: false,
    };
  }
  if (!data || typeof data !== "object") {
    return emptyPage<T>(limit, offset);
  }
  const page = data as Partial<Paginated<T>>;
  const items = Array.isArray(page.items) ? page.items : [];
  return {
    items,
    total: typeof page.total === "number" ? page.total : items.length,
    limit: typeof page.limit === "number" ? page.limit : limit,
    offset: typeof page.offset === "number" ? page.offset : offset,
    has_more: Boolean(page.has_more),
  };
}

async function getPage<T>(
  path: string,
  pagination?: PaginationParams,
  auth = false
): Promise<Paginated<T>> {
  const limit = pagination?.limit ?? PAGE_SIZE;
  const offset = pagination?.offset ?? 0;
  const data = await get<unknown>(path, auth);
  return normalizePage<T>(data, limit, offset);
}

export function pageFromOffset(offset: number, limit = PAGE_SIZE) {
  return Math.floor(offset / limit) + 1;
}

export function offsetFromPage(page: number, limit = PAGE_SIZE) {
  return Math.max(0, (Math.max(1, page) - 1) * limit);
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export const auth = {
  login: (email: string, password: string) =>
    post<TokenResponse>("/auth/login", { email, password }),
  refresh: (refresh_token: string) =>
    post<TokenResponse>("/auth/refresh", { refresh_token }),
  me: () => get<User>("/auth/me", true),
  acceptInvite: (token: string, password: string) =>
    post<TokenResponse>("/auth/accept-invite", { token, password }),
};

export const users = {
  list: (
    params?: { role?: Role; active_only?: boolean },
    pagination?: PaginationParams
  ) =>
    getPage<User>(
      `/users?${withPagination(
        {
          role: params?.role,
          active_only:
            params?.active_only === undefined
              ? undefined
              : String(params.active_only),
        },
        pagination
      )}`,
      pagination,
      true
    ),
  get: (id: string) => get<User>(`/users/${id}`, true),
  update: (
    id: string,
    data: { full_name?: string; is_active?: boolean; club_ids?: string[] }
  ) => patch<User>(`/users/${id}`, data, true),
  listInvites: (pagination?: PaginationParams) =>
    getPage<Invite>(
      `/users/invites?${withPagination({}, pagination)}`,
      pagination,
      true
    ),
  invite: (data: {
    email: string;
    full_name: string;
    role: Role;
    club_ids?: string[];
  }) => post<Invite>("/users/invites", data, true),
  resendInvite: (id: string) =>
    post<Invite>(`/users/invites/${id}/resend`, {}, true),
  inviteLink: (id: string) =>
    post<Invite>(`/users/invites/${id}/link`, {}, true),
  revokeInvite: (id: string) => del(`/users/invites/${id}`, true),
};

// ── Clubs ─────────────────────────────────────────────────────────────────────

export const clubs = {
  list: (active_only = false, pagination?: PaginationParams) =>
    getPage<Club>(
      `/clubs?${withPagination({ active_only: String(active_only) }, pagination)}`,
      pagination
    ),
  get: (id: string) => get<Club>(`/clubs/${id}`),
  squad: (id: string, pagination?: PaginationParams) =>
    getPage<Player>(
      `/clubs/${id}/squad?${withPagination({}, pagination)}`,
      pagination
    ),
  create: (data: Partial<Club>) => post<Club>("/clubs", data, true),
  update: (id: string, data: Partial<Club>) =>
    patch<Club>(`/clubs/${id}`, data, true),
  delete: (id: string) => del(`/clubs/${id}`, true),
};

// ── Players ───────────────────────────────────────────────────────────────────

export const players = {
  list: (club_id?: string, active_only = true, pagination?: PaginationParams) =>
    getPage<Player>(
      `/players?${withPagination(
        { active_only: String(active_only), club_id },
        pagination
      )}`,
      pagination
    ),
  get: (id: string) => get<Player>(`/players/${id}`),
  getProfile: (id: string) => get<PlayerProfile>(`/players/${id}/profile`),
  update: (id: string, data: Partial<Player> | Record<string, unknown>) =>
    patch<Player>(`/players/${id}`, data, true),
  create: (data: Partial<Player> | Record<string, unknown>) =>
    post<Player>("/players", data, true),
  delete: (id: string) => del(`/players/${id}`, true),
};

// ── Tournaments ───────────────────────────────────────────────────────────────

export const tournaments = {
  list: (pagination?: PaginationParams) =>
    getPage<Tournament>(
      `/tournaments?${withPagination({}, pagination)}`,
      pagination
    ),
  current: () => get<Tournament>("/tournaments/current"),
  get: (id: string) => get<Tournament>(`/tournaments/${id}`),
  create: (data: Partial<Tournament>) =>
    post<Tournament>("/tournaments", data, true),
  update: (id: string, data: Partial<Tournament>) =>
    patch<Tournament>(`/tournaments/${id}`, data, true),
  delete: (id: string) => del(`/tournaments/${id}`, true),
  listClubs: (id: string, pagination?: PaginationParams) =>
    getPage<Club>(
      `/tournaments/${id}/clubs?${withPagination({}, pagination)}`,
      pagination
    ),
  addClub: (id: string, club_id: string) =>
    post<void>(`/tournaments/${id}/clubs`, { club_id }, true),
  removeClub: (id: string, club_id: string) =>
    del(`/tournaments/${id}/clubs/${club_id}`, true),
};

// ── Fixtures ──────────────────────────────────────────────────────────────────

export const fixtures = {
  list: (
    params?: {
      tournament_id?: string;
      status?: string;
      round?: string;
      date?: string;
      club_id?: string;
    },
    pagination?: PaginationParams
  ) =>
    getPage<Fixture>(
      `/fixtures?${withPagination(
        {
          tournament_id: params?.tournament_id,
          status: params?.status,
          round: params?.round,
          date: params?.date,
          club_id: params?.club_id,
        },
        pagination
      )}`,
      pagination
    ),
  live: (pagination?: PaginationParams) =>
    getPage<Fixture>(
      `/fixtures/live?${withPagination({}, pagination)}`,
      pagination
    ),
  get: (id: string) => get<Fixture>(`/fixtures/${id}`),
  create: (data: Partial<Fixture>) => post<Fixture>("/fixtures", data, true),
  update: (id: string, data: Partial<Fixture>) =>
    patch<Fixture>(`/fixtures/${id}`, data, true),
  updateClock: (
    id: string,
    data: {
      action: ClockAction;
      minute?: number;
      stoppage_minutes?: number;
    }
  ) => post<Fixture>(`/fixtures/${id}/clock`, data, true),
  delete: (id: string) => del(`/fixtures/${id}`, true),
  getLineups: (id: string) => get<FixtureLineups>(`/fixtures/${id}/lineups`),
  getLineup: (fixtureId: string, clubId: string) =>
    get<Lineup>(`/fixtures/${fixtureId}/lineups/${clubId}`),
  saveLineup: (
    fixtureId: string,
    clubId: string,
    data: { formation: string; players: LineupPlayerInput[] }
  ) =>
    request<Lineup>(
      `/fixtures/${fixtureId}/lineups/${clubId}`,
      { method: "PUT", body: JSON.stringify(data) },
      true
    ),
  deleteLineup: (fixtureId: string, clubId: string) =>
    del(`/fixtures/${fixtureId}/lineups/${clubId}`, true),
};

// ── Events ────────────────────────────────────────────────────────────────────

export const events = {
  listByFixture: (fixture_id: string, pagination?: PaginationParams) =>
    getPage<MatchEvent>(
      `/events/fixture/${fixture_id}?${withPagination({}, pagination)}`,
      pagination
    ),
  create: (
    data: Partial<MatchEvent> & {
      fixture_id: string;
      club_id: string;
      minute: number;
    }
  ) => post<MatchEvent>("/events", data, true),
  delete: (id: string) => del(`/events/${id}`, true),
};

// ── Standings ─────────────────────────────────────────────────────────────────

export const standings = {
  get: (tournament_id: string) => get<Standings>(`/standings/${tournament_id}`),
};

// ── Media ─────────────────────────────────────────────────────────────────────

export const media = {
  upload: async (file: File): Promise<{ url: string; public_id: string }> => {
    const token = Cookies.get("access_token");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`${BASE}/media/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: fd,
    });
    if (!res.ok) {
      if (res.status === 401) {
        Cookies.remove("access_token");
        Cookies.remove("refresh_token");
        if (typeof window !== "undefined") {
          window.location.href = `/admin/login?from=${encodeURIComponent(window.location.pathname)}`;
        }
      }
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(
        typeof err.detail === "string" ? err.detail : "Upload failed"
      );
    }
    return res.json();
  },
};

// ── News ──────────────────────────────────────────────────────────────────────

export const news = {
  list: (limit = PAGE_SIZE, offset = 0) =>
    getPage<NewsArticle>(`/news?${withPagination({}, { limit, offset })}`, {
      limit,
      offset,
    }),
  get: (slug: string) => get<NewsArticle>(`/news/${slug}`),
  listAdmin: (limit = PAGE_SIZE, offset = 0) =>
    getPage<NewsArticle>(
      `/news/admin/all?${withPagination({}, { limit, offset })}`,
      { limit, offset },
      true
    ),
  getAdmin: (id: string) => get<NewsArticle>(`/news/admin/${id}`, true),
  create: (data: Partial<NewsArticle>) =>
    post<NewsArticle>("/news", data, true),
  update: (id: string, data: Partial<NewsArticle>) =>
    patch<NewsArticle>(`/news/${id}`, data, true),
  delete: (id: string) => del(`/news/${id}`, true),
};
