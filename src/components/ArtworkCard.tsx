import { Link } from 'react-router-dom';
import type { Artwork } from '../types';

interface ArtworkCardProps {
  artwork: Artwork;
  onDelete?: (id: number) => void;
}

export default function ArtworkCard({ artwork, onDelete }: ArtworkCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {artwork.imageUrl ? (
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
            Sin imagen
          </div>
        )}
        {!artwork.available && (
          <span className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded">
            No disponible
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <h3 className="font-semibold text-gray-900 line-clamp-1">{artwork.title}</h3>
        <p className="text-sm text-gray-500">
          {artwork.artist?.name ?? `Artista #${artwork.artistId}`}
        </p>
        {artwork.year && (
          <p className="text-xs text-gray-400">{artwork.year}</p>
        )}
        {artwork.price != null && (
          <p className="text-sm font-medium text-amber-600 mt-auto">
            ${artwork.price.toLocaleString()}
          </p>
        )}
      </div>
      <div className="px-4 pb-4 flex gap-2">
        <Link
          to={`/artworks/${artwork.id}`}
          className="flex-1 text-center text-sm px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
        >
          Ver
        </Link>
        <Link
          to={`/artworks/${artwork.id}/edit`}
          className="flex-1 text-center text-sm px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded transition-colors"
        >
          Editar
        </Link>
        {onDelete && (
          <button
            onClick={() => onDelete(artwork.id)}
            className="text-sm px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded transition-colors"
          >
            Eliminar
          </button>
        )}
      </div>
    </div>
  );
}
