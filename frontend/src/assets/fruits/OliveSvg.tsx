export default function OliveSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Olive">
      <path d="M32 8c2 4 6 6 10 6" fill="none" stroke="#4D7C0F" strokeWidth="3" strokeLinecap="round" />
      <path d="M42 10c6-2 10 1 11 5-4 3-10 2-12-1" fill="#65A30D" />
      <ellipse cx="30" cy="38" rx="16" ry="20" fill="#3F6212" />
      <ellipse cx="30" cy="38" rx="16" ry="20" fill="none" stroke="#1A2E05" strokeWidth="2" />
      <ellipse cx="24" cy="30" rx="5" ry="8" fill="#65A30D" opacity="0.7" />
      <circle cx="30" cy="38" r="3.5" fill="#1A2E05" />
    </svg>
  );
}
