import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

export function Button({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-400 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-teal-300 ${className}`}
    />
  );
}
export function GhostButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-transparent px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-teal-300 dark:border-zinc-700 dark:text-zinc-100 light:border-zinc-300 light:text-zinc-800 light:hover:bg-zinc-100 ${className}`}
    />
  );
}
export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-4 shadow-sm dark:border-[#2A2A2A] dark:bg-[#1E1E1E] light:border-zinc-200 light:bg-white ${className}`}>
      {children}
    </div>
  );
}
export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-400 dark:bg-[#121212] dark:text-zinc-100 light:border-zinc-300 light:bg-white light:text-zinc-900 ${className}`}
    />
  );
}
export function Label({ children }: { children: ReactNode }) {
  return <label className="mb-1 block text-sm font-semibold text-zinc-300 dark:text-zinc-300 light:text-zinc-700">{children}</label>;
}
export function Modal({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-fade" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-[#2A2A2A] bg-[#1E1E1E] p-6 shadow-xl animate-pop light:border-zinc-200 light:bg-white" onClick={(e) => e.stopPropagation()}>
        {title && <h2 className="mb-4 text-lg font-bold text-zinc-100 light:text-zinc-900">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-zinc-800 light:bg-zinc-200 ${className}`} aria-hidden="true" />;
}
export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-red-900/50 bg-red-950/30 p-4 text-center">
      <p className="text-sm text-red-300">{message}</p>
      <button onClick={onRetry} className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-500">{'↻ Retry'}</button>
    </div>
  );
}
export function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-700 p-6 text-center light:border-zinc-300">
      <p className="text-sm text-zinc-400 light:text-zinc-500">{title}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
