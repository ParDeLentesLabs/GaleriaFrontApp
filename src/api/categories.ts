import apiClient from './client';
import type { Category, CategoryCreateInput, CategoryUpdateInput } from '../types';

export const categoriesApi = {
  getAll: (): Promise<Category[]> =>
    apiClient.get<Category[]>('/categories').then((res) => res.data),

  getById: (id: number): Promise<Category> =>
    apiClient.get<Category>(`/categories/${id}`).then((res) => res.data),

  create: (data: CategoryCreateInput): Promise<Category> =>
    apiClient.post<Category>('/categories', data).then((res) => res.data),

  update: (id: number, data: CategoryUpdateInput): Promise<Category> =>
    apiClient.put<Category>(`/categories/${id}`, data).then((res) => res.data),

  delete: (id: number): Promise<void> =>
    apiClient.delete(`/categories/${id}`).then(() => undefined),
};
