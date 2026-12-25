export function BrandMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 5.5h16M4 12h10M4 18.5h16" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="18" cy="12" r="2.1" fill="currentColor" />
    </svg>
  );
}
