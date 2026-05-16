import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import PostCard from '@/components/post/PostCard';
import { ProblemPost, Category } from '@/types';
import api from '@/lib/api';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [posts, setPosts] = useState<ProblemPost[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    setPage(1); setPosts([]); setLoading(true);
    api.get(`/categories/${slug}`).then(({ data }) => setCategory(data.data)).catch(() => {});
    api.get('/posts/feed', { params: { category: slug, page: 1, limit: 15 } })
      .then(({ data }) => { setPosts(data.data); setHasMore(data.pagination.hasNext); })
      .catch(() => {}).finally(() => setLoading(false));
  }, [slug]);

  const lastRef = useCallback((node: HTMLElement | null) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        const next = page + 1; setPage(next);
        api.get('/posts/feed', { params: { category: slug, page: next, limit: 15 } })
          .then(({ data }) => { setPosts(p => [...p, ...data.data]); setHasMore(data.pagination.hasNext); });
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore, page, slug]);

  return (
    <div id="category-page">
      {category && (
        <div className="glass-card p-6 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{category.icon}</span>
            <div>
              <h1 className="text-2xl font-bold text-dark-50">{category.name}</h1>
              <p className="text-dark-400 text-sm">{category.description} • {category.postCount} posts</p>
            </div>
          </div>
        </div>
      )}
      <div className="space-y-3">
        {posts.map((p, i) => (
          <div key={p._id} ref={i === posts.length - 1 ? lastRef : undefined}>
            <PostCard post={p} />
          </div>
        ))}
        {loading && [1,2].map(i => <div key={i} className="h-32 skeleton rounded-xl" />)}
        {!loading && posts.length === 0 && <div className="glass-card p-12 text-center text-dark-400">No posts in this category yet</div>}
      </div>
    </div>
  );
}
