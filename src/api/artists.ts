import apiClient from './client';
import type { Artist, ArtistCreateInput, ArtistUpdateInput } from '../types';

export const artistsApi = {
  getAll: (): Promise<Artist[]> =>
    apiClient.get<Artist[]>('/artists').then((res) => res.data),

  getById: (id: number): Promise<Artist> =>
    apiClient.get<Artist>(`/artists/${id}`).then((res) => res.data),

  create: (data: ArtistCreateInput): Promise<Artist> =>
    apiClient.post<Artist>('/artists', data).then((res) => res.data),

  update: (id: number, data: ArtistUpdateInput): Promise<Artist> =>
    apiClient.put<Artist>(`/artists/${id}`, data).then((res) => res.data),

  delete: (id: number): Promise<void> =>
    apiClient.delete(`/artists/${id}`).then(() => undefined),
};
