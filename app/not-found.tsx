import { ButtonLink } from '@/components/button';

export default function NotFound() {
  return (
    <main className="grid min-h-[60vh] place-items-center p-6 text-center">
      <div>
        <h1 className="mb-6 text-4xl font-bold">This page does not exist</h1>
        <ButtonLink href="/">Go to the start</ButtonLink>
      </div>
    </main>
  );
}
