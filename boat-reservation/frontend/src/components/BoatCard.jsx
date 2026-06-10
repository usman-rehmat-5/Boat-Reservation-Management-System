import { Link } from 'react-router-dom';
import { FiUsers, FiMapPin, FiStar, FiArrowRight } from 'react-icons/fi';

const statusColor = {
  active: 'badge-success',
  maintenance: 'badge-warning',
  inactive: 'badge-danger',
};

export default function BoatCard({ boat }) {
  return (
    <div className="group card-hover overflow-hidden">
      <div className="relative h-52 bg-gradient-to-br from-sky-100 to-blue-200 overflow-hidden">
        {boat.IMAGE_URL ? (
          <img src={boat.IMAGE_URL} alt={boat.NAME} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">🚢</div>
        )}
        <span className={`absolute top-3 right-3 ${statusColor[boat.STATUS] || 'badge-primary'} shadow-lg`}>
          {boat.STATUS}
        </span>
        {boat.AVG_RATING > 0 && (
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur rounded-lg px-2.5 py-1 flex items-center gap-1 text-sm font-semibold text-amber-500 shadow-lg">
            <FiStar size={14} fill="currentColor" /> {Number(boat.AVG_RATING).toFixed(1)}
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="font-bold text-lg text-gray-900 leading-tight group-hover:text-primary transition-colors">{boat.NAME}</h3>
          <span className="badge-primary shrink-0 mt-0.5">{boat.BOAT_TYPE}</span>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <span className="flex items-center gap-1.5"><FiMapPin size={14} className="text-primary" /> {boat.LOCATION}</span>
          <span className="flex items-center gap-1.5"><FiUsers size={14} className="text-primary" /> {boat.CAPACITY} pax</span>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div>
            <span className="text-2xl font-bold gradient-text">PKR {Number(boat.PRICE_PER_HOUR).toLocaleString()}</span>
            <span className="text-gray-400 text-sm ml-0.5">/hr</span>
          </div>
          <Link to={`/boats/${boat.BOAT_ID}`} className="inline-flex items-center gap-1.5 gradient-primary text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-primary/25 active:scale-[0.97] transition-all">
            Book Now <FiArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
