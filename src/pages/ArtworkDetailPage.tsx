import { useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { artworksApi } from '../api';
import { useApi } from '../hooks/useApi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function ArtworkDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const fetchArtwork = useCallback(
    () => artworksApi.getById(Number(id)),
    [id]
  );
  const { data: artwork, loading, error, refetch } = useApi(fetchArtwork, [id]);

  const handleDelete = async () => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta obra?')) return;
    try {
      await artworksApi.delete(Number(id));
      navigate('/artworks');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar la obra');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;
  if (!artwork) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-4">
        <Link to="/artworks" className="text-amber-600 hover:underline text-sm">
          ← Volver a Obras
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden md:flex">
        <div className="md:w-1/2 bg-gray-100 min-h-64 flex items-center justify-center">
          {artwork.imageUrl ? (
            <img
              src={artwork.imageUrl}
              alt={artwork.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-gray-400">Sin imagen</span>
          )}
        </div>
        <div className="md:w-1/2 p-6 flex flex-col gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{artwork.title}</h1>
            <p className="text-gray-500">
              {artwork.artist?.name ?? `Artista #${artwork.artistId}`}
            </p>
          </div>

          {artwork.description && (
            <p className="text-gray-700">{artwork.description}</p>
          )}

          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-gray-500">Categoría</dt>
            <dd className="font-medium">
              {artwork.category?.name ?? `Categoría #${artwork.categoryId}`}
            </dd>
            <dt className="text-gray-500">Año</dt>
            <dd className="font-medium">{artwork.year}</dd>
            {artwork.price != null && (
              <>
                <dt className="text-gray-500">Precio</dt>
                <dd className="font-medium text-amber-600">
                  ${artwork.price.toLocaleString()}
                </dd>
              </>
            )}
            <dt className="text-gray-500">Disponible</dt>
            <dd>
              <span
                className={`px-2 py-0.5 rounded text-xs font-semibold ${
                  artwork.available
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {artwork.available ? 'Sí' : 'No'}
              </span>
            </dd>
          </dl>

          <div className="mt-auto flex gap-3">
            <Link
              to={`/artworks/${artwork.id}/edit`}
              className="flex-1 text-center px-4 py-2 bg-amber-500 hover:bg-amber-400 text-gray-900 font-semibold rounded-lg transition-colors"
            >
              Editar
            </Link>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 font-semibold rounded-lg transition-colors"
            >
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
