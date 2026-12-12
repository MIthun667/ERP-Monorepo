import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '../constants/hr.constants.js';
import type { PaginationQuery } from '../types/hr.types.js';

export const normalizePagination = (
  page?: number,
  pageSize?: number,
): PaginationQuery => ({
  page: Math.max(page ?? 1, 1),
  pageSize: Math.min(Math.max(pageSize ?? DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE),
});
