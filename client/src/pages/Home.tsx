import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TrendingUp, Clock, ArrowUpWideNarrow } from 'lucide-react';
import PostCard from '@/components/post/PostCard';
import { ProblemPost } from '@/types';
import api from '@/lib/api';

const feeds = [
  { key: 'latest', label: 'Latest', icon: Clock },
  { key: 'trending', label: 'Trending', icon: TrendingUp },
  { key: 'top', label: 'Top', icon: ArrowUpWideNarrow },
];

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState<ProblemPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const activeFeed = searchParams.get('feed') || 'latest';
  const observer = useRef<IntersectionObserver | null>(null);

  const fetchPosts = useCallback(async (pageNum: number, feed: string, reset = false) => {
    setLoading(true);
    try {
      const { data } = await api.get('/posts/feed', { params: { page: pageNum, limit: 15, feed } });
      setPosts((prev) => reset ? data.data : [...prev, ...data.data]);
      setHasMore(data.pagination.hasNext);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    setPage(1);
    setPosts([]);
    fetchPosts(1, activeFeed, true);
  }, [activeFeed, fetchPosts]);

  // Infinite scroll
  const lastPostRef = useCallback((node: HTMLElement | null) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchPosts(nextPage, activeFeed);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore, page, activeFeed, fetchPosts]);

  const updatePost = (updated: ProblemPost) => {
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  };

  return (
    <div id="home-page">
      {/* Feed tabs */}
      <div className="flex items-center gap-1 mb-6 p-1 bg-dark-800/40 rounded-xl border border-dark-700/30 w-fit">
        {feeds.map((feed) => (
          <button
            key={feed.key}
            onClick={() => setSearchParams({ feed: feed.key })}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeFeed === feed.key
                ? 'bg-accent-600 text-white shadow-lg shadow-accent-500/20'
                : 'text-dark-300 hover:text-dark-100 hover:bg-dark-700/50'
            }`}
            id={`feed-tab-${feed.key}`}
          >
            <feed.icon size={15} />
            {feed.label}
          </button>
        ))}
      </div>

      {/* Posts */}
      <div className="space-y-3">
        {posts.map((post, idx) => (
          <div key={post._id} ref={idx === posts.length - 1 ? lastPostRef : undefined}>
            <PostCard post={post} onUpdate={updatePost} />
          </div>
        ))}

        {/* Loading skeletons */}
        {loading && (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card p-5 animate-pulse">
                <div className="flex gap-4">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-6 h-6 skeleton rounded" />
                    <div className="w-6 h-4 skeleton rounded" />
                    <div className="w-6 h-6 skeleton rounded" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex gap-2">
                      <div className="h-4 w-20 skeleton rounded-full" />
                      <div className="h-4 w-24 skeleton rounded" />
                    </div>
                    <div className="h-6 w-3/4 skeleton rounded" />
                    <div className="h-4 w-full skeleton rounded" />
                    <div className="h-4 w-2/3 skeleton rounded" />
                    <div className="flex gap-2">
                      <div className="h-5 w-16 skeleton rounded-full" />
                      <div className="h-5 w-14 skeleton rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {!loading && posts.length === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-dark-200 mb-2">No problems posted yet</h3>
            <p className="text-dark-400">Be the first to post a real-world problem!</p>
          </div>
        )}
      </div>
    </div>
  );
}
