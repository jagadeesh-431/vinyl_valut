import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <section className="mx-auto mt-10 w-full max-w-xl px-4 text-center">
      <div className="rounded-2xl border border-amber-200 bg-white/85 p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-800">404</h1>
        <p className="mt-2 text-slate-600">This groove does not exist in your vault.</p>
        <Link
          to="/dashboard"
          className="mt-5 inline-block rounded-full bg-amber-600 px-4 py-2 text-sm text-white hover:bg-amber-700"
        >
          Back to Dashboard
        </Link>
      </div>
    </section>
  );
};

export default NotFoundPage;
