import { ButtonLink } from '@/components/button';

export default function NotFound() {
  return (
    <main className="grid min-h-[60vh] place-items-center p-6 text-center">
      <div>
        <h1 className="mb-5 text-2xl font-semibold">This page does not exist</h1>
        <ButtonLink href="/">Go to the overview</ButtonLink>
      </div>
    </main>
  );
}
