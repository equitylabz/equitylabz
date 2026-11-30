export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      <rect width="40" height="40" rx="11" className="fill-primary" />
      <path d="M9 27 L16 19 L21 23 L31 12" fill="none" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary-foreground" />
      <circle cx="31" cy="12" r="3" className="fill-gold" />
    </svg>
  );
}
