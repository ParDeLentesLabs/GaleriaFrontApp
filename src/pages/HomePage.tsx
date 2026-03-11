import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-8 text-center">
      <h1 className="text-5xl font-bold text-gray-900">
        Bienvenido a la <span className="text-amber-500">Galería</span>
      </h1>
      <p className="text-lg text-gray-600 max-w-xl">
        Gestiona obras de arte, artistas y categorías de tu galería de forma sencilla.
      </p>
      <div className="flex gap-4 flex-wrap justify-center">
        <Link
          to="/artworks"
          className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-gray-900 font-semibold rounded-lg transition-colors"
        >
          Ver Obras
        </Link>
        <Link
          to="/artists"
          className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold rounded-lg transition-colors"
        >
          Ver Artistas
        </Link>
        <Link
          to="/categories"
          className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold rounded-lg transition-colors"
        >
          Ver Categorías
        </Link>
      </div>
    </div>
  );
}
