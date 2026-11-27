import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, setToken, ApiError } from '../lib/api';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, Label } from '../components/ui';

export default function Register() {
  const { t, setUser } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError(t('required')); return; }
    if (!email.includes('@')) { setError(t('invalidEmail')); return; }
    if (password.length < 8) { setError(t('passwordShort')); return; }
    if (password !== confirm) { setError(t('passwordMismatch')); return; }
    setBusy(true);
    try {
      const res = await api.register({ name: name.trim(), email, password, password_confirmation: confirm });
      setToken(res.token);
      setUser(res.user);
      navigate('/');
    } catch (err) {
      if (err instanceof ApiError) {
        const first = Object.values(err.errors ?? {}).flat()[0];
        setError(first ?? err.message);
      } else setError(t('errorLoading'));
    } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#121212] p-4 light:bg-zinc-50">
      <Card className="w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500 text-2xl font-extrabold text-white">إ</span>
          <h1 className="text-2xl font-extrabold text-zinc-100 light:text-zinc-900">INJAZ · إنجاز</h1>
          <p className="mt-1 text-sm text-zinc-400">{t('registerTitle')} — {t('registerSub')}</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div><Label>{t('name')}</Label><Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></div>
          <div><Label>{t('email')}</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" /></div>
          <div><Label>{t('password')}</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></div>
          <div><Label>{t('confirmPassword')}</Label><Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" /></div>
          {error && <p role="alert" className="rounded-xl bg-red-950/50 p-3 text-sm text-red-300">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{t('createAccount')}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-zinc-400">
          {t('haveAccount')} <Link to="/login" className="font-bold text-teal-400 hover:underline">{t('login')}</Link>
        </p>
      </Card>
    </div>
  );
}
