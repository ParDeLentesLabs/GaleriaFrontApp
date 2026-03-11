import apiClient from './client';
import type {
  Artwork,
  ArtworkCreateInput,
  ArtworkUpdateInput,
  PaginatedResponse,
} from '../types';

export const artworksApi = {
  getAll: (page = 1, pageSize = 12): Promise<PaginatedResponse<Artwork>> =>
    apiClient
      .get<PaginatedResponse<Artwork>>('/artworks', { params: { page, pageSize } })
      .then((res) => res.data),

  getById: (id: number): Promise<Artwork> =>
    apiClient.get<Artwork>(`/artworks/${id}`).then((res) => res.data),

  create: (data: ArtworkCreateInput): Promise<Artwork> =>
    apiClient.post<Artwork>('/artworks', data).then((res) => res.data),

  update: (id: number, data: ArtworkUpdateInput): Promise<Artwork> =>
    apiClient.put<Artwork>(`/artworks/${id}`, data).then((res) => res.data),

  delete: (id: number): Promise<void> =>
    apiClient.delete(`/artworks/${id}`).then(() => undefined),
};
