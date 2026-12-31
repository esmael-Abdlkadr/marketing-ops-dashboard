export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-semibold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <path d="M9 22v-5M16 22V10M23 22v-8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </svg>
      Marketing Ops
    </span>
  );
}
