import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import DecisionForm from '../components/DecisionForm.jsx';
import Badge from '../components/Badge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const CATEGORIES = ['All', 'Career', 'Academic', 'Personal', 'Other'];
const EMOTIONS = ['All', 'Calm', 'Pressured', 'Confused', 'Confident'];

export default function Dashboard() {
  const { user } = useAuth();
  const [decisions, setDecisions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({ category: 'All', emotion: 'All', q: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [d, s] = await Promise.all([
        api.get('/decisions'),
        api.get('/analytics/overview'),
      ]);
      setDecisions(d.data);
      setStats(s.data);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return decisions.filter((d) => {
      if (filters.category !== 'All' && d.category !== filters.category) return false;
      if (filters.emotion !== 'All' && d.emotionalState !== filters.emotion) return false;
      if (filters.q && !d.title.toLowerCase().includes(filters.q.toLowerCase())) return false;
      return true;
    });
  }, [decisions, filters]);

  const create = async (payload) => {
    try {
      await api.post('/decisions', payload);
      toast.success('Decision recorded');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="text-sm text-text-muted mt-1">Track, reflect, and recognize patterns in your decisions.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Cancel' : 'New decision'}
        </button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Decisions" value={stats?.total ?? '—'} />
        <Stat label="Reflection complete" value={stats ? `${stats.reflectionCompletionPct}%` : '—'} />
        <Stat label="Expectations met" value={stats ? `${stats.expectationsMetPct}%` : '—'} />
        <Stat label="Needs reflection" value={stats?.decisionsWithoutReflection ?? '—'} />
      </div>

      {showForm && (
        <div className="card p-6">
          <h2 className="text-base font-semibold mb-4">Record a new decision</h2>
          <DecisionForm onSubmit={create} submitLabel="Save decision" />
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 flex flex-col md:flex-row gap-3">
        <input className="input md:max-w-xs" placeholder="Search decisions…"
          value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <select className="input md:max-w-[180px]" value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input md:max-w-[180px]" value={filters.emotion}
          onChange={(e) => setFilters({ ...filters, emotion: e.target.value })}>
          {EMOTIONS.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* List */}
      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={decisions.length === 0 ? 'No decisions yet' : 'No matches'}
          description={decisions.length === 0 ? 'Record your first decision to begin building your journal.' : 'Try adjusting your filters.'}
          action={decisions.length === 0 && <button className="btn-primary" onClick={() => setShowForm(true)}>Record first decision</button>}
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-text-muted border-b border-border">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3 hidden md:table-cell">Category</th>
                <th className="px-4 py-3 hidden md:table-cell">Emotion</th>
                <th className="px-4 py-3 hidden sm:table-cell">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d._id} className="border-b border-border last:border-0 hover:bg-surface/60 transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/decisions/${d._id}`} className="font-medium hover:text-accent">
                      {d.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell"><Badge>{d.category}</Badge></td>
                  <td className="px-4 py-3 hidden md:table-cell"><Badge>{d.emotionalState}</Badge></td>
                  <td className="px-4 py-3 hidden sm:table-cell text-text-muted">
                    {new Date(d.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="card p-4">
      <div className="text-xs uppercase tracking-wide text-text-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight">{value}</div>
    </div>
  );
}
