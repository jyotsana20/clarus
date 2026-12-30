import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import Spinner from '../components/Spinner.jsx';
import Badge from '../components/Badge.jsx';
import DecisionForm from '../components/DecisionForm.jsx';

export default function DecisionDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/decisions/${id}`);
      setData(data);
    } catch {
      toast.error('Decision not found');
      nav('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const update = async (payload) => {
    try {
      await api.put(`/decisions/${id}`, payload);
      toast.success('Updated');
      setEditing(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const remove = async () => {
    if (!confirm('Delete this decision?')) return;
    try {
      await api.delete(`/decisions/${id}`);
      toast.success('Deleted');
      nav('/dashboard');
    } catch {
      toast.error('Delete failed');
    }
  };

  if (loading) return <Spinner />;
  if (!data) return null;
  const { decision, reflection } = data;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/dashboard" className="text-sm text-text-muted hover:text-text">← Back</Link>
      </div>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{decision.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <Badge>{decision.category}</Badge>
            <Badge>{decision.emotionalState}</Badge>
            <span className="text-xs text-text-muted">
              Created {new Date(decision.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => setEditing((e) => !e)}>{editing ? 'Cancel' : 'Edit'}</button>
          <button className="btn-danger" onClick={remove}>Delete</button>
        </div>
      </div>

      {editing ? (
        <div className="card p-6">
          <DecisionForm initial={decision} onSubmit={update} submitLabel="Save changes" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          <Field title="Situation" value={decision.situation} />
          <Field title="Decision taken" value={decision.decisionTaken} />
          <Field title="Reasoning" value={decision.reasoning} />
          <Field title="Expected outcome" value={decision.expectedOutcome} />
          <Field title="Options considered" value={(decision.optionsConsidered || []).join('\n') || '—'} />
        </div>
      )}

      {/* Reflection */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Reflection</h2>
          <Link to={`/decisions/${id}/reflection`} className="btn-secondary">
            {reflection ? 'Edit reflection' : 'Add reflection'}
          </Link>
        </div>
        {reflection ? (
          <div className="mt-4 space-y-3">
            <div>
              <div className="label">Actual outcome</div>
              <p className="text-sm whitespace-pre-wrap">{reflection.actualOutcome}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Badge>{`Expectation: ${reflection.expectationMet}`}</Badge>
              {reflection.chooseDifferently && <Badge>Would choose differently</Badge>}
            </div>
            {reflection.lessonLearned && (
              <div>
                <div className="label">Lesson learned</div>
                <p className="text-sm whitespace-pre-wrap">{reflection.lessonLearned}</p>
              </div>
            )}
            <div className="text-xs text-text-muted">
              Reviewed {new Date(reflection.reviewedAt).toLocaleString()}
            </div>
          </div>
        ) : (
          <p className="text-sm text-text-muted mt-3">No reflection yet. Add one once the outcome is clear.</p>
        )}
      </div>

      {/* Timeline */}
      <div className="card p-6">
        <h2 className="text-base font-semibold">Timeline</h2>
        <div className="mt-4 space-y-3 text-sm">
          <TimelineItem date={decision.createdAt} label="Decision recorded" />
          {decision.updatedAt && decision.updatedAt !== decision.createdAt && (
            <TimelineItem date={decision.updatedAt} label="Decision updated" />
          )}
          {reflection && <TimelineItem date={reflection.reviewedAt} label="Reflection reviewed" />}
        </div>
      </div>
    </div>
  );
}

function Field({ title, value }) {
  return (
    <div className="card p-5">
      <div className="label">{title}</div>
      <p className="text-sm whitespace-pre-wrap">{value || '—'}</p>
    </div>
  );
}

function TimelineItem({ date, label }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-2 rounded-full bg-accent" />
      <div className="text-text-muted">{new Date(date).toLocaleString()}</div>
      <div>{label}</div>
    </div>
  );
}
