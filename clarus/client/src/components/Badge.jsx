const colors = {
  Calm: 'bg-success/10 text-success border-success/20',
  Confident: 'bg-accent/10 text-accent border-accent/20',
  Pressured: 'bg-warning/10 text-warning border-warning/20',
  Confused: 'bg-danger/10 text-danger border-danger/20',
  Career: 'bg-surface text-text border-border',
  Academic: 'bg-surface text-text border-border',
  Personal: 'bg-surface text-text border-border',
  Other: 'bg-surface text-text border-border',
};

export default function Badge({ children }) {
  return <span className={`badge ${colors[children] || 'bg-surface text-text-muted border-border'}`}>{children}</span>;
}
