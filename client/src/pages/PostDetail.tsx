import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowBigUp, ArrowBigDown, MessageSquare, Hammer, Bookmark, Share2, Eye, ArrowLeft, ExternalLink, Github, Edit, Trash2, Flag, Loader2, Send } from 'lucide-react';
import { ProblemPost, Comment as CommentType, BuildProject } from '@/types';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

function timeAgo(date: string): string {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); if (d < 30) return `${d}d ago`;
  return new Date(date).toLocaleDateString();
}

function CommentItem({ comment, postId, onReply }: { comment: CommentType; postId: string; onReply: () => void }) {
  const { user, isAuthenticated } = useAuthStore();
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/comments/${postId}`, { content: replyText, parentId: comment._id });
      setReplyText(''); setReplying(false); onReply();
      toast.success('Reply posted!');
    } catch { toast.error('Failed to reply'); }
    setSubmitting(false);
  };

  return (
    <div className={`${comment.depth > 0 ? 'ml-6 border-l-2 border-dark-700/30 pl-4' : ''}`}>
      <div className="py-3">
        <div className="flex items-center gap-2 mb-2">
          <img src={comment.author?.avatarUrl} alt="" className="w-6 h-6 rounded-full" />
          <Link to={`/u/${comment.author?.username}`} className="text-sm font-medium text-dark-200 hover:text-accent-400 transition-colors">{comment.author?.displayName}</Link>
          <span className="text-xs text-dark-500">{timeAgo(comment.createdAt)}</span>
        </div>
        <p className="text-sm text-dark-200 leading-relaxed mb-2">{comment.isDeleted ? <span className="italic text-dark-500">[deleted]</span> : comment.content}</p>
        <div className="flex items-center gap-3 text-xs text-dark-400">
          <button className="flex items-center gap-1 hover:text-accent-400 transition-colors">
            <ArrowBigUp size={14} /> {comment.upvoteCount}
          </button>
          {isAuthenticated && !comment.isDeleted && (
            <button onClick={() => setReplying(!replying)} className="hover:text-dark-200 transition-colors">Reply</button>
          )}
        </div>
        {replying && (
          <div className="mt-3 flex gap-2">
            <input value={replyText} onChange={(e) => setReplyText(e.target.value)} className="input-field text-sm py-1.5" placeholder="Write a reply..." />
            <button onClick={handleReply} disabled={submitting} className="btn-primary py-1.5 px-3 text-sm">
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            </button>
          </div>
        )}
      </div>
      {comment.replies?.map((reply) => (
        <CommentItem key={reply._id} comment={reply} postId={postId} onReply={onReply} />
      ))}
    </div>
  );
}

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [post, setPost] = useState<ProblemPost | null>(null);
  const [comments, setComments] = useState<CommentType[]>([]);
  const [builds, setBuilds] = useState<BuildProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [tab, setTab] = useState<'comments' | 'builds'>('comments');

  const fetchData = async () => {
    try {
      const [postRes, commentsRes, buildsRes] = await Promise.all([
        api.get(`/posts/${id}`),
        api.get(`/comments/${id}`),
        api.get(`/builds/post/${id}`),
      ]);
      setPost(postRes.data.data);
      setComments(commentsRes.data.data);
      setBuilds(buildsRes.data.data);
    } catch { toast.error('Failed to load post'); }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/comments/${id}`, { content: commentText });
      setCommentText('');
      fetchData();
      toast.success('Comment posted!');
    } catch { toast.error('Failed to post comment'); }
    setSubmitting(false);
  };

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    if (!isAuthenticated) { toast.error('Please login to vote'); return; }
    try {
      await api.post(`/posts/${id}/vote`, { voteType });
      fetchData();
    } catch { toast.error('Failed to vote'); }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) { toast.error('Please login'); return; }
    try {
      const { data } = await api.post(`/posts/${id}/bookmark`);
      setPost((p) => p ? { ...p, isBookmarked: data.data.bookmarked } : null);
      toast.success(data.data.bookmarked ? 'Bookmarked!' : 'Removed');
    } catch {}
  };

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-48 skeleton rounded" />
      <div className="glass-card p-8 space-y-4">
        <div className="h-8 w-3/4 skeleton rounded" />
        <div className="h-4 w-full skeleton rounded" /><div className="h-4 w-2/3 skeleton rounded" />
      </div>
    </div>
  );

  if (!post) return <div className="text-center py-20"><h2 className="text-xl text-dark-300">Post not found</h2></div>;

  const voteScore = post.upvoteCount - post.downvoteCount;

  return (
    <div id="post-detail-page">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 text-sm" id="back-btn">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Post */}
      <article className="glass-card p-6 mb-4">
        <div className="flex gap-4">
          {/* Votes */}
          <div className="flex flex-col items-center gap-1">
            <button onClick={() => handleVote('upvote')} className={`p-1.5 rounded-md transition-all ${post.userVote === 'upvote' ? 'text-accent-400 bg-accent-500/15' : 'text-dark-400 hover:text-accent-400'}`}>
              <ArrowBigUp size={24} fill={post.userVote === 'upvote' ? 'currentColor' : 'none'} />
            </button>
            <span className={`text-lg font-bold ${voteScore > 0 ? 'text-accent-400' : 'text-dark-400'}`}>{voteScore}</span>
            <button onClick={() => handleVote('downvote')} className={`p-1.5 rounded-md transition-all ${post.userVote === 'downvote' ? 'text-red-400 bg-red-500/15' : 'text-dark-400 hover:text-red-400'}`}>
              <ArrowBigDown size={24} fill={post.userVote === 'downvote' ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="flex-1">
            {/* Meta */}
            <div className="flex items-center gap-2 text-xs text-dark-400 mb-3 flex-wrap">
              <Link to={`/category/${post.category?.slug}`} className="badge-accent">{post.category?.icon} {post.category?.name}</Link>
              <span>•</span>
              <Link to={`/u/${post.author?.username}`} className="flex items-center gap-1.5 hover:text-accent-400 transition-colors">
                <img src={post.author?.avatarUrl} alt="" className="w-5 h-5 rounded-full" />
                <span className="font-medium">{post.author?.displayName}</span>
              </Link>
              <span>•</span><span>{timeAgo(post.createdAt)}</span>
              {post.bounty && <span className="badge-warning">💰 {post.bounty}</span>}
            </div>

            <h1 className="text-2xl font-bold text-dark-50 mb-4 leading-tight">{post.title}</h1>
            <div className="prose prose-invert prose-sm max-w-none mb-4 text-dark-200 leading-relaxed whitespace-pre-wrap">{post.description}</div>

            {/* Tags */}
            <div className="flex items-center gap-2 flex-wrap mb-4">
              {post.tags?.map((t) => <span key={t._id} className="text-xs bg-dark-700/60 text-dark-300 px-2.5 py-1 rounded-full">#{t.name}</span>)}
              {post.techStackSuggestions?.map((t, i) => <span key={i} className="badge-accent text-xs">{t}</span>)}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 pt-3 border-t border-dark-700/30 text-dark-400 text-sm">
              <span className="flex items-center gap-1.5"><Eye size={15} /> {post.viewCount}</span>
              <span className="flex items-center gap-1.5"><MessageSquare size={15} /> {post.commentCount}</span>
              <span className="flex items-center gap-1.5"><Hammer size={15} /> {post.buildCount} builds</span>
              <div className="flex-1" />
              <button onClick={handleBookmark} className={post.isBookmarked ? 'text-accent-400' : 'hover:text-dark-200'}>
                <Bookmark size={16} fill={post.isBookmarked ? 'currentColor' : 'none'} />
              </button>
              <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}>
                <Share2 size={16} className="hover:text-dark-200" />
              </button>
              {user?._id === (post.author as any)?._id && (
                <Link to={`/edit/${post._id}`} className="hover:text-dark-200"><Edit size={16} /></Link>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Tabs: Comments / Builds */}
      <div className="flex gap-1 mb-4 p-1 bg-dark-800/40 rounded-xl border border-dark-700/30 w-fit">
        <button onClick={() => setTab('comments')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'comments' ? 'bg-accent-600 text-white' : 'text-dark-300 hover:text-dark-100'}`}>
          <MessageSquare size={14} className="inline mr-1.5" />Comments ({post.commentCount})
        </button>
        <button onClick={() => setTab('builds')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'builds' ? 'bg-accent-600 text-white' : 'text-dark-300 hover:text-dark-100'}`}>
          <Hammer size={14} className="inline mr-1.5" />Builds ({post.buildCount})
        </button>
      </div>

      {tab === 'comments' && (
        <div className="glass-card p-5">
          {/* New comment */}
          {isAuthenticated && (
            <div className="flex gap-3 mb-6 pb-6 border-b border-dark-700/30">
              <img src={user?.avatarUrl} alt="" className="w-8 h-8 rounded-full mt-1" />
              <div className="flex-1">
                <textarea value={commentText} onChange={(e) => setCommentText(e.target.value)} className="input-field text-sm resize-none" rows={3} placeholder="Add a comment..." id="comment-input" />
                <div className="flex justify-end mt-2">
                  <button onClick={handleComment} disabled={submitting || !commentText.trim()} className="btn-primary text-sm" id="comment-submit">
                    {submitting ? <Loader2 size={14} className="animate-spin" /> : <><Send size={14} /> Comment</>}
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* Comment list */}
          <div className="space-y-1">
            {comments.map((c) => <CommentItem key={c._id} comment={c} postId={id!} onReply={fetchData} />)}
            {comments.length === 0 && <p className="text-center py-8 text-dark-400">No comments yet. Be the first!</p>}
          </div>
        </div>
      )}

      {tab === 'builds' && (
        <div className="space-y-3">
          {isAuthenticated && (
            <Link to={`/create-build/${id}`} className="btn-primary text-sm mb-4 inline-flex" id="submit-build-btn">
              <Hammer size={16} /> Submit Your Build
            </Link>
          )}
          {builds.map((build) => (
            <div key={build._id} className="glass-card-hover p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-dark-50">{build.title}</h3>
                  <Link to={`/u/${build.builder?.username}`} className="text-xs text-dark-400 hover:text-accent-400 transition-colors">
                    by {build.builder?.displayName}
                  </Link>
                </div>
                <span className="flex items-center gap-1 text-sm text-accent-400"><ArrowBigUp size={16} /> {build.upvoteCount}</span>
              </div>
              <p className="text-sm text-dark-300 mb-3">{build.description}</p>
              <div className="flex items-center gap-2 flex-wrap mb-3">
                {build.techStack?.map((t, i) => <span key={i} className="badge-accent text-xs">{t}</span>)}
              </div>
              <div className="flex gap-3">
                {build.githubUrl && <a href={build.githubUrl} target="_blank" rel="noopener" className="btn-secondary text-xs py-1.5"><Github size={14} /> GitHub</a>}
                {build.liveDemoUrl && <a href={build.liveDemoUrl} target="_blank" rel="noopener" className="btn-primary text-xs py-1.5"><ExternalLink size={14} /> Live Demo</a>}
              </div>
            </div>
          ))}
          {builds.length === 0 && <div className="glass-card p-8 text-center"><p className="text-dark-400">No builds submitted yet. Be the first builder!</p></div>}
        </div>
      )}
    </div>
  );
}
