import { Link } from 'react-router-dom';
import { FiAnchor } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-sky-50 flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="text-8xl font-extrabold text-primary/20 mb-4">404</div>
        <div className="text-6xl mb-6">🌊</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Lost at Sea?</h1>
        <p className="text-gray-500 mb-8">The page you're looking for has drifted away. Let's get you back on course.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/" className="btn-primary px-8 py-3 text-lg flex items-center justify-center gap-2">
            <FiAnchor /> Go Home
          </Link>
          <Link to="/boats" className="btn-outline px-8 py-3 text-lg">
            Browse Boats
          </Link>
        </div>
      </div>
    </div>
  );
}
