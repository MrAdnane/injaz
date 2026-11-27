// API client for the INJAZ Laravel backend.
// Base URL comes from VITE_API_URL, default http://localhost:8000/api
// Auth token lives in localStorage under 'injaz_token'.

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000/api';
const TOKEN_KEY = 'injaz_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}
export function isLoggedIn(): boolean {
  return Boolean(getToken());
}

export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;
  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export interface User { id: number; name: string; email: string; display_name?: string | null }
export interface Settings {
  focus_minutes: number; short_break_minutes: number; long_break_minutes: number;
  long_break_interval: number; auto_transition: boolean; sound: string; volume: number;
  sound_enabled: boolean; notifications_enabled: boolean; daily_goal_minutes: number;
  language: string; theme: string; display_name?: string | null;
}
export interface FruitInfo { key: string; name_ar: string; name_en: string; cost: number }
export interface Stats {
  today_minutes: number; today_sessions: number; total_points: number; collected_count: number;
  next_fruit: FruitInfo | null; next_progress: { current: number; needed: number };
  current_streak: number; longest_streak: number;
  weekly: { date: string; minutes: number; sessions: number }[];
  recent_rewards: { fruit_key: string; unlocked_at: string }[];
  total_sessions: number;
  monthly: { date: string; minutes: number; sessions: number }[];
  habit_completion_rate_7d: number; habit_completion_rate_30d: number;
}
export interface SessionItem {
  id: number; mode: string; task_id?: number | null; task_title?: string | null;
  started_at: string; ended_at: string; duration_minutes: number; points_earned: number;
  reward?: string | null;
}
export interface Habit {
  id: number; title: string; description?: string | null; frequency: string;
  weekdays?: number[] | null; icon: string; color: string; streak?: number;
}
export interface TaskItem {
  id: number; title: string; priority: string; due_date?: string | null;
  habit_id?: number | null; completed: boolean;
}
export interface RewardItem { fruit_key: string; unlocked_at: string; points_at_unlock: number }
export interface QuoteFavorite { quote_id: string }

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_URL}${path}`, { ...options, headers: { ...headers, ...(options.headers as Record<string, string> | undefined) } });
  if (res.status === 401) {
    setToken(null);
    // Let callers / router handle the redirect; broadcast so the shell can react.
    window.dispatchEvent(new Event('injaz:unauthorized'));
    throw new ApiError(401, 'Unauthorized');
  }
  const text = await res.text();
  const data = text ? (JSON.parse(text) as unknown) : null;
  if (!res.ok) {
    const body = (data ?? {}) as { message?: string; errors?: Record<string, string[]> };
    throw new ApiError(res.status, body.message ?? `Request failed (${res.status})`, body.errors ?? {});
  }
  return data as T;
}

function get<T>(path: string): Promise<T> { return request<T>(path); }
function send<T>(path: string, method: string, body?: unknown): Promise<T> {
  return request<T>(path, { method, body: body === undefined ? undefined : JSON.stringify(body) });
}

export const api = {
  health: () => get<{ status: string }>('/health'),
  register: (body: { name: string; email: string; password: string; password_confirmation: string }) =>
    send<{ user: User; token: string }>('/register', 'POST', body),
  login: (body: { email: string; password: string }) =>
    send<{ user: User; token: string }>('/login', 'POST', body),
  logout: () => send('/logout', 'POST'),
  me: () => get<{ user: User }>('/me'),
  getSettings: () => get<Settings>('/settings'),
  updateSettings: (body: Partial<Settings>) => send<Settings>('/settings', 'PUT', body),
  getStats: () => get<Stats>('/stats'),
  completeSession: (body: { session_key: string; mode: string; task_id?: number | null; started_at: string; ended_at: string; duration_minutes: number }) =>
    send<{ session: SessionItem; points_earned: number; newly_unlocked: string[]; total_points: number }>('/sessions', 'POST', body),
  getSessions: (params: { range?: string; mode?: string; page?: number } = {}) => {
    const q = new URLSearchParams();
    if (params.range) q.set('range', params.range);
    if (params.mode) q.set('mode', params.mode);
    if (params.page) q.set('page', String(params.page));
    const s = q.toString();
    return get<SessionItem[] | { data: SessionItem[] }>(`/sessions${s ? `?${s}` : ''}`);
  },
  getRewards: () => get<RewardItem[]>('/rewards'),
  getRewardHistory: () => get<RewardItem[]>('/rewards/history'),
  getHabits: () => get<Habit[]>('/habits'),
  createHabit: (body: Partial<Habit>) => send<Habit>('/habits', 'POST', body),
  updateHabit: (id: number, body: Partial<Habit>) => send<Habit>(`/habits/${id}`, 'PUT', body),
  deleteHabit: (id: number) => send(`/habits/${id}`, 'DELETE'),
  toggleHabit: (id: number, date: string) => send<{ completed: boolean }>(`/habits/${id}/toggle`, 'POST', { date }),
  habitCalendar: (month: string) => get<{ habit_id: number; date: string; completed: boolean }[]>(`/habits/calendar?month=${month}`),
  getTasks: () => get<TaskItem[]>('/tasks'),
  createTask: (body: Partial<TaskItem>) => send<TaskItem>('/tasks', 'POST', body),
  updateTask: (id: number, body: Partial<TaskItem>) => send<TaskItem>(`/tasks/${id}`, 'PUT', body),
  deleteTask: (id: number) => send(`/tasks/${id}`, 'DELETE'),
  toggleTask: (id: number) => send<TaskItem>(`/tasks/${id}/toggle`, 'PATCH'),
  getQuoteFavorites: () => get<QuoteFavorite[] | string[]>('/quote-favorites'),
  addQuoteFavorite: (quote_id: string) => send('/quote-favorites', 'POST', { quote_id }),
  removeQuoteFavorite: (quote_id: string) => send(`/quote-favorites/${quote_id}`, 'DELETE'),
  deleteAccount: () => send('/account', 'DELETE'),
  exportSessionsUrl: () => `${API_URL}/export/sessions.csv`,
  exportAllUrl: () => `${API_URL}/export/all.json`,
  // Download helpers: attach the bearer token (fetch, not a plain link).
  download: async (path: string, filename: string): Promise<void> => {
    const token = getToken();
    const res = await fetch(`${API_URL}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    if (!res.ok) throw new Error(`Export failed (${res.status})`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  },
};

export function todayLocal(): string {
  // Day boundary is midnight Africa/Casablanca (user's timezone).
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Casablanca' });
}
export function formatMinutes(min: number): string {
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  return `${h}h ${min % 60}m`;
}
