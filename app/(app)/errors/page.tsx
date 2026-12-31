import type { Metadata } from 'next';
import { Card, PageTitle } from '@/components/card';
import { ErrorList } from '@/components/error-list';
import { pageSnapshot } from '@/lib/page';

export const metadata: Metadata = { title: 'Errors' };

export default async function ErrorsPage() {
  const { errors } = await pageSnapshot();
  const open = errors.filter(({ resolved_at }) => !resolved_at).length;
  return (
    <>
      <PageTitle title="Errors" />
      <Card title="What went wrong" note={`${open} open`} flush>
        <ErrorList errors={errors} />
      </Card>
    </>
  );
}
