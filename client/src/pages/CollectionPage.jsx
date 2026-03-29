import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Pagination from '../components/Pagination';
import RecordCard from '../components/RecordCard';
import SearchFilterBar from '../components/SearchFilterBar';
import api, { parseApiError } from '../services/api';

const CollectionPage = () => {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    genre: '',
    year: '',
    condition: '',
    page: 1,
    limit: 8,
  });

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      Object.keys(params).forEach((key) => {
        if (params[key] === '') {
          delete params[key];
        }
      });

      const { data } = await api.get('/records', { params });
      setRecords(data.records || []);
      setTotalPages(data.totalPages || 1);
      setError('');
    } catch (recordsError) {
      setError(parseApiError(recordsError, 'Unable to load records'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Delete this record permanently?');
    if (!confirmDelete) return;

    try {
      await api.delete(`/records/${id}`);
      fetchRecords();
    } catch (deleteError) {
      setError(parseApiError(deleteError, 'Failed to delete record'));
    }
  };

  const genres = useMemo(() => {
    return [...new Set(records.map((record) => record.genre))].filter(Boolean);
  }, [records]);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">My Collection</h1>
        <button
          type="button"
          onClick={() => navigate('/records/new')}
          className="rounded-full bg-amber-600 px-4 py-2 text-sm text-white hover:bg-amber-700"
        >
          Add New
        </button>
      </div>

      <SearchFilterBar
        filters={filters}
        availableGenres={genres}
        onFilterChange={(next) => setFilters((prev) => ({ ...prev, ...next }))}
      />

      {loading ? <p className="mt-6 text-slate-600">Loading records...</p> : null}
      {error ? <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      {!loading && !records.length ? (
        <p className="mt-6 rounded-xl border border-amber-200 bg-white/70 p-4 text-slate-600">
          No records found. Try changing filters or add your first vinyl.
        </p>
      ) : null}

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {records.map((record) => (
          <RecordCard
            key={record._id}
            record={record}
            onEdit={(id) => navigate(`/records/${id}/edit`)}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <Pagination
        page={filters.page}
        totalPages={totalPages}
        onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
      />
    </section>
  );
};

export default CollectionPage;
