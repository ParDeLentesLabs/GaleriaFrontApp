export interface Artwork {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  artistId: number;
  artist?: Artist;
  categoryId: number;
  category?: Category;
  year: number;
  price?: number;
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ArtworkCreateInput {
  title: string;
  description: string;
  imageUrl: string;
  artistId: number;
  categoryId: number;
  year: number;
  price?: number;
  available: boolean;
}

export type ArtworkUpdateInput = Partial<ArtworkCreateInput>;

export interface Artist {
  id: number;
  name: string;
  bio?: string;
  nationality?: string;
  birthYear?: number;
  deathYear?: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArtistCreateInput {
  name: string;
  bio?: string;
  nationality?: string;
  birthYear?: number;
  deathYear?: number;
  imageUrl?: string;
}

export type ArtistUpdateInput = Partial<ArtistCreateInput>;

export interface Category {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryCreateInput {
  name: string;
  description?: string;
}

export type CategoryUpdateInput = Partial<CategoryCreateInput>;

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
