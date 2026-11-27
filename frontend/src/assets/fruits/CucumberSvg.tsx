export default function CucumberSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Cucumber">
      <rect x="22" y="6" width="20" height="52" rx="10" fill="#16A34A" transform="rotate(8 32 32)" />
      <rect x="22" y="6" width="20" height="52" rx="10" fill="none" stroke="#14532D" strokeWidth="2" transform="rotate(8 32 32)" />
      <line x1="28" y1="12" x2="26" y2="52" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" transform="rotate(8 32 32)" />
      <line x1="36" y1="12" x2="34" y2="52" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" transform="rotate(8 32 32)" />
      <circle cx="30" cy="22" r="1.6" fill="#BBF7D0" />
      <circle cx="34" cy="34" r="1.6" fill="#BBF7D0" />
      <circle cx="29" cy="46" r="1.6" fill="#BBF7D0" />
      <path d="M38 8c3-3 7-3 9-1" fill="none" stroke="#14532D" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
