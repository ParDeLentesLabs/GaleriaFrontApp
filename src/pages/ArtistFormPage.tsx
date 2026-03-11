import { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { artistsApi } from '../api';
import { useApi } from '../hooks/useApi';
import type { ArtistCreateInput } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const emptyForm: ArtistCreateInput = {
  name: '',
  bio: '',
  nationality: '',
  birthYear: undefined,
  deathYear: undefined,
  imageUrl: '',
};

export default function ArtistFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState<ArtistCreateInput>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fetchArtist = useCallback(
    () => (isEditing ? artistsApi.getById(Number(id)) : Promise.resolve(null)),
    [id, isEditing]
  );
  const { data: artist, loading, error } = useApi(fetchArtist, [id]);

  useEffect(() => {
    if (artist) {
      setForm({
        name: artist.name,
        bio: artist.bio ?? '',
        nationality: artist.nationality ?? '',
        birthYear: artist.birthYear,
        deathYear: artist.deathYear,
        imageUrl: artist.imageUrl ?? '',
      });
    }
  }, [artist]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === 'birthYear' || name === 'deathYear'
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
        await artistsApi.update(Number(id), form);
      } else {
        await artistsApi.create(form);
      }
      navigate('/artists');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Error al guardar el artista');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-4">
        <Link to="/artists" className="text-amber-600 hover:underline text-sm">
          ← Volver a Artistas
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEditing ? 'Editar Artista' : 'Nuevo Artista'}
      </h1>

      {submitError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 bg-white p-6 rounded-xl shadow-md">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre *
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Biografía
          </label>
          <textarea
            name="bio"
            value={form.bio ?? ''}
            onChange={handleChange}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nacionalidad
          </label>
          <input
            type="text"
            name="nationality"
            value={form.nationality ?? ''}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Año de nacimiento
            </label>
            <input
              type="number"
              name="birthYear"
              value={form.birthYear ?? ''}
              onChange={handleChange}
              min={1}
              max={new Date().getFullYear()}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Año de fallecimiento
            </label>
            <input
              type="number"
              name="deathYear"
              value={form.deathYear ?? ''}
              onChange={handleChange}
              min={1}
              max={new Date().getFullYear()}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            URL de Imagen
          </label>
          <input
            type="url"
            name="imageUrl"
            value={form.imageUrl ?? ''}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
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
            to="/artists"
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
