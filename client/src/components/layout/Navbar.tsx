import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, Plus, Menu, LogOut, User, Settings } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import api from '@/lib/api';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { toggleSidebar, searchQuery, setSearchQuery } = useUIStore();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchUnread = async () => {
      try {
        const { data } = await api.get('/notifications/unread-count');
        setUnreadCount(data.data.count);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 bg-dark-900/80 backdrop-blur-xl border-b border-dark-700/50">
      <div className="flex items-center justify-between h-full px-4 max-w-[1400px] mx-auto">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button onClick={toggleSidebar} className="lg:hidden btn-ghost p-2" id="sidebar-toggle">
            <Menu size={20} />
          </button>
          <Link to="/" className="flex items-center gap-2.5 group" id="logo-link">
            <div className="w-8 h-8 bg-gradient-to-br from-accent-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-accent-500/20">
              B
            </div>
            <span className="hidden sm:block text-lg font-bold">
              <span className="gradient-text">Build</span>
              <span className="text-dark-200">FromProblems</span>
            </span>
          </Link>
        </div>

        {/* Center — Search */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-8">
          <div className="relative w-full">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
            <input
              type="text"
              placeholder="Search problems, ideas, solutions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-dark-800 border border-dark-700 rounded-lg text-sm text-dark-100 placeholder-dark-400 focus:outline-none focus:border-accent-500/50 focus:ring-1 focus:ring-accent-500/20 transition-all"
              id="search-input"
            />
          </div>
        </form>

        {/* Right */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link to="/create" className="btn-primary text-sm hidden sm:flex" id="create-post-btn">
                <Plus size={16} /> New Problem
              </Link>
              <Link to="/create" className="btn-primary p-2 sm:hidden" id="create-post-btn-mobile">
                <Plus size={18} />
              </Link>
              <Link to="/notifications" className="btn-ghost p-2 relative" id="notifications-btn">
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-scale-in">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
              <div className="relative">
                <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2 btn-ghost px-2" id="user-menu-btn">
                  <img src={user?.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.displayName}`} alt="" className="w-7 h-7 rounded-full ring-2 ring-dark-600" />
                  <span className="hidden md:block text-sm font-medium text-dark-200">{user?.displayName}</span>
                </button>
                {showUserMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                    <div className="absolute right-0 top-full mt-2 w-56 glass-card p-1.5 shadow-2xl z-50 animate-scale-in" id="user-dropdown">
                      <Link to={`/u/${user?.username}`} onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-dark-700/50 transition-colors">
                        <User size={16} className="text-dark-300" /> <span className="text-sm">Profile</span>
                      </Link>
                      <Link to="/bookmarks" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-dark-700/50 transition-colors">
                        <Settings size={16} className="text-dark-300" /> <span className="text-sm">Bookmarks</span>
                      </Link>
                      <div className="divider my-1" />
                      <button onClick={() => { logout(); setShowUserMenu(false); navigate('/'); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors">
                        <LogOut size={16} /> <span className="text-sm">Logout</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm" id="login-btn">Log in</Link>
              <Link to="/register" className="btn-primary text-sm" id="register-btn">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
