import { useEffect, useMemo, useState } from 'react';
import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import api, { parseApiError } from '../services/api';
import StatCard from '../components/StatCard';

ChartJS.register(ArcElement, CategoryScale, LinearScale, Tooltip, Legend);

const DashboardPage = () => {
  const [stats, setStats] = useState({ totalRecords: 0, totalValue: 0, mostFrequentGenre: 'N/A', genreBreakdown: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/records/stats');
        setStats(data);
      } catch (statsError) {
        setError(parseApiError(statsError, 'Could not load dashboard stats'));
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const chartData = useMemo(() => {
    const labels = Object.keys(stats.genreBreakdown || {});
    const values = Object.values(stats.genreBreakdown || {});

    return {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: ['#f59e0b', '#84cc16', '#38bdf8', '#f87171', '#a78bfa', '#14b8a6'],
          borderColor: '#fffdf7',
          borderWidth: 2,
        },
      ],
    };
  }, [stats.genreBreakdown]);

  if (loading) {
    return <p className="mt-10 text-center text-slate-600">Loading dashboard...</p>;
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Records" value={stats.totalRecords} accent />
        <StatCard title="Collection Value" value={`$${Number(stats.totalValue || 0).toFixed(2)}`} />
        <StatCard title="Top Genre" value={stats.mostFrequentGenre} />
      </div>

      {error ? <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      <div className="mt-6 rounded-2xl border border-amber-200 bg-white/85 p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Genre Distribution</h2>
        {chartData.labels.length ? (
          <div className="mx-auto max-w-md">
            <Doughnut data={chartData} />
          </div>
        ) : (
          <p className="text-slate-500">Add records to see chart analytics.</p>
        )}
      </div>
    </section>
  );
};

export default DashboardPage;
