import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import PostCard from '@/components/post/PostCard';
import { ProblemPost } from '@/types';
import api from '@/lib/api';

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [posts, setPosts] = useState<ProblemPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) { setLoading(false); return; }
    setLoading(true);
    api.get('/posts/feed', { params: { search: query, limit: 30 } })
      .then(({ data }) => setPosts(data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <div id="search-page">
      <h1 className="text-2xl font-bold text-dark-50 mb-2 flex items-center gap-2"><SearchIcon size={24} /> Search Results</h1>
      <p className="text-dark-400 mb-6">Showing results for "{query}"</p>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-32 skeleton rounded-xl" />)}</div>
      ) : posts.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <SearchIcon size={40} className="mx-auto text-dark-500 mb-3" />
          <p className="text-dark-400">No results found for "{query}"</p>
        </div>
      ) : (
        <div className="space-y-3">{posts.map((p) => <PostCard key={p._id} post={p} />)}</div>
      )}
    </div>
  );
}
