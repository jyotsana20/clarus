import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';

const COLORS = ['#2563EB', '#60A5FA', '#3B82F6', '#1D4ED8', '#93C5FD'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/analytics/overview');
        setData(data);
      } catch {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner />;
  if (!data || data.total === 0) {
    return <EmptyState title="No data yet" description="Record decisions to unlock your analytics." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-sm text-text-muted mt-1">Patterns across your decisions and reflections.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Total decisions" value={data.total} />
        <Stat label="Reflection complete" value={`${data.reflectionCompletionPct}%`} />
        <Stat label="Expectations met" value={`${data.expectationsMetPct}%`} />
        <Stat label="Without reflection" value={data.decisionsWithoutReflection} />
      </div>

      {/* Completion bar */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Reflection completion</h2>
          <span className="text-sm text-text-muted">{data.reflectionCompletionPct}%</span>
        </div>
        <div className="mt-3 h-2 bg-surface rounded-full overflow-hidden border border-border">
          <div className="h-full bg-accent transition-all" style={{ width: `${data.reflectionCompletionPct}%` }} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-6">
          <h2 className="text-base font-semibold mb-4">Emotional state distribution</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data.emotionalDistribution} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {data.emotionalDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#16181D', border: '1px solid #27272A', borderRadius: 8 }} />
                <Legend wrapperStyle={{ color: '#A1A1AA', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-semibold mb-4">Category distribution</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={data.categoryDistribution}>
                <CartesianGrid stroke="#27272A" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#A1A1AA" fontSize={12} />
                <YAxis stroke="#A1A1AA" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#16181D', border: '1px solid #27272A', borderRadius: 8 }} cursor={{ fill: '#27272A33' }} />
                <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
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
