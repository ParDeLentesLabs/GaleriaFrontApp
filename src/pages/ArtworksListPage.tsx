import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { artworksApi } from '../api';
import { useApi } from '../hooks/useApi';
import ArtworkCard from '../components/ArtworkCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function ArtworksListPage() {
  const [page, setPage] = useState(1);

  const fetchArtworks = useCallback(() => artworksApi.getAll(page), [page]);
  const { data, loading, error, refetch } = useApi(fetchArtworks, [page]);

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta obra?')) return;
    try {
      await artworksApi.delete(id);
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar la obra');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Obras</h1>
        <Link
          to="/artworks/new"
          className="bg-amber-500 hover:bg-amber-400 text-gray-900 font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + Nueva Obra
        </Link>
      </div>

      {loading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} onRetry={refetch} />}

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {data.data.map((artwork) => (
              <ArtworkCard
                key={artwork.id}
                artwork={artwork}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {data.data.length === 0 && (
            <p className="text-center text-gray-500 py-16">
              No hay obras en la galería todavía.{' '}
              <Link to="/artworks/new" className="text-amber-600 hover:underline">
                Agregar una
              </Link>
            </p>
          )}

          {data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Anterior
              </button>
              <span className="px-4 py-2 text-gray-700">
                {page} / {data.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
