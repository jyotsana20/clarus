import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import Spinner from '../components/Spinner.jsx';

export default function Reflection() {
  const { id } = useParams();
  const nav = useNavigate();
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    actualOutcome: '',
    expectationMet: 'Yes',
    lessonLearned: '',
    chooseDifferently: false,
  });

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/decisions/${id}/reflection`);
        if (data) {
          setExisting(data);
          setForm({
            actualOutcome: data.actualOutcome,
            expectationMet: data.expectationMet,
            lessonLearned: data.lessonLearned || '',
            chooseDifferently: !!data.chooseDifferently,
          });
        }
      } catch {
        toast.error('Failed to load');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (existing) {
        await api.put(`/decisions/${id}/reflection`, form);
      } else {
        await api.post(`/decisions/${id}/reflection`, form);
      }
      toast.success('Reflection saved');
      nav(`/decisions/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Link to={`/decisions/${id}`} className="text-sm text-text-muted hover:text-text">← Back to decision</Link>
      </div>
      <div className="card p-6">
        <h1 className="text-xl font-semibold">{existing ? 'Edit reflection' : 'Add reflection'}</h1>
        <p className="text-sm text-text-muted mt-1">Capture how things actually played out.</p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label className="label">Actual outcome</label>
            <textarea className="input min-h-[100px]" required value={form.actualOutcome}
              onChange={(e) => setForm({ ...form, actualOutcome: e.target.value })} />
          </div>
          <div>
            <label className="label">Expectation met</label>
            <select className="input" value={form.expectationMet}
              onChange={(e) => setForm({ ...form, expectationMet: e.target.value })}>
              <option>Yes</option><option>No</option><option>Partially</option>
            </select>
          </div>
          <div>
            <label className="label">Lesson learned</label>
            <textarea className="input min-h-[80px]" value={form.lessonLearned}
              onChange={(e) => setForm({ ...form, lessonLearned: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-accent" checked={form.chooseDifferently}
              onChange={(e) => setForm({ ...form, chooseDifferently: e.target.checked })} />
            Would choose differently in hindsight
          </label>
          <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save reflection'}</button>
        </form>
      </div>
    </div>
  );
}
