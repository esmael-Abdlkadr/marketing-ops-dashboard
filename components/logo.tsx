export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-bold tracking-[-0.02em]">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#c7e9e9" />
        <path d="M2 20C7 6 23 2 30 12v11a9 9 0 0 1-9 9h-8C6 31 3 26 2 20Z" fill="#fbe07a" />
        <path d="M9 21c0-8 6-12 11-10s7 10 2 14-13 3-13-4Z" fill="#fccf5b" stroke="#13203a" strokeWidth="1.6" />
        <circle cx="17" cy="19" r="3" fill="#c4291f" />
      </svg>
      Marketing Ops
    </span>
  );
}
