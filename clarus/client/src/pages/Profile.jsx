import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Spinner from '../components/Spinner.jsx';

export default function Profile() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/analytics/overview').then((r) => setStats(r.data)).catch(() => setStats({}));
  }, []);

  if (!stats) return <Spinner />;

  const handleLogout = () => { logout(); nav('/login'); };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-text-muted mt-1">Your account and journal summary.</p>
      </div>

      <div className="card p-6 flex items-center gap-4">
        <div className="h-14 w-14 rounded-full bg-surface border border-border flex items-center justify-center text-lg font-medium">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <div className="text-base font-semibold">{user?.name}</div>
          <div className="text-sm text-text-muted">{user?.email}</div>
          <div className="text-xs text-text-muted mt-1">
            Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Total decisions" value={stats.total ?? 0} />
        <Stat label="Reflection complete" value={`${stats.reflectionCompletionPct ?? 0}%`} />
      </div>

      <div>
        <button className="btn-danger" onClick={handleLogout}>Sign out</button>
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
