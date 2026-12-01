export interface Pagination {
  limit: number;
  offset: number;
}

export interface Paginated<T> {
  data: T[];
  total: number;
}

export const DEFAULT_LIMIT = 100;
export const MAX_LIMIT = 500;
