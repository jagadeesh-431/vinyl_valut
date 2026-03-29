import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import RecordForm from '../components/RecordForm';
import api, { parseApiError } from '../services/api';

const RecordFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    const fetchRecord = async () => {
      try {
        const { data } = await api.get(`/records/${id}`);
        setInitialData({
          ...data,
          year: data.year?.toString() || '',
          price: data.price?.toString() || '',
        });
      } catch (fetchError) {
        setError(parseApiError(fetchError, 'Could not load record'));
      } finally {
        setLoading(false);
      }
    };

    fetchRecord();
  }, [id]);

  const handleSubmit = async (values, setFormError) => {
    try {
      setSubmitting(true);
      setError('');

      const payload = {
        ...values,
        year: Number(values.year),
        price: Number(values.price),
      };

      if (id) {
        await api.put(`/records/${id}`, payload);
      } else {
        await api.post('/records', payload);
      }

      navigate('/collection');
    } catch (submitError) {
      const message = parseApiError(submitError, 'Failed to save record');
      setError(message);
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="mt-8 text-center text-slate-600">Loading record...</p>;
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-6">
      {error ? <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
      <RecordForm initialData={initialData} onSubmit={handleSubmit} submitting={submitting} />
    </section>
  );
};

export default RecordFormPage;
