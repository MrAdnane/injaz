export default function TomatoSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Tomato">
      <path d="M32 12c0-3 2-5 4-6" fill="none" stroke="#166534" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 14l-9-3 4 6-7 2 8 3-3 6 7-2 4 5 2-6 7 1-5-5 6-4-8-1z" fill="#16A34A" />
      <circle cx="32" cy="38" r="20" fill="#EF4444" />
      <circle cx="32" cy="38" r="20" fill="none" stroke="#991B1B" strokeWidth="2" />
      <ellipse cx="25" cy="30" rx="6" ry="4" fill="#FCA5A5" opacity="0.8" transform="rotate(-25 25 30)" />
    </svg>
  );
}
