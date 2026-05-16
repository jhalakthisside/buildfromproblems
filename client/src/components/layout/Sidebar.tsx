import { Link, useLocation } from 'react-router-dom';
import { Home, TrendingUp, Bookmark, Shield, X } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Category } from '@/types';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/trending', label: 'Trending', icon: TrendingUp },
  { path: '/bookmarks', label: 'Bookmarks', icon: Bookmark, auth: true },
];

export default function Sidebar() {
  const location = useLocation();
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const { user } = useAuthStore();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data)).catch(() => {});
  }, []);

  const isActive = (path: string) => location.pathname === path;

  const content = (
    <div className="flex flex-col h-full py-4">
      {/* Main nav */}
      <div className="px-3 mb-6">
        <div className="text-[11px] font-semibold text-dark-400 uppercase tracking-wider px-3 mb-2">Menu</div>
        {navItems.map((item) => {
          if (item.auth && !user) return null;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm font-medium transition-all duration-200 ${
                isActive(item.path)
                  ? 'bg-accent-600/15 text-accent-400 border-l-2 border-accent-500'
                  : 'text-dark-300 hover:text-dark-100 hover:bg-dark-700/40'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
        {user?.role === 'admin' && (
          <Link
            to="/admin"
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm font-medium transition-all duration-200 ${
              isActive('/admin') ? 'bg-accent-600/15 text-accent-400' : 'text-dark-300 hover:text-dark-100 hover:bg-dark-700/40'
            }`}
          >
            <Shield size={18} /> Admin
          </Link>
        )}
      </div>

      {/* Categories */}
      <div className="px-3 flex-1 overflow-y-auto">
        <div className="text-[11px] font-semibold text-dark-400 uppercase tracking-wider px-3 mb-2">Categories</div>
        {categories.map((cat) => (
          <Link
            key={cat._id}
            to={`/category/${cat.slug}`}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center justify-between px-3 py-2 rounded-lg mb-0.5 text-sm transition-all duration-200 group ${
              location.pathname === `/category/${cat.slug}`
                ? 'bg-dark-700/60 text-dark-100'
                : 'text-dark-300 hover:text-dark-100 hover:bg-dark-700/40'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span className="text-base">{cat.icon}</span>
              <span className="font-medium">{cat.name}</span>
            </span>
            <span className="text-[11px] text-dark-500 group-hover:text-dark-400">{cat.postCount}</span>
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div className="px-6 pt-4 border-t border-dark-700/50 mt-auto">
        <p className="text-[11px] text-dark-500">© 2026 BuildFromProblems</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed left-0 top-16 bottom-0 w-64 bg-dark-900/50 border-r border-dark-700/30 overflow-y-auto" id="sidebar-desktop">
        {content}
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed left-0 top-0 bottom-0 w-72 bg-dark-900 z-50 lg:hidden shadow-2xl animate-slide-down" id="sidebar-mobile">
            <div className="flex items-center justify-between p-4 border-b border-dark-700/50">
              <span className="text-lg font-bold gradient-text">BuildFromProblems</span>
              <button onClick={() => setSidebarOpen(false)} className="btn-ghost p-1.5">
                <X size={20} />
              </button>
            </div>
            {content}
          </aside>
        </>
      )}
    </>
  );
}
