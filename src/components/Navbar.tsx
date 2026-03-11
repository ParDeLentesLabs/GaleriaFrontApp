import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="bg-gray-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold tracking-wide hover:text-amber-400 transition-colors">
            Galería
          </Link>
          <div className="flex items-center gap-6 text-sm font-medium">
            <NavLink
              to="/artworks"
              className={({ isActive }) =>
                isActive ? 'text-amber-400' : 'hover:text-amber-400 transition-colors'
              }
            >
              Obras
            </NavLink>
            <NavLink
              to="/artists"
              className={({ isActive }) =>
                isActive ? 'text-amber-400' : 'hover:text-amber-400 transition-colors'
              }
            >
              Artistas
            </NavLink>
            <NavLink
              to="/categories"
              className={({ isActive }) =>
                isActive ? 'text-amber-400' : 'hover:text-amber-400 transition-colors'
              }
            >
              Categorías
            </NavLink>
            <button
              onClick={() => navigate('/artworks/new')}
              className="bg-amber-500 hover:bg-amber-400 text-gray-900 font-semibold px-4 py-1.5 rounded transition-colors"
            >
              + Nueva Obra
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
