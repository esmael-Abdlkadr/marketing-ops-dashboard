import type { Metadata } from 'next';
import { Block, Page } from '@/components/page';
import { PostTable } from '@/components/post-table';
import { percent } from '@/lib/alerts';
import { pageSnapshot } from '@/lib/page';
import { engagementRate } from '@/lib/summary';

export const metadata: Metadata = { title: 'Posts' };

export default async function PostsPage() {
  const { posts } = await pageSnapshot();
  const total = posts.reduce(
    (sum, { views, likes, clicks }) => ({
      views: sum.views + views,
      likes: sum.likes + likes,
      clicks: sum.clicks + clicks,
    }),
    { views: 0, likes: 0, clicks: 0 }
  );
  const numbers = [
    { name: 'Views', value: total.views.toLocaleString('en') },
    { name: 'Likes', value: total.likes.toLocaleString('en') },
    { name: 'Clicks', value: total.clicks.toLocaleString('en') },
    { name: 'Likes and clicks per view', value: percent(engagementRate(total)) },
  ];
  return (
    <Page title="How the posts did.">
      <dl className="mb-8 flex flex-wrap gap-x-14 gap-y-5">
        {numbers.map(({ name, value }) => (
          <div key={name} className="flex flex-col-reverse">
            <dt className="text-soft">{name}</dt>
            <dd className="text-4xl font-bold tracking-[-0.03em] tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Block title="Best posts first">
        <PostTable posts={posts.toSorted((a, b) => engagementRate(b) - engagementRate(a))} />
      </Block>
    </Page>
  );
}
