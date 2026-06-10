import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import BoatCard from '../components/BoatCard';
import { FiSearch, FiFilter, FiX, FiSliders, FiChevronDown } from 'react-icons/fi';

const SORT_OPTIONS = [
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Name A-Z' },
  { value: 'newest', label: 'Newest First' },
];

export default function Boats() {
  const [boats, setBoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('rating');
  const [filters, setFilters] = useState({ search: '', type: '', min_price: '', max_price: '', min_capacity: '' });

  const fetchBoats = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ''));
      if (sort) params.sort = sort;
      const res = await api.get('/boats', { params });
      setBoats(res.data.boats);
    } catch { setBoats([]); }
    finally { setLoading(false); }
  }, [filters, sort]);

  useEffect(() => { fetchBoats(); }, [fetchBoats]);

  const clearFilters = () => {
    setFilters({ search: '', type: '', min_price: '', max_price: '', min_capacity: '' });
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 animate-fade-in-down">
        <div>
          <h1 className="section-title">Available Boats</h1>
          <p className="text-gray-500 mt-1">Find your perfect watercraft</p>
        </div>
        <div className="relative">
          <select value={sort} onChange={e => setSort(e.target.value)}
            className="input-field text-sm w-full sm:w-48 appearance-none pr-10 cursor-pointer">
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <FiChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
        </div>
      </div>

      {/* Filters */}
      <div className="card-glass p-6 mb-8 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-700">
          <FiSliders size={16} /> Filters
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse-light" />
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
          <div className="relative lg:col-span-2">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input className="input-field pl-10" placeholder="Search by name, location..." value={filters.search}
              onChange={e => setFilters(p => ({ ...p, search: e.target.value }))} onKeyDown={e => e.key === 'Enter' && fetchBoats()} />
          </div>
          <select className="input-field cursor-pointer" value={filters.type} onChange={e => setFilters(p => ({ ...p, type: e.target.value }))}>
            <option value="">All Types</option>
            <option>Speedboat</option>
            <option>Yacht</option>
            <option>Houseboat</option>
            <option>Sailboat</option>
          </select>
          <input className="input-field" type="number" placeholder="Min Capacity" value={filters.min_capacity}
            onChange={e => setFilters(p => ({ ...p, min_capacity: e.target.value }))} />
          <input className="input-field" type="number" placeholder="Min Price (PKR)" value={filters.min_price}
            onChange={e => setFilters(p => ({ ...p, min_price: e.target.value }))} />
          <input className="input-field" type="number" placeholder="Max Price (PKR)" value={filters.max_price}
            onChange={e => setFilters(p => ({ ...p, max_price: e.target.value }))} />
          <div className="flex gap-2">
            <button onClick={fetchBoats} className="btn-primary flex-1 shadow-lg shadow-primary/20">
              <FiFilter size={16} /> Search
            </button>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="btn-secondary px-4" title="Clear filters">
                <FiX size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card h-80 animate-pulse bg-gray-100" />
          ))}
        </div>
      ) : boats.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">🚢</div>
          <p className="text-xl font-medium">No boats found</p>
          <p className="text-sm mt-2">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {boats.map(boat => <BoatCard key={boat.BOAT_ID} boat={boat} />)}
        </div>
      )}
    </div>
  );
}
