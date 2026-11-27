export default function LemonSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Lemon">
      <path d="M32 14c1-3 3-5 5-6" fill="none" stroke="#4D7C0F" strokeWidth="3" strokeLinecap="round" />
      <path d="M37 9c5-2 9 0 10 4-3 3-8 2-10-1" fill="#65A30D" />
      <ellipse cx="32" cy="36" rx="20" ry="16" fill="#FACC15" />
      <ellipse cx="32" cy="36" rx="20" ry="16" fill="none" stroke="#A16207" strokeWidth="2" />
      <path d="M14 36c-3 0-5 2-5 4s2 3 5 2" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
      <path d="M50 36c3 0 5 2 5 4s-2 3-5 2" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
      <ellipse cx="26" cy="30" rx="6" ry="4" fill="#FEF08A" opacity="0.8" transform="rotate(-20 26 30)" />
    </svg>
  );
}
