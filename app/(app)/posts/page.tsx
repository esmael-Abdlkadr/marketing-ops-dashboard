import type { Metadata } from 'next';
import { Card, Numbers, PageTitle } from '@/components/card';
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
  return (
    <>
      <PageTitle title="Posts" />
      <div className="space-y-5">
        <Numbers
          items={[
            { name: 'Views', value: total.views.toLocaleString('en') },
            { name: 'Likes', value: total.likes.toLocaleString('en') },
            { name: 'Clicks', value: total.clicks.toLocaleString('en') },
            { name: 'Engagement', value: percent(engagementRate(total)), note: 'likes and clicks per view' },
          ]}
        />
        <Card title="Best posts first" flush>
          <PostTable posts={posts.toSorted((a, b) => engagementRate(b) - engagementRate(a))} />
        </Card>
      </div>
    </>
  );
}
