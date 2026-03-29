import { useEffect, useMemo, useState } from 'react';
import debounce from 'lodash.debounce';

const SearchFilterBar = ({ filters, onFilterChange, availableGenres }) => {
  const [searchInput, setSearchInput] = useState(filters.search || '');

  const debouncedChange = useMemo(
    () =>
      debounce((value) => {
        onFilterChange({ search: value, page: 1 });
      }, 350),
    [onFilterChange]
  );

  useEffect(() => {
    return () => debouncedChange.cancel();
  }, [debouncedChange]);

  return (
    <div className="rounded-2xl border border-amber-200 bg-white/80 p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-4">
        <input
          value={searchInput}
          onChange={(event) => {
            const value = event.target.value;
            setSearchInput(value);
            debouncedChange(value);
          }}
          placeholder="Search by title or artist"
          className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500"
        />

        <select
          value={filters.genre}
          onChange={(event) => onFilterChange({ genre: event.target.value, page: 1 })}
          className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500"
        >
          <option value="">All genres</option>
          {availableGenres.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="1900"
          max="2100"
          value={filters.year}
          onChange={(event) => onFilterChange({ year: event.target.value, page: 1 })}
          placeholder="Filter by year"
          className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500"
        />

        <select
          value={filters.condition}
          onChange={(event) => onFilterChange({ condition: event.target.value, page: 1 })}
          className="rounded-xl border border-amber-200 px-3 py-2 outline-none focus:border-amber-500"
        >
          <option value="">All conditions</option>
          <option value="Mint">Mint</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
          <option value="Poor">Poor</option>
        </select>
      </div>
    </div>
  );
};

export default SearchFilterBar;
