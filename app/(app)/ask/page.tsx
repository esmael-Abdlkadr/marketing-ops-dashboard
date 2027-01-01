import type { Metadata } from 'next';
import { AskForm } from '@/components/ask-form';
import { Page } from '@/components/page';
import { pageHistory } from '@/lib/page';

export const metadata: Metadata = { title: 'Ask' };

export default async function AskPage() {
  return (
    <Page title="Ask your numbers.">
      <AskForm history={await pageHistory()} />
    </Page>
  );
}
