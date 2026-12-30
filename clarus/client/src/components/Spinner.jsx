export default function Spinner({ className = '' }) {
  return (
    <div className={`flex items-center justify-center py-12 ${className}`}>
      <div className="h-6 w-6 border-2 border-border border-t-accent rounded-full animate-spin" />
    </div>
  );
}
