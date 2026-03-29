import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!values.name || !values.email || !values.password) {
      setError('All fields are required');
      return;
    }

    if (values.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const result = await register(values);
    setLoading(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <section className="mx-auto mt-10 w-full max-w-md px-4">
      <div className="rounded-2xl border border-amber-200 bg-white/90 p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-800">Create your vault account</h1>
        <p className="mt-1 text-sm text-slate-500">Start cataloging every spin-worthy record.</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <input
            type="text"
            value={values.name}
            onChange={(event) => setValues((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Name"
            className="w-full rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500"
          />
          <input
            type="email"
            value={values.email}
            onChange={(event) => setValues((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="Email"
            className="w-full rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500"
          />
          <input
            type="password"
            value={values.password}
            onChange={(event) => setValues((prev) => ({ ...prev, password: event.target.value }))}
            placeholder="Password"
            className="w-full rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500"
          />

          {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-amber-600 px-4 py-2 text-white transition hover:bg-amber-700 disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-amber-700 hover:text-amber-800">
            Login
          </Link>
        </p>
      </div>
    </section>
  );
};

export default RegisterPage;
