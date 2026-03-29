const StatCard = ({ title, value, accent = false }) => {
  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 ${
        accent ? 'border-amber-300 bg-amber-50' : 'border-amber-100 bg-white/80'
      }`}
    >
      <p className="text-sm uppercase tracking-wide text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-800">{value}</p>
    </div>
  );
};

export default StatCard;
