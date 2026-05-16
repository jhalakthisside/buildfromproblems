import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, AtSign, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', displayName: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success('Welcome to BuildFromProblems!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  return (
    <div className="min-h-[80vh] flex items-center justify-center" id="register-page">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-accent-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl mx-auto mb-4 shadow-lg shadow-accent-500/25">
            B
          </div>
          <h1 className="text-2xl font-bold text-dark-50">Create an account</h1>
          <p className="text-dark-400 mt-1">Join the community of problem solvers</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1.5">Display Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                <input type="text" value={form.displayName} onChange={update('displayName')} className="input-field pl-10" placeholder="John Doe" required id="register-name" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1.5">Username</label>
              <div className="relative">
                <AtSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                <input type="text" value={form.username} onChange={update('username')} className="input-field pl-10" placeholder="johndoe" required minLength={3} id="register-username" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                <input type="email" value={form.email} onChange={update('email')} className="input-field pl-10" placeholder="you@example.com" required id="register-email" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                <input type="password" value={form.password} onChange={update('password')} className="input-field pl-10" placeholder="Min 6 characters" required minLength={6} id="register-password" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3" id="register-submit">
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-dark-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-accent-400 hover:text-accent-300 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
