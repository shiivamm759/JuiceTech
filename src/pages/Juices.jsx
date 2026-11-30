import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import JuiceCard from '../components/products/JuiceCard';
import JuiceFilters from '../components/products/JuiceFilters';
import LoadingSpinner from '../common/LoadingSpinner';
import Alert from '../common/Alert';
import { useDebounce } from '../hooks/useDebounce';
import { filterAndSortJuices } from '../utils/calculations';
import { fallbackJuices } from '../data/fallbackJuices';

const CATEGORIES = [
  'All',
  'Detox Greens',
  'Immunity Citrus',
  'Energy Boosters',
  'Pure Fruit',
  'Protein & Recovery',
];

/**
 * UNIT II, III & VI: JUICE CATALOGUE VIEW
 * Demonstrates: URL Search Params, useDebounce custom hook, useMemo for derived filtering,
 * and TanStack React Query for cached server state.
 */
export const Juices = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Category from query parameter (e.g., /juices?category=Detox+Greens)
  const initialCategory = searchParams.get('category') || 'All';
  const [category, setCategoryState] = useState(initialCategory);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  // Debounced search term (custom hook demonstration)
  const debouncedSearch = useDebounce(search, 300);

  // Update URL search parameters when category changes
  const setCategory = (newCat) => {
    setCategoryState(newCat);
    if (newCat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', newCat);
    }
    setSearchParams(searchParams);
  };

  // Fetch juices from backend API using React Query with fallback
  const { data: juices = fallbackJuices, isLoading, isError = false, error = null } = useQuery({
    queryKey: ['juices'],
    queryFn: async () => {
      try {
        const res = await api.get('/juices');
        return res.data.data;
      } catch (err) {
        console.warn('Backend server offline or unreachable; using offline catalogue for viva demonstration.');
        return fallbackJuices;
      }
    },
    initialData: fallbackJuices,
  });

  /**
   * UNIT I & III: useMemo & FUNCTIONAL ARRAY PROCESSING
   * Memoizes filtered list to avoid re-filtering unless raw data, search, category, or sort changes.
   */
  const processedJuices = useMemo(() => {
    return filterAndSortJuices(juices, {
      category,
      search: debouncedSearch,
      sortBy,
    });
  }, [juices, category, debouncedSearch, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Our Full Menu
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Raw Cold-Pressed Juice Catalogue
        </h1>
        <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
          Crafted fresh every dawn with hydraulic cold-press technology. No added water, zero preservatives, 100% nutrient density.
        </p>
      </div>

      {/* Filter and Search Controls */}
      <JuiceFilters
        search={search}
        setSearch={setSearch}
        category={category}
        setCategory={setCategory}
        sortBy={sortBy}
        setSortBy={setSortBy}
        categories={CATEGORIES}
        totalResults={processedJuices.length}
      />

      {/* Loading & Error States (Unit V) */}
      {isLoading && !processedJuices.length ? (
        <LoadingSpinner message="Loading freshly pressed menu..." />
      ) : isError && !processedJuices.length ? (
        <Alert
          type="error"
          title="Could not connect to catalogue server"
          message={error?.message || 'Please ensure backend is started.'}
        />
      ) : processedJuices.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 p-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center font-bold text-xl">
            🍹
          </div>
          <h3 className="text-lg font-bold text-slate-800">No juices matched your search</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search keywords or switching category filters.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        /* Product Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {processedJuices.map((juice) => (
            <JuiceCard key={juice._id} juice={juice} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Juices;
