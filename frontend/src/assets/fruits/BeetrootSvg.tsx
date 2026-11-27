export default function BeetrootSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Beetroot">
      <path d="M30 16c-3-4-2-8 1-10M34 16c1-4 4-7 8-7M32 16c-1-3 1-6 3-7" fill="none" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="36" r="18" fill="#9D174D" />
      <circle cx="32" cy="36" r="18" fill="none" stroke="#500724" strokeWidth="2" />
      <path d="M32 54c0 3-2 5-3 6 2 1 4-1 5-3" fill="#9D174D" stroke="#500724" strokeWidth="2" />
      <ellipse cx="25" cy="29" rx="5" ry="4" fill="#F472B6" opacity="0.7" transform="rotate(-25 25 29)" />
      <path d="M22 36c3 2 6 2 9 0M24 44c3 2 6 2 9 0" stroke="#500724" strokeWidth="1.5" fill="none" opacity="0.6" />
    </svg>
  );
}
