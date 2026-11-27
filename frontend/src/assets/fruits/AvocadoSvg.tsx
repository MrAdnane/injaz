export default function AvocadoSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Avocado">
      <path d="M32 10c1-3 3-5 6-5" fill="none" stroke="#4D7C0F" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 16c-4 6-6 12-6 18 0 12 7 20 16 20s16-8 16-20c0-6-2-12-6-18-4-4-16-4-20 0z" fill="#365314" />
      <path d="M22 16c-4 6-6 12-6 18 0 12 7 20 16 20s16-8 16-20c0-6-2-12-6-18-4-4-16-4-20 0z" fill="none" stroke="#1A2E05" strokeWidth="2" />
      <path d="M25 19c-3 5-4.5 10-4.5 15 0 9 5.5 15 11.5 15s11.5-6 11.5-15c0-5-1.5-10-4.5-15-3-3-11-3-14 0z" fill="#A3E635" />
      <circle cx="32" cy="38" r="7" fill="#78350F" />
      <circle cx="32" cy="38" r="3" fill="#92400E" />
    </svg>
  );
}
