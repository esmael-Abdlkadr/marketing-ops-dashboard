import { Empty } from '@/components/card';
import { percent } from '@/lib/alerts';
import { engagementRate, timeAgo } from '@/lib/summary';
import { PLATFORM_NAMES, type Post } from '@/lib/types';

const NUMBER = 'px-3 py-3 text-right tabular-nums';

export function PostTable({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return <Empty>No posts yet.</Empty>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] text-sm">
        <thead className="text-left text-muted">
          <tr className="border-b">
            <th className="px-5 py-2.5 font-medium">Post</th>
            <th className="px-3 py-2.5 text-right font-medium">Views</th>
            <th className="px-3 py-2.5 text-right font-medium">Likes</th>
            <th className="px-3 py-2.5 text-right font-medium">Clicks</th>
            <th className="px-5 py-2.5 text-right font-medium">Engagement</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {posts.map((post) => (
            <tr key={post.id}>
              <td className="px-5 py-3">
                <p className="font-medium">{post.title}</p>
                <p className="text-muted">
                  {PLATFORM_NAMES[post.platform]}, {post.client}, {timeAgo(post.posted_at)}
                </p>
              </td>
              <td className={NUMBER}>{post.views.toLocaleString('en')}</td>
              <td className={NUMBER}>{post.likes.toLocaleString('en')}</td>
              <td className={NUMBER}>{post.clicks.toLocaleString('en')}</td>
              <td className="px-5 py-3 text-right font-medium tabular-nums">{percent(engagementRate(post))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
