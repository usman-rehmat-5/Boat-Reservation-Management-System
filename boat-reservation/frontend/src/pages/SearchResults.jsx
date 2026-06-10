import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../utils/api';
import BoatCard from '../components/BoatCard';
import Spinner from '../components/Spinner';
import { FiSearch, FiSliders, FiX, FiMapPin } from 'react-icons/fi';

const SORT_OPTIONS = [
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Name A-Z' },
  { value: 'newest', label: 'Newest First' },
];

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [boats, setBoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState('rating');

  const q = searchParams.get('q') || '';
  const type = searchParams.get('type') || '';
  const location = searchParams.get('location') || '';
  const minCapacity = searchParams.get('min_capacity') || '';

  const [filters, setFilters] = useState({ q, type, location, min_capacity: minCapacity });

  useEffect(() => {
    setFilters({ q, type, location, min_capacity: minCapacity });
  }, [q, type, location, minCapacity]);

  useEffect(() => {
    const params = {};
    if (q) params.search = q;
    if (type) params.type = type;
    if (location) params.location = location;
    if (minCapacity) params.min_capacity = minCapacity;
    if (sort) params.sort = sort;

    setLoading(true);
    api.get('/boats', { params })
      .then(res => setBoats(res.data.boats))
      .catch(() => setBoats([]))
      .finally(() => setLoading(false));
  }, [q, type, location, minCapacity, sort]);

  const applyFilters = () => {
    const params = {};
    if (filters.q) params.q = filters.q;
    if (filters.type) params.type = filters.type;
    if (filters.location) params.location = filters.location;
    if (filters.min_capacity) params.min_capacity = filters.min_capacity;
    setSearchParams(params);
    setShowFilters(false);
  };

  const clearAll = () => {
    setFilters({ q: '', type: '', location: '', min_capacity: '' });
    setSearchParams({});
    setSort('rating');
  };

  const hasActiveFilters = q || type || location || minCapacity;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {hasActiveFilters ? (
              <>Results {q && <span className="text-primary">"{q}"</span>}</>
            ) : 'All Boats'}
          </h1>
          {!loading && (
            <p className="text-sm text-gray-500 mt-1">
              {boats.length} boat{boats.length !== 1 ? 's' : ''} found
              {q && <> for "<span className="font-medium">{q}</span>"</>}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button onClick={clearAll} className="flex items-center gap-1 text-sm text-red-500 hover:text-red-600 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50">
              <FiX size={14} /> Clear All
            </button>
          )}
          <button onClick={() => setShowFilters(!showFilters)}
            className="btn-outline text-sm py-1.5 flex items-center gap-2">
            <FiSliders size={14} /> Filters
          </button>
        </div>
      </div>

      {/* Filters + Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 flex flex-wrap gap-2">
          {/* Active filter tags */}
          {q && <span className="inline-flex items-center gap-1 bg-sky-50 text-primary text-xs font-medium px-3 py-1.5 rounded-full"><FiSearch size={12} /> "{q}"</span>}
          {type && <span className="inline-flex items-center gap-1 bg-sky-50 text-primary text-xs font-medium px-3 py-1.5 rounded-full">{type}</span>}
          {location && <span className="inline-flex items-center gap-1 bg-sky-50 text-primary text-xs font-medium px-3 py-1.5 rounded-full"><FiMapPin size={12} /> {location}</span>}
          {minCapacity && <span className="inline-flex items-center gap-1 bg-sky-50 text-primary text-xs font-medium px-3 py-1.5 rounded-full">Min {minCapacity} guests</span>}
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)}
          className="input-field text-sm w-full sm:w-48">
          {SORT_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card p-5 mb-8 animate-slide-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
              <input className="input-field pl-9" placeholder="Search by name..."
                value={filters.q} onChange={e => setFilters(p => ({ ...p, q: e.target.value }))} />
            </div>
            <select className="input-field" value={filters.type} onChange={e => setFilters(p => ({ ...p, type: e.target.value }))}>
              <option value="">All Types</option>
              <option>Speedboat</option>
              <option>Yacht</option>
              <option>Houseboat</option>
              <option>Sailboat</option>
            </select>
            <input className="input-field" placeholder="Location..." value={filters.location}
              onChange={e => setFilters(p => ({ ...p, location: e.target.value }))} />
            <input className="input-field" type="number" placeholder="Min Capacity" value={filters.min_capacity}
              onChange={e => setFilters(p => ({ ...p, min_capacity: e.target.value }))} />
          </div>
          <button onClick={applyFilters} className="btn-primary mt-4 w-full sm:w-auto">
            Apply Filters
          </button>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <Spinner text="Searching boats..." />
      ) : boats.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-xl font-medium">No boats found</p>
          <p className="text-sm mt-2">Try adjusting your search or filters</p>
          <Link to="/boats" className="btn-primary inline-block mt-4">View All Boats</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {boats.map(boat => <BoatCard key={boat.BOAT_ID} boat={boat} />)}
        </div>
      )}
    </div>
  );
}
