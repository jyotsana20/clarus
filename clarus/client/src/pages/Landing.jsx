import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="font-semibold tracking-tight">Clarus</div>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-primary">Get started</Link>
          </div>
        </div>
      </header>

      <section className="max-w-3xl mx-auto px-6 py-24 md:py-32 text-center">
        <div className="inline-block badge border-border text-text-muted mb-6">Decision intelligence</div>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
          Record decisions.<br />Reflect with clarity.
        </h1>
        <p className="mt-5 text-text-muted text-base md:text-lg max-w-xl mx-auto">
          A quiet, structured space to capture the choices that shape your life — and learn from how they unfold.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link to="/register" className="btn-primary">Create your journal</Link>
          <Link to="/login" className="btn-secondary">Sign in</Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-24 grid sm:grid-cols-3 gap-4">
        {[
          { t: 'Capture', d: 'Log the situation, options, reasoning, and emotional state in a structured form.' },
          { t: 'Reflect', d: 'Return later to record actual outcomes and what you learned.' },
          { t: 'Analyze', d: 'See patterns across categories, emotions, and outcome accuracy.' },
        ].map((f) => (
          <div key={f.t} className="card p-5">
            <div className="text-sm font-semibold">{f.t}</div>
            <p className="text-sm text-text-muted mt-1">{f.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
