import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center" id="login-page">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-accent-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl mx-auto mb-4 shadow-lg shadow-accent-500/25">
            B
          </div>
          <h1 className="text-2xl font-bold text-dark-50">Welcome back</h1>
          <p className="text-dark-400 mt-1">Sign in to continue to BuildFromProblems</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                <input
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10" placeholder="you@example.com" required id="login-email"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                <input
                  type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10" placeholder="••••••••" required id="login-password"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3" id="login-submit">
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Sign in'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 p-4 bg-dark-700/30 rounded-lg border border-dark-600/30">
            <p className="text-xs font-medium text-dark-400 mb-2">Demo accounts (password: password123)</p>
            <div className="space-y-1">
              {['admin@bfp.com', 'alex@example.com', 'sarah@example.com'].map((e) => (
                <button key={e} onClick={() => { setEmail(e); setPassword('password123'); }}
                  className="block text-xs text-accent-400 hover:text-accent-300 transition-colors">
                  {e}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-dark-400 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-accent-400 hover:text-accent-300 font-medium">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
