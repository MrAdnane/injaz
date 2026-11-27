export default function LettuceSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Lettuce">
      <path d="M32 12c-10 0-18 6-19 15 5-2 9-2 12 0-3 3-4 8-2 12 4-1 7-3 9-6 2 3 5 5 9 6 2-4 1-9-2-12 3-2 7-2 12 0-1-9-9-15-19-15z" fill="#4ADE80" />
      <path d="M32 12c-10 0-18 6-19 15 5-2 9-2 12 0-3 3-4 8-2 12 4-1 7-3 9-6 2 3 5 5 9 6 2-4 1-9-2-12 3-2 7-2 12 0-1-9-9-15-19-15z" fill="none" stroke="#14532D" strokeWidth="2" />
      <path d="M32 18v30M32 26c-3-2-6-2-9-1M32 26c3-2 6-2 9-1M32 36c-3-2-6-2-9-1M32 36c3-2 6-2 9-1" stroke="#14532D" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="32" cy="48" rx="12" ry="6" fill="#22C55E" />
    </svg>
  );
}
