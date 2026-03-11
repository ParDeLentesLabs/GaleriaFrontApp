import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { artistsApi } from '../api';
import { useApi } from '../hooks/useApi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import type { Artist } from '../types';

export default function ArtistsListPage() {
  const navigate = useNavigate();
  const fetchArtists = useCallback(() => artistsApi.getAll(), []);
  const { data: artists, loading, error, refetch } = useApi(fetchArtists, []);

  const handleDelete = async (artist: Artist) => {
    if (!confirm(`¿Eliminar al artista "${artist.name}"?`)) return;
    try {
      await artistsApi.delete(artist.id);
      refetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar el artista');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Artistas</h1>
        <button
          onClick={() => navigate('/artists/new')}
          className="bg-amber-500 hover:bg-amber-400 text-gray-900 font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + Nuevo Artista
        </button>
      </div>

      {loading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} onRetry={refetch} />}

      {artists && artists.length === 0 && (
        <p className="text-center text-gray-500 py-16">
          No hay artistas registrados.{' '}
          <button
            onClick={() => navigate('/artists/new')}
            className="text-amber-600 hover:underline"
          >
            Agregar uno
          </button>
        </p>
      )}

      {artists && artists.length > 0 && (
        <div className="flex flex-col gap-3">
          {artists.map((artist) => (
            <div
              key={artist.id}
              className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 flex items-center gap-4"
            >
              {artist.imageUrl ? (
                <img
                  src={artist.imageUrl}
                  alt={artist.name}
                  className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold text-lg flex-shrink-0">
                  {artist.name.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{artist.name}</p>
                {artist.nationality && (
                  <p className="text-sm text-gray-500">{artist.nationality}</p>
                )}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Link
                  to={`/artists/${artist.id}/edit`}
                  className="text-sm px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded transition-colors"
                >
                  Editar
                </Link>
                <button
                  onClick={() => handleDelete(artist)}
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
