import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const LOOKS = {
  dark: 'bg-ink text-paper hover:bg-ink/85',
  plain: 'bg-paper text-ink ring-1 ring-line ring-inset hover:bg-wash',
  quiet: 'text-soft hover:bg-ink/6 hover:text-ink',
};

const SIZES = {
  small: 'h-9 gap-1.5 px-3.5 text-[0.9375rem]',
  normal: 'h-11 gap-2 px-5',
  large: 'h-13 gap-2.5 px-7 text-lg',
};

type Style = { look?: keyof typeof LOOKS; size?: keyof typeof SIZES; className?: string };

export function buttonStyle({ look = 'dark', size = 'normal', className }: Style = {}): string {
  return cn(
    'inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-[1.15em] [&_svg]:shrink-0',
    LOOKS[look],
    SIZES[size],
    className
  );
}

export function Button({
  look,
  size,
  className,
  busy = false,
  disabled,
  children,
  ...props
}: Omit<React.ComponentProps<'button'>, 'className'> & Style & { busy?: boolean }) {
  return (
    <button type="button" {...props} disabled={disabled || busy} className={buttonStyle({ look, size, className })}>
      {busy && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({
  look,
  size,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Link>, 'className'> & Style) {
  return <Link {...props} className={buttonStyle({ look, size, className })} />;
}
