import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Github, Globe, Twitter, Calendar, Users, Award, Hammer, MessageSquare } from 'lucide-react';
import { User, ProblemPost, BuildProject } from '@/types';
import { useAuthStore } from '@/store/authStore';
import PostCard from '@/components/post/PostCard';
import api from '@/lib/api';
import toast from 'react-hot-toast';

function timeAgo(date: string) {
  return new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function getBadge(score: number) {
  if (score >= 10000) return { name: 'Legend', color: 'text-yellow-400', icon: '👑' };
  if (score >= 5000) return { name: 'Master', color: 'text-purple-400', icon: '💎' };
  if (score >= 2000) return { name: 'Expert', color: 'text-orange-400', icon: '🔥' };
  if (score >= 1000) return { name: 'Pro', color: 'text-green-400', icon: '⭐' };
  if (score >= 500) return { name: 'Builder', color: 'text-blue-400', icon: '🔨' };
  if (score >= 100) return { name: 'Contributor', color: 'text-slate-400', icon: '🌱' };
  return { name: 'Newcomer', color: 'text-gray-400', icon: '👋' };
}

export default function UserProfile() {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser, isAuthenticated } = useAuthStore();
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<ProblemPost[]>([]);
  const [builds, setBuilds] = useState<BuildProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'posts' | 'builds'>('posts');
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/users/${username}`);
        setProfile(data.data);
        const [postsRes, buildsRes] = await Promise.all([
          api.get(`/users/${username}/posts`),
          api.get(`/builds/user/${data.data._id}`),
        ]);
        setPosts(postsRes.data.data);
        setBuilds(buildsRes.data.data);
      } catch { toast.error('User not found'); }
      setLoading(false);
    };
    fetch();
  }, [username]);

  const handleFollow = async () => {
    if (!isAuthenticated || !profile) return;
    try {
      const { data } = await api.post(`/users/${profile._id}/follow`);
      setIsFollowing(data.data.following);
      setProfile({ ...profile, followerCount: profile.followerCount + (data.data.following ? 1 : -1) });
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="space-y-4 animate-pulse"><div className="h-32 skeleton rounded-xl" /><div className="h-8 w-48 skeleton rounded" /></div>;
  if (!profile) return <div className="text-center py-20"><h2 className="text-xl text-dark-300">User not found</h2></div>;

  const badge = getBadge(profile.reputationScore);
  const isOwn = currentUser?._id === profile._id;

  return (
    <div id="profile-page">
      {/* Profile header */}
      <div className="glass-card p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          <img src={profile.avatarUrl} alt="" className="w-20 h-20 rounded-2xl ring-2 ring-dark-600 shadow-xl" />
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-dark-50">{profile.displayName}</h1>
              <span className={`badge ${badge.color} bg-dark-700/50 border border-dark-600`}>{badge.icon} {badge.name}</span>
            </div>
            <p className="text-dark-400 text-sm mb-2">@{profile.username}</p>
            {profile.bio && <p className="text-dark-200 text-sm mb-3 max-w-lg">{profile.bio}</p>}

            <div className="flex items-center gap-4 text-sm text-dark-400 mb-3 flex-wrap">
              <span className="flex items-center gap-1.5"><Award size={14} className="text-accent-400" /> {profile.reputationScore} rep</span>
              <span className="flex items-center gap-1.5"><Users size={14} /> {profile.followerCount} followers</span>
              <span className="flex items-center gap-1.5"><Users size={14} /> {profile.followingCount} following</span>
              <span className="flex items-center gap-1.5"><Calendar size={14} /> Joined {timeAgo(profile.createdAt)}</span>
            </div>

            {/* Skills */}
            {profile.skills?.length > 0 && (
              <div className="flex gap-2 flex-wrap mb-3">
                {profile.skills.map((s) => <span key={s} className="badge-accent text-xs">{s}</span>)}
              </div>
            )}

            {/* Social links */}
            <div className="flex gap-3">
              {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noopener" className="btn-ghost text-xs p-1.5"><Github size={16} /></a>}
              {profile.websiteUrl && <a href={profile.websiteUrl} target="_blank" rel="noopener" className="btn-ghost text-xs p-1.5"><Globe size={16} /></a>}
              {profile.twitterUrl && <a href={profile.twitterUrl} target="_blank" rel="noopener" className="btn-ghost text-xs p-1.5"><Twitter size={16} /></a>}
            </div>
          </div>

          {!isOwn && isAuthenticated && (
            <button onClick={handleFollow} className={isFollowing ? 'btn-secondary text-sm' : 'btn-primary text-sm'}>
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 p-1 bg-dark-800/40 rounded-xl border border-dark-700/30 w-fit">
        <button onClick={() => setTab('posts')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'posts' ? 'bg-accent-600 text-white' : 'text-dark-300'}`}>
          <MessageSquare size={14} className="inline mr-1.5" />Problems ({posts.length})
        </button>
        <button onClick={() => setTab('builds')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'builds' ? 'bg-accent-600 text-white' : 'text-dark-300'}`}>
          <Hammer size={14} className="inline mr-1.5" />Builds ({builds.length})
        </button>
      </div>

      {tab === 'posts' && (
        <div className="space-y-3">
          {posts.map((p) => <PostCard key={p._id} post={p} />)}
          {posts.length === 0 && <div className="glass-card p-8 text-center text-dark-400">No problems posted yet</div>}
        </div>
      )}
      {tab === 'builds' && (
        <div className="space-y-3">
          {builds.map((b) => (
            <div key={b._id} className="glass-card-hover p-5">
              <h3 className="text-lg font-semibold text-dark-50 mb-1">{b.title}</h3>
              <p className="text-sm text-dark-300 mb-2">{b.description}</p>
              <div className="flex gap-2 flex-wrap">
                {b.techStack?.map((t, i) => <span key={i} className="badge-accent text-xs">{t}</span>)}
              </div>
              <div className="flex gap-3 mt-3">
                {b.githubUrl && <a href={b.githubUrl} target="_blank" rel="noopener" className="btn-secondary text-xs py-1.5"><Github size={14} /> GitHub</a>}
                {b.liveDemoUrl && <a href={b.liveDemoUrl} target="_blank" rel="noopener" className="btn-primary text-xs py-1.5">Live Demo</a>}
              </div>
            </div>
          ))}
          {builds.length === 0 && <div className="glass-card p-8 text-center text-dark-400">No builds submitted yet</div>}
        </div>
      )}
    </div>
  );
}
