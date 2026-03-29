const conditionTone = {
  Mint: 'bg-emerald-100 text-emerald-700',
  Good: 'bg-sky-100 text-sky-700',
  Fair: 'bg-yellow-100 text-yellow-700',
  Poor: 'bg-rose-100 text-rose-700',
};

const RecordCard = ({ record, onEdit, onDelete }) => {
  return (
    <article className="group overflow-hidden rounded-2xl border border-amber-100 bg-[var(--card)] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <img
        src={record.coverImage}
        alt={`${record.title} cover`}
        className="h-44 w-full object-cover"
        onError={(event) => {
          event.currentTarget.src = 'https://placehold.co/640x360/f5f5f4/334155?text=No+Image';
        }}
      />
      <div className="space-y-3 p-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">{record.title}</h3>
          <p className="text-slate-500">{record.artist}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-900">{record.genre}</span>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">{record.year}</span>
          <span className={`rounded-full px-2 py-1 ${conditionTone[record.condition] || 'bg-slate-100 text-slate-700'}`}>
            {record.condition}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <p className="mono text-sm text-slate-600">${Number(record.price).toFixed(2)}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onEdit(record._id)}
              className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:bg-slate-100"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(record._id)}
              className="rounded-full border border-rose-200 px-3 py-1 text-xs text-rose-600 hover:bg-rose-50"
            >
              Delete
            </button>
          </div>
        </div>

        {record.notes ? <p className="line-clamp-2 text-sm text-slate-500">{record.notes}</p> : null}
      </div>
    </article>
  );
};

export default RecordCard;
