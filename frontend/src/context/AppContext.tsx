import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api, getToken, setToken } from '../lib/api';
import type { Settings, User } from '../lib/api';
import { applyLang, applyTheme, dicts, getLang } from '../lib/i18n';
import type { DictKey, Lang } from '../lib/i18n';

export const DEFAULT_SETTINGS: Settings = {
  focus_minutes: 25, short_break_minutes: 5, long_break_minutes: 15,
  long_break_interval: 4, auto_transition: false, sound: 'bell', volume: 70,
  sound_enabled: true, notifications_enabled: false, daily_goal_minutes: 120,
  language: 'ar', theme: 'dark',
};

interface AppState {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: string;
  setTheme: (t: string) => void;
  t: (key: DictKey, vars?: Record<string, string | number>) => string;
  user: User | null;
  setUser: (u: User | null) => void;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  logout: () => void;
  ready: boolean;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => getLang());
  const [theme, setThemeState] = useState<string>(() => localStorage.getItem('injaz_theme') ?? 'dark');
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => { applyLang(lang); }, [lang]);
  useEffect(() => { applyTheme(theme); }, [theme]);

  // On load: if a token exists, fetch the profile + settings. Failures
  // (backend not running yet) fall back to local defaults — the timer
  // still works and pages show their own error/retry states.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (getToken()) {
        try {
          const [me, s] = await Promise.all([api.me(), api.getSettings()]);
          if (cancelled) return;
          setUser(me.user);
          setSettings({ ...DEFAULT_SETTINGS, ...s });
          if (s.language === 'ar' || s.language === 'en') setLangState(s.language);
          if (s.theme) setThemeState(s.theme);
        } catch { /* keep defaults; pages surface errors themselves */ }
      }
      if (!cancelled) setReady(true);
    })();
    return () => { cancelled = true; };
  }, []);

  const t = useCallback((key: DictKey, vars?: Record<string, string | number>): string => {
    let s: string = dicts[lang][key] ?? dicts.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    applyLang(l);
    if (getToken()) void api.updateSettings({ language: l }).catch(() => undefined);
  }, []);

  const setTheme = useCallback((th: string) => {
    setThemeState(th);
    applyTheme(th);
    if (getToken()) void api.updateSettings({ theme: th }).catch(() => undefined);
  }, []);

  const updateSettings = useCallback(async (patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    if (patch.language === 'ar' || patch.language === 'en') { setLangState(patch.language); applyLang(patch.language); }
    if (patch.theme) { setThemeState(patch.theme); applyTheme(patch.theme); }
    try { await api.updateSettings(patch); } catch { /* optimistic local save stands; backend sync retried next load */ }
  }, []);

  const logout = useCallback(() => {
    void api.logout().catch(() => undefined);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AppState>(() => ({
    lang, setLang, theme, setTheme, t, user, setUser, settings, updateSettings, logout, ready,
  }), [lang, setLang, theme, setTheme, t, user, settings, updateSettings, logout, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
