import { useState } from 'react';

const EMOTIONS = ['Calm', 'Pressured', 'Confused', 'Confident'];
const CATEGORIES = ['Career', 'Academic', 'Personal', 'Other'];

export default function DecisionForm({ initial = {}, onSubmit, submitLabel = 'Save decision' }) {
  const [form, setForm] = useState({
    title: initial.title || '',
    situation: initial.situation || '',
    optionsConsidered: (initial.optionsConsidered || []).join('\n'),
    decisionTaken: initial.decisionTaken || '',
    reasoning: initial.reasoning || '',
    expectedOutcome: initial.expectedOutcome || '',
    emotionalState: initial.emotionalState || 'Calm',
    category: initial.category || 'Other',
  });
  const [saving, setSaving] = useState(false);

  const handle = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        optionsConsidered: form.optionsConsidered.split('\n').map((s) => s.trim()).filter(Boolean),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">Title</label>
        <input className="input" required value={form.title} onChange={handle('title')} placeholder="Should I accept the offer?" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Category</label>
          <select className="input" value={form.category} onChange={handle('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Emotional state</label>
          <select className="input" value={form.emotionalState} onChange={handle('emotionalState')}>
            {EMOTIONS.map((e) => <option key={e}>{e}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="label">Situation</label>
        <textarea className="input min-h-[80px]" required value={form.situation} onChange={handle('situation')} placeholder="What's happening?" />
      </div>

      <div>
        <label className="label">Options considered (one per line)</label>
        <textarea className="input min-h-[80px]" value={form.optionsConsidered} onChange={handle('optionsConsidered')} placeholder={'Option A\nOption B'} />
      </div>

      <div>
        <label className="label">Decision taken</label>
        <textarea className="input min-h-[60px]" required value={form.decisionTaken} onChange={handle('decisionTaken')} />
      </div>

      <div>
        <label className="label">Reasoning</label>
        <textarea className="input min-h-[80px]" value={form.reasoning} onChange={handle('reasoning')} />
      </div>

      <div>
        <label className="label">Expected outcome</label>
        <textarea className="input min-h-[60px]" value={form.expectedOutcome} onChange={handle('expectedOutcome')} />
      </div>

      <div className="pt-2">
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}
