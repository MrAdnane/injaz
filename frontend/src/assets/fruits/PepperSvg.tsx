export default function PepperSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Pepper">
      <path d="M32 12c-1-4 1-7 4-8" fill="none" stroke="#166534" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 16c-6 2-9 8-8 15 1 10 3 20 8 24 3 2 7 2 10 0 5-4 7-14 8-24 1-7-2-13-8-15-3-1-7-1-10 0z" fill="#DC2626" />
      <path d="M22 16c-6 2-9 8-8 15 1 10 3 20 8 24 3 2 7 2 10 0 5-4 7-14 8-24 1-7-2-13-8-15-3-1-7-1-10 0z" fill="none" stroke="#7F1D1D" strokeWidth="2" />
      <path d="M32 18v34" stroke="#EF4444" strokeWidth="2" opacity="0.6" />
      <path d="M26 24c-2 6-1 14 1 22" stroke="#FCA5A5" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8" />
    </svg>
  );
}
