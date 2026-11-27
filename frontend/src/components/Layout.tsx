import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BarChart3, BookOpen, CalendarCheck, Home, Info, LayoutGrid, LogOut, Menu, MoreHorizontal, Quote, Settings, Timer, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { DictKey } from '../lib/i18n';

const NAV: { to: string; key: DictKey; icon: typeof Home; main: boolean }[] = [
  { to: '/', key: 'navDashboard', icon: Home, main: true },
  { to: '/focus', key: 'navFocus', icon: Timer, main: true },
  { to: '/habits', key: 'navHabits', icon: CalendarCheck, main: true },
  { to: '/collection', key: 'navCollection', icon: LayoutGrid, main: true },
  { to: '/stats', key: 'navStats', icon: BarChart3, main: true },
  { to: '/history', key: 'navHistory', icon: BookOpen, main: false },
  { to: '/quotes', key: 'navQuotes', icon: Quote, main: false },
  { to: '/settings', key: 'navSettings', icon: Settings, main: false },
  { to: '/about', key: 'navAbout', icon: Info, main: false },
];

export default function Layout() {
  const { t, user, logout } = useApp();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-teal-500/15 text-teal-300' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 light:text-zinc-600 light:hover:bg-zinc-100 light:hover:text-zinc-900'}`;

  return (
    <div className="min-h-screen bg-[#121212] text-[#F5F5F5] dark:bg-[#121212] dark:text-[#F5F5F5] light:bg-zinc-50 light:text-zinc-900">
      {/* Desktop sidebar — in RTL it sits on the right automatically (flex row follows dir). */}
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 flex-col border-e border-[#2A2A2A] bg-[#1A1A1A] p-4 md:flex dark:border-[#2A2A2A] dark:bg-[#1A1A1A] light:border-zinc-200 light:bg-white">
        <button onClick={() => navigate('/')} className="mb-6 flex items-center gap-2 text-start">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-lg font-extrabold text-white">إ</span>
          <span><span className="block text-lg font-extrabold leading-none">INJAZ · إنجاز</span><span className="text-xs text-zinc-500">{t('tagline')}</span></span>
        </button>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
          {NAV.map(({ to, key, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={linkCls}>
              <Icon size={19} aria-hidden="true" /><span>{t(key)}</span>
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-[#2A2A2A] pt-3 light:border-zinc-200">
          <p className="truncate px-2 text-sm font-semibold">{user?.display_name ?? user?.name ?? user?.email}</p>
          <button onClick={() => { logout(); navigate('/login'); }} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-950/40">
            <LogOut size={18} aria-hidden="true" />{t('navLogout')}
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#2A2A2A] bg-[#1A1A1A]/95 px-4 py-3 backdrop-blur md:hidden dark:bg-[#1A1A1A]/95 light:border-zinc-200 light:bg-white/95">
        <button onClick={() => navigate('/')} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 text-base font-extrabold text-white">إ</span>
          <span className="text-base font-extrabold">INJAZ · إنجاز</span>
        </button>
        <button onClick={() => setMobileMenu(!mobileMenu)} aria-label="Menu" className="rounded-lg p-2 hover:bg-zinc-800 light:hover:bg-zinc-100">
          {mobileMenu ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>
      {mobileMenu && (
        <nav className="border-b border-[#2A2A2A] bg-[#1A1A1A] p-3 md:hidden light:border-zinc-200 light:bg-white" aria-label="Mobile">
          <div className="grid grid-cols-2 gap-1">
            {NAV.map(({ to, key, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/'} onClick={() => setMobileMenu(false)} className={linkCls}>
                <Icon size={18} aria-hidden="true" /><span>{t(key)}</span>
              </NavLink>
            ))}
          </div>
          <button onClick={() => { logout(); navigate('/login'); }} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-400">
            <LogOut size={18} aria-hidden="true" />{t('navLogout')}
          </button>
        </nav>
      )}

      <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 md:ps-72 md:pb-10 md:pe-6">
        <Outlet />
      </main>

      {/* Mobile bottom nav: 5 main + More */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#2A2A2A] bg-[#1A1A1A] md:hidden light:border-zinc-200 light:bg-white" aria-label="Bottom">
        <div className="grid grid-cols-6">
          {NAV.filter((n) => n.main).map(({ to, key, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${isActive ? 'text-teal-400' : 'text-zinc-500'}`}>
              <Icon size={20} aria-hidden="true" /><span>{t(key)}</span>
            </NavLink>
          ))}
          <button onClick={() => setMoreOpen(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold text-zinc-500" aria-label={t('navMore')}>
            <MoreHorizontal size={20} aria-hidden="true" /><span>{t('navMore')}</span>
          </button>
        </div>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 md:hidden" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-[#1E1E1E] p-4 light:bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="grid gap-1">
              {NAV.filter((n) => !n.main).map(({ to, key, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={() => setMoreOpen(false)} className={linkCls}>
                  <Icon size={19} aria-hidden="true" /><span>{t(key)}</span>
                </NavLink>
              ))}
            </div>
            <button onClick={() => setMoreOpen(false)} className="mt-3 w-full rounded-xl bg-zinc-800 py-3 text-sm font-bold light:bg-zinc-100">{t('cancel')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
