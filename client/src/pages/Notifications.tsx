import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { Notification } from '@/types';
import api from '@/lib/api';
import toast from 'react-hot-toast';

function timeAgo(date: string) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); return `${d}d ago`;
}

const icons: Record<string, string> = { comment: '💬', upvote: '⬆️', build: '🔨', reply: '↩️', follow: '👤', mention: '📢' };

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const markRead = async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    toast.success('All marked as read');
  };

  return (
    <div id="notifications-page">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-dark-50 flex items-center gap-2"><Bell size={24} /> Notifications</h1>
        <button onClick={markAllRead} className="btn-ghost text-sm"><CheckCheck size={16} /> Mark all read</button>
      </div>

      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-16 skeleton rounded-xl" />)}</div>
      ) : notifications.length === 0 ? (
        <div className="glass-card p-12 text-center"><Bell size={40} className="mx-auto text-dark-500 mb-3" /><p className="text-dark-400">No notifications yet</p></div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div key={n._id} onClick={() => markRead(n._id)} className={`glass-card p-4 flex items-center gap-4 cursor-pointer transition-all hover:border-dark-600 ${!n.isRead ? 'border-l-2 border-l-accent-500 bg-accent-500/5' : ''}`}>
              <span className="text-xl">{icons[n.type] || '🔔'}</span>
              <img src={n.actor?.avatarUrl} alt="" className="w-8 h-8 rounded-full" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-dark-200">
                  <span className="font-medium text-dark-100">{n.actor?.displayName}</span>{' '}{n.message}
                </p>
                <p className="text-xs text-dark-500 mt-0.5">{timeAgo(n.createdAt)}</p>
              </div>
              {!n.isRead && <div className="w-2 h-2 rounded-full bg-accent-500 flex-shrink-0" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
