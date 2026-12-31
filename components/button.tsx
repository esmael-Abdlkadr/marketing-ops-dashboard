import Link from 'next/link';
import { cn } from '@/lib/utils';

const BASE =
  'inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:opacity-50 [&_svg]:size-4';
const LOOKS = {
  primary: 'bg-primary text-white hover:bg-primary/90',
  plain: 'border bg-card hover:bg-soft',
};

type Look = { look?: keyof typeof LOOKS };

export function Button({ look = 'primary', className, ...props }: React.ComponentProps<'button'> & Look) {
  return <button type="button" className={cn(BASE, LOOKS[look], className)} {...props} />;
}

export function ButtonLink({ look = 'primary', className, ...props }: React.ComponentProps<typeof Link> & Look) {
  return <Link className={cn(BASE, LOOKS[look], className)} {...props} />;
}
