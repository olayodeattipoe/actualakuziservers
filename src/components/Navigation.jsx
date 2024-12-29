import { Link, useLocation } from 'react-router-dom';

function Navigation() {
  const location = useLocation();
  
  return (
    <nav className="bg-gray-800/50 p-4 mb-6">
      <div className="container mx-auto max-w-5xl flex space-x-4">
        <Link
          to="/"
          className={`px-4 py-2 rounded-lg transition-colors ${
            location.pathname === '/'
              ? 'bg-blue-500 text-white'
              : 'text-gray-300 hover:bg-gray-700/50'
          }`}
        >
          Active Orders
        </Link>
        <Link
          to="/completed"
          className={`px-4 py-2 rounded-lg transition-colors ${
            location.pathname === '/completed'
              ? 'bg-blue-500 text-white'
              : 'text-gray-300 hover:bg-gray-700/50'
          }`}
        >
          Completed Orders
        </Link>
      </div>
    </nav>
  );
}

export default Navigation; 