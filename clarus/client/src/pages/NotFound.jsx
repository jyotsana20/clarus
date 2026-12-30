import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <div className="text-5xl font-semibold">404</div>
        <p className="text-text-muted mt-2">This page doesn't exist.</p>
        <Link to="/" className="btn-secondary mt-6 inline-flex">Go home</Link>
      </div>
    </div>
  );
}
