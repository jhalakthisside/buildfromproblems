import { Link } from 'react-router-dom';
import { ArrowBigUp, ArrowBigDown, MessageSquare, Hammer, Bookmark, Share2, Eye } from 'lucide-react';
import { ProblemPost } from '@/types';
import api from '@/lib/api';
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

interface Props {
  post: ProblemPost;
  onUpdate?: (post: ProblemPost) => void;
}

const difficultyColors: Record<string, string> = {
  beginner: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  intermediate: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  advanced: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
  expert: 'bg-red-500/15 text-red-400 border-red-500/20',
};

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

export default function PostCard({ post, onUpdate }: Props) {
  const { isAuthenticated } = useAuthStore();
  const [voting, setVoting] = useState(false);

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    if (!isAuthenticated) { toast.error('Please login to vote'); return; }
    if (voting) return;
    setVoting(true);
    try {
      await api.post(`/posts/${post._id}/vote`, { voteType });
      const newVote = post.userVote === voteType ? null : voteType;
      let upvoteCount = post.upvoteCount;
      let downvoteCount = post.downvoteCount;
      if (post.userVote === voteType) {
        // removing vote
        if (voteType === 'upvote') upvoteCount--;
        else downvoteCount--;
      } else if (post.userVote) {
        // switching
        if (voteType === 'upvote') { upvoteCount++; downvoteCount--; }
        else { upvoteCount--; downvoteCount++; }
      } else {
        // new vote
        if (voteType === 'upvote') upvoteCount++;
        else downvoteCount++;
      }
      onUpdate?.({ ...post, userVote: newVote, upvoteCount, downvoteCount });
    } catch { toast.error('Failed to vote'); }
    setVoting(false);
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) { toast.error('Please login to bookmark'); return; }
    try {
      const { data } = await api.post(`/posts/${post._id}/bookmark`);
      onUpdate?.({ ...post, isBookmarked: data.data.bookmarked });
      toast.success(data.data.bookmarked ? 'Bookmarked!' : 'Removed bookmark');
    } catch { toast.error('Failed to bookmark'); }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${post._id}`);
    toast.success('Link copied!');
  };

  const voteScore = post.upvoteCount - post.downvoteCount;

  return (
    <article className="glass-card-hover p-5 animate-fade-in" id={`post-${post._id}`}>
      <div className="flex gap-4">
        {/* Vote column */}
        <div className="flex flex-col items-center gap-1 pt-1">
          <button
            onClick={() => handleVote('upvote')}
            className={`p-1 rounded-md transition-all duration-200 ${
              post.userVote === 'upvote'
                ? 'text-accent-400 bg-accent-500/15'
                : 'text-dark-400 hover:text-accent-400 hover:bg-dark-700/50'
            }`}
            id={`upvote-${post._id}`}
          >
            <ArrowBigUp size={22} fill={post.userVote === 'upvote' ? 'currentColor' : 'none'} />
          </button>
          <span className={`text-sm font-bold tabular-nums ${voteScore > 0 ? 'text-accent-400' : voteScore < 0 ? 'text-red-400' : 'text-dark-400'}`}>
            {voteScore}
          </span>
          <button
            onClick={() => handleVote('downvote')}
            className={`p-1 rounded-md transition-all duration-200 ${
              post.userVote === 'downvote'
                ? 'text-red-400 bg-red-500/15'
                : 'text-dark-400 hover:text-red-400 hover:bg-dark-700/50'
            }`}
            id={`downvote-${post._id}`}
          >
            <ArrowBigDown size={22} fill={post.userVote === 'downvote' ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Meta */}
          <div className="flex items-center gap-2 text-xs text-dark-400 mb-2 flex-wrap">
            <Link to={`/category/${post.category?.slug}`} className="badge-accent text-[11px] hover:bg-accent-500/25 transition-colors">
              {post.category?.icon} {post.category?.name}
            </Link>
            <span>•</span>
            <Link to={`/u/${post.author?.username}`} className="hover:text-accent-400 transition-colors font-medium">
              {post.author?.displayName}
            </Link>
            <span>•</span>
            <span>{timeAgo(post.createdAt)}</span>
            {post.bounty && (
              <>
                <span>•</span>
                <span className="badge-warning text-[11px]">💰 {post.bounty}</span>
              </>
            )}
          </div>

          {/* Title */}
          <Link to={`/post/${post._id}`} className="block group" id={`post-title-${post._id}`}>
            <h3 className="text-lg font-semibold text-dark-50 group-hover:text-accent-400 transition-colors leading-snug mb-2">
              {post.title}
            </h3>
          </Link>

          {/* Description preview */}
          <p className="text-sm text-dark-300 line-clamp-2 mb-3 leading-relaxed">
            {post.description.replace(/[#*_\[\]]/g, '').substring(0, 200)}
          </p>

          {/* Tags & difficulty */}
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <span className={`badge text-[11px] border ${difficultyColors[post.difficultyLevel]}`}>
              {post.difficultyLevel}
            </span>
            {post.tags?.slice(0, 4).map((tag) => (
              <span key={tag._id} className="text-[11px] text-dark-400 bg-dark-700/50 px-2 py-0.5 rounded-full">
                #{tag.name}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4 text-dark-400">
            <Link to={`/post/${post._id}`} className="flex items-center gap-1.5 text-xs hover:text-dark-200 transition-colors">
              <MessageSquare size={14} /> {post.commentCount}
            </Link>
            <Link to={`/post/${post._id}#builds`} className="flex items-center gap-1.5 text-xs hover:text-dark-200 transition-colors">
              <Hammer size={14} /> {post.buildCount} builds
            </Link>
            <span className="flex items-center gap-1.5 text-xs">
              <Eye size={14} /> {post.viewCount}
            </span>
            <div className="flex-1" />
            <button onClick={handleBookmark} className={`p-1.5 rounded-md transition-all ${post.isBookmarked ? 'text-accent-400' : 'hover:text-dark-200'}`} id={`bookmark-${post._id}`}>
              <Bookmark size={15} fill={post.isBookmarked ? 'currentColor' : 'none'} />
            </button>
            <button onClick={handleShare} className="p-1.5 rounded-md hover:text-dark-200 transition-all" id={`share-${post._id}`}>
              <Share2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
