type P = { className?: string };

export function LogoMark({ className }: P) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" focusable="false" className={className}>
      <path
        d="M11 1.5 20 6.5V15.5L11 20.5 2 15.5V6.5Z M2 6.5 11 11.5 20 6.5 M11 11.5V20.5"
        fill="none"
        stroke="#D9A441"
        strokeWidth="1"
      />
    </svg>
  );
}

export function ArrowRight({ className }: P) {
  return (
    <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true" focusable="false" className={className}>
      <path d="M0 5H15M11 1 15 5 11 9" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function ArrowLeft({ className }: P) {
  return (
    <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true" focusable="false" className={className}>
      <path d="M16 5H1M5 1 1 5 5 9" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function ArrowUp({ className }: P) {
  return (
    <svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true" focusable="false" className={className}>
      <path d="M5 14V1M1 5 5 1 9 5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Check({ className }: P) {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true" focusable="false" className={className}>
      <path d="M1 6.5 5.5 11 15 1" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function Alert({ className }: P) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false" className={className}>
      <circle cx="7" cy="7" r="6.5" fill="none" stroke="#D9A441" />
      <path d="M7 3.5V8M7 9.8V10.5" stroke="#D9A441" strokeWidth="1.2" />
    </svg>
  );
}

export function Replay({ className }: P) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false" className={className}>
      <path d="M3.5 9a5.5 5.5 0 1 0 1.6-3.9M3.5 2.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
