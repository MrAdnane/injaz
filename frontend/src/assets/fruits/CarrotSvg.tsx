export default function CarrotSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Carrot">
      <path d="M28 14c-4-4-3-8 0-10M36 14c0-5 3-8 7-8M32 14c-1-4 1-8 4-9" fill="none" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 12c-6-2-11 1-12 5 4 3 10 2 12-1z" fill="#22C55E" />
      <path d="M20 18c8-4 16-4 24 0 1 12-4 26-12 36-8-10-13-24-12-36z" fill="#F97316" />
      <path d="M20 18c8-4 16-4 24 0 1 12-4 26-12 36-8-10-13-24-12-36z" fill="none" stroke="#9A3412" strokeWidth="2" />
      <path d="M25 28h6M27 36h6M30 44h5" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
