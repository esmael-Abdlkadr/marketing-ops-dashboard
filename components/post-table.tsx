import { Empty } from '@/components/page';
import { percent } from '@/lib/alerts';
import { engagementRate, timeAgo } from '@/lib/summary';
import { PLATFORM_NAMES, type Post } from '@/lib/types';
import { cn } from '@/lib/utils';

const NUMBER = 'px-3 py-3 text-right tabular-nums';

export function PostTable({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return <Empty>No posts yet.</Empty>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="text-left text-soft">
          <tr className="border-b">
            <th className="pr-3 pb-2.5 font-medium">Post</th>
            <th className="px-3 pb-2.5 text-right font-medium">Views</th>
            <th className="hidden px-3 pb-2.5 text-right font-medium sm:table-cell">Likes</th>
            <th className="hidden px-3 pb-2.5 text-right font-medium sm:table-cell">Clicks</th>
            <th className="pb-2.5 pl-3 text-right font-medium">Engagement</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {posts.map((post) => (
            <tr key={post.id}>
              <td className="py-3.5 pr-3">
                <p className="leading-snug font-semibold">{post.title}</p>
                <p className="text-soft">
                  {PLATFORM_NAMES[post.platform]}, {post.client}, {timeAgo(post.posted_at)}
                </p>
              </td>
              <td className={NUMBER}>{post.views.toLocaleString('en')}</td>
              <td className={cn(NUMBER, 'hidden sm:table-cell')}>{post.likes.toLocaleString('en')}</td>
              <td className={cn(NUMBER, 'hidden sm:table-cell')}>{post.clicks.toLocaleString('en')}</td>
              <td className="py-3.5 pl-3 text-right font-semibold tabular-nums">{percent(engagementRate(post))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
