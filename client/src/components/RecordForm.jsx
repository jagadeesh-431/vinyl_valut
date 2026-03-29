import { useMemo, useState } from 'react';
import api, { parseApiError } from '../services/api';

const defaultValues = {
  title: '',
  artist: '',
  year: '',
  genre: '',
  condition: 'Good',
  price: '',
  coverImage: '',
  notes: '',
};

const RecordForm = ({ initialData, onSubmit, submitting }) => {
  const [values, setValues] = useState(initialData || defaultValues);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [discogsLoading, setDiscogsLoading] = useState(false);

  const isEditing = useMemo(() => Boolean(initialData?._id), [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setError('');
      const formData = new FormData();
      formData.append('image', file);

      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setValues((prev) => ({ ...prev, coverImage: data.imageUrl }));
    } catch (uploadError) {
      setError(parseApiError(uploadError, 'Image upload failed'));
    } finally {
      setUploading(false);
    }
  };

  const handleDiscogsLookup = async () => {
    if (!values.title && !values.artist) {
      setError('Enter title or artist before Discogs lookup');
      return;
    }

    try {
      setDiscogsLoading(true);
      setError('');
      const query = `${values.title} ${values.artist}`.trim();
      const { data } = await api.get('/records/discogs-search', { params: { query } });

      const match = data.results?.[0];
      if (!match) {
        setError('No Discogs matches found for your query');
        return;
      }

      setValues((prev) => ({
        ...prev,
        title: prev.title || (match.title?.split(' - ')[1] || match.title || ''),
        artist: prev.artist || (match.title?.split(' - ')[0] || ''),
        year: prev.year || match.year || '',
        genre: prev.genre || match.genre || '',
        coverImage: prev.coverImage || match.coverImage || '',
      }));
    } catch (lookupError) {
      setError(parseApiError(lookupError, 'Discogs lookup failed'));
    } finally {
      setDiscogsLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!values.title || !values.artist || !values.year || !values.genre || !values.condition || !values.price || !values.coverImage) {
      setError('Please fill all required fields');
      return;
    }

    onSubmit(values, setError);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-amber-200 bg-white/85 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold text-slate-800">{isEditing ? 'Edit Record' : 'Add Record'}</h2>
        <button
          type="button"
          onClick={handleDiscogsLookup}
          disabled={discogsLoading}
          className="rounded-full border border-amber-300 px-3 py-1.5 text-sm text-amber-800 hover:bg-amber-100 disabled:opacity-60"
        >
          {discogsLoading ? 'Fetching...' : 'Autofill from Discogs'}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <input name="title" value={values.title} onChange={handleChange} placeholder="Title*" className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500" />
        <input name="artist" value={values.artist} onChange={handleChange} placeholder="Artist*" className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500" />
        <input name="year" type="number" min="1900" max="2100" value={values.year} onChange={handleChange} placeholder="Year*" className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500" />
        <input name="genre" value={values.genre} onChange={handleChange} placeholder="Genre*" className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500" />
        <select name="condition" value={values.condition} onChange={handleChange} className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500">
          <option value="Mint">Mint</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
          <option value="Poor">Poor</option>
        </select>
        <input name="price" type="number" min="0" step="0.01" value={values.price} onChange={handleChange} placeholder="Price*" className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <input
          name="coverImage"
          value={values.coverImage}
          onChange={handleChange}
          placeholder="Cover Image URL*"
          className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500"
        />
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="rounded-xl border border-amber-200 px-3 py-2 text-sm outline-none file:mr-3 file:rounded-full file:border-0 file:bg-amber-100 file:px-3 file:py-1"
        />
      </div>

      {uploading ? <p className="text-sm text-amber-700">Uploading image...</p> : null}

      <textarea
        name="notes"
        value={values.notes}
        onChange={handleChange}
        placeholder="Notes (optional)"
        rows={4}
        className="w-full rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500"
      />

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-amber-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-amber-700 disabled:opacity-60"
      >
        {submitting ? 'Saving...' : isEditing ? 'Update Record' : 'Add Record'}
      </button>
    </form>
  );
};

export default RecordForm;
