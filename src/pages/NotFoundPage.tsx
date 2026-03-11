import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-6 text-center">
      <h1 className="text-7xl font-bold text-gray-200">404</h1>
      <p className="text-xl text-gray-700 font-semibold">Página no encontrada</p>
      <p className="text-gray-500">La página que buscas no existe o fue movida.</p>
      <Link
        to="/"
        className="mt-2 px-6 py-2 bg-amber-500 hover:bg-amber-400 text-gray-900 font-semibold rounded-lg transition-colors"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
