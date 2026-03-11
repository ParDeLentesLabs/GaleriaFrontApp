import { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { artworksApi, artistsApi, categoriesApi } from '../api';
import { useApi } from '../hooks/useApi';
import type { ArtworkCreateInput } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const emptyForm: ArtworkCreateInput = {
  title: '',
  description: '',
  imageUrl: '',
  artistId: 0,
  categoryId: 0,
  year: new Date().getFullYear(),
  price: undefined,
  available: true,
};

export default function ArtworkFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState<ArtworkCreateInput>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fetchArtwork = useCallback(
    () => (isEditing ? artworksApi.getById(Number(id)) : Promise.resolve(null)),
    [id, isEditing]
  );
  const { data: artwork, loading: loadingArtwork, error: artworkError } = useApi(fetchArtwork, [id]);

  const { data: artists, loading: loadingArtists } = useApi(() => artistsApi.getAll(), []);
  const { data: categories, loading: loadingCategories } = useApi(() => categoriesApi.getAll(), []);

  useEffect(() => {
    if (artwork) {
      setForm({
        title: artwork.title,
        description: artwork.description,
        imageUrl: artwork.imageUrl,
        artistId: artwork.artistId,
        categoryId: artwork.categoryId,
        year: artwork.year,
        price: artwork.price,
        available: artwork.available,
      });
    }
  }, [artwork]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : name === 'artistId' || name === 'categoryId' || name === 'year'
          ? Number(value)
          : name === 'price'
          ? value === '' ? undefined : Number(value)
          : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      if (isEditing) {
        await artworksApi.update(Number(id), form);
      } else {
        await artworksApi.create(form);
      }
      navigate('/artworks');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Error al guardar la obra');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingArtwork || loadingArtists || loadingCategories) return <LoadingSpinner />;
  if (artworkError) return <ErrorMessage message={artworkError} />;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-4">
        <Link to="/artworks" className="text-amber-600 hover:underline text-sm">
          ← Volver a Obras
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEditing ? 'Editar Obra' : 'Nueva Obra'}
      </h1>

      {submitError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 bg-white p-6 rounded-xl shadow-md">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Título *
          </label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descripción
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            URL de Imagen
          </label>
          <input
            type="url"
            name="imageUrl"
            value={form.imageUrl}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Artista *
            </label>
            <select
              name="artistId"
              value={form.artistId}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value={0}>Seleccionar...</option>
              {artists?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Categoría *
            </label>
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value={0}>Seleccionar...</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Año *
            </label>
            <input
              type="number"
              name="year"
              value={form.year}
              onChange={handleChange}
              required
              min={1}
              max={new Date().getFullYear()}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Precio (opcional)
            </label>
            <input
              type="number"
              name="price"
              value={form.price ?? ''}
              onChange={handleChange}
              min={0}
              step="0.01"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="available"
            id="available"
            checked={form.available}
            onChange={handleChange}
            className="w-4 h-4 accent-amber-500"
          />
          <label htmlFor="available" className="text-sm font-medium text-gray-700">
            Disponible
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-gray-900 font-semibold py-2 rounded-lg transition-colors"
          >
            {submitting ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear'}
          </button>
          <Link
            to="/artworks"
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
