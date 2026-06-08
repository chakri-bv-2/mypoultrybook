import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { apiErrorMessage } from '../api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from ?? '/';

  const [email, setEmail] = useState('demo@poultrybook.in');
  const [password, setPassword] = useState('demo123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-amber-100 px-4">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-6 text-center">
          <div className="text-4xl">🐔</div>
          <h1 className="mt-2 text-2xl font-extrabold text-gray-900">
            MyPoultry<span className="text-brand-600">Book</span>
          </h1>
          <p className="text-sm text-gray-500">Manage your farm, the smart way.</p>
        </div>
        <div className="card p-6">
          <h2 className="mb-4 text-lg font-bold">Welcome back</h2>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-gray-500">
            New farmer?{' '}
            <Link to="/register" className="font-medium text-brand-600 hover:underline">Create an account</Link>
          </p>
          <p className="mt-3 rounded-lg bg-gray-50 p-2 text-center text-xs text-gray-500">
            Demo login: demo@poultrybook.in / demo123
          </p>
        </div>
      </div>
    </div>
  );
}
