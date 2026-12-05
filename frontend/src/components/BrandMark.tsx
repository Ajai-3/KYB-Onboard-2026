interface BrandMarkProps {
  className?: string;
}

export const BrandMark = ({ className = "text-surface-muted" }: BrandMarkProps) => (
  <svg
    width="22"
    height="15"
    viewBox="0 0 20 14"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <path
      d="M1 2L5 12H8L4 2H1ZM7.5 2L11.5 12H14.5L10.5 2H7.5ZM14 2L17 9.5L19 7L17 2H14Z"
      fill="currentColor"
    />
  </svg>
);
