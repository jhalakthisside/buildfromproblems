import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Plus, X } from 'lucide-react';
import { Category } from '@/types';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const difficulties = ['beginner', 'intermediate', 'advanced', 'expert'];

export default function CreatePost() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [techInput, setTechInput] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', categoryId: '', difficultyLevel: 'intermediate',
    tags: [] as string[], techStackSuggestions: [] as string[], bounty: '',
  });

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data)).catch(() => {});
  }, []);

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim().toLowerCase())) {
      setForm({ ...form, tags: [...form.tags, tagInput.trim().toLowerCase()] });
      setTagInput('');
    }
  };

  const addTech = () => {
    if (techInput.trim() && !form.techStackSuggestions.includes(techInput.trim())) {
      setForm({ ...form, techStackSuggestions: [...form.techStackSuggestions, techInput.trim()] });
      setTechInput('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.categoryId) { toast.error('Please select a category'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/posts', form);
      toast.success('Problem posted!');
      navigate(`/post/${data.data._id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create post');
    }
    setLoading(false);
  };

  return (
    <div id="create-post-page">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 text-sm"><ArrowLeft size={16} /> Back</button>
      <h1 className="text-2xl font-bold text-dark-50 mb-6">Post a Problem</h1>

      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-dark-200 mb-1.5">Title *</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" placeholder="A clear, concise problem statement" required maxLength={200} id="post-title" />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-dark-200 mb-1.5">Description *</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" rows={8} placeholder="Describe the problem in detail. What's the pain point? Who is affected? What would an ideal solution look like?" required id="post-description" />
        </div>

        {/* Category + Difficulty */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1.5">Category *</label>
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="input-field" id="post-category">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1.5">Difficulty</label>
            <select value={form.difficultyLevel} onChange={(e) => setForm({ ...form, difficultyLevel: e.target.value })} className="input-field" id="post-difficulty">
              {difficulties.map((d) => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
            </select>
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-dark-200 mb-1.5">Tags</label>
          <div className="flex gap-2 mb-2 flex-wrap">
            {form.tags.map((t) => (
              <span key={t} className="badge-accent flex items-center gap-1">#{t}
                <button type="button" onClick={() => setForm({ ...form, tags: form.tags.filter((x) => x !== t) })} className="hover:text-red-400"><X size={12} /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} className="input-field text-sm" placeholder="Add a tag..." />
            <button type="button" onClick={addTag} className="btn-secondary text-sm"><Plus size={14} /></button>
          </div>
        </div>

        {/* Tech Stack */}
        <div>
          <label className="block text-sm font-medium text-dark-200 mb-1.5">Suggested Tech Stack</label>
          <div className="flex gap-2 mb-2 flex-wrap">
            {form.techStackSuggestions.map((t) => (
              <span key={t} className="badge-success flex items-center gap-1">{t}
                <button type="button" onClick={() => setForm({ ...form, techStackSuggestions: form.techStackSuggestions.filter((x) => x !== t) })} className="hover:text-red-400"><X size={12} /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={techInput} onChange={(e) => setTechInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTech(); } }} className="input-field text-sm" placeholder="e.g. React, Node.js..." />
            <button type="button" onClick={addTech} className="btn-secondary text-sm"><Plus size={14} /></button>
          </div>
        </div>

        {/* Bounty */}
        <div>
          <label className="block text-sm font-medium text-dark-200 mb-1.5">Bounty / Reward (Optional)</label>
          <input value={form.bounty} onChange={(e) => setForm({ ...form, bounty: e.target.value })} className="input-field" placeholder="e.g. $100 for best solution" id="post-bounty" />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base" id="post-submit">
          {loading ? <Loader2 size={18} className="animate-spin" /> : 'Post Problem'}
        </button>
      </form>
    </div>
  );
}
