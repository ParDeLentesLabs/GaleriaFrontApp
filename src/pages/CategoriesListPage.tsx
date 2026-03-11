import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { categoriesApi } from '../api';
import { useApi } from '../hooks/useApi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import type { Category } from '../types';

export default function CategoriesListPage() {
  const navigate = useNavigate();
  const fetchCategories = useCallback(() => categoriesApi.getAll(), []);
  const { data: categories, loading, error, refetch } = useApi(fetchCategories, []);

  const handleDelete = async (category: Category) => {
    if (!confirm(`¿Eliminar la categoría "${category.name}"?`)) return;
    try {
      await categoriesApi.delete(category.id);
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar la categoría');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Categorías</h1>
        <button
          onClick={() => navigate('/categories/new')}
          className="bg-amber-500 hover:bg-amber-400 text-gray-900 font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + Nueva Categoría
        </button>
      </div>

      {loading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} onRetry={refetch} />}

      {categories && categories.length === 0 && (
        <p className="text-center text-gray-500 py-16">
          No hay categorías registradas.{' '}
          <button
            onClick={() => navigate('/categories/new')}
            className="text-amber-600 hover:underline"
          >
            Agregar una
          </button>
        </p>
      )}

      {categories && categories.length > 0 && (
        <div className="flex flex-col gap-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 text-sm font-bold flex-shrink-0">
                {category.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{category.name}</p>
                {category.description && (
                  <p className="text-sm text-gray-500 line-clamp-1">
                    {category.description}
                  </p>
                )}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => navigate(`/categories/${category.id}/edit`)}
                  className="text-sm px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded transition-colors"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(category)}
                  className="text-sm px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded transition-colors"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
