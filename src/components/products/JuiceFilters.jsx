import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

/**
 * UNIT II & III: JUICE FILTERS & SEARCH
 * Controlled components for filtering and sorting the product catalogue.
 */
export const JuiceFilters = ({
  search,
  setSearch,
  category,
  setCategory,
  sortBy,
  setSortBy,
  categories = [],
  totalResults = 0,
}) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-4">
      {/* Search Bar & Sorting */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search juices by name, ingredients, or benefits..."
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 hidden sm:block" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="featured">Sort by: Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated ⭐</option>
          </select>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`whitespace-nowrap px-4 py-2 rounded-2xl text-xs font-medium transition-all duration-150 ${
              category === cat
                ? 'bg-brand-600 text-white font-semibold shadow-sm shadow-brand-600/20'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-xs text-slate-400">
        <span>Showing <strong className="text-slate-700">{totalResults}</strong> cold-pressed juices</span>
        {(search || category !== 'All') && (
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
            className="text-brand-600 font-semibold hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
};

export default JuiceFilters;
