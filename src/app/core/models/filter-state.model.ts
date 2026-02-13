/**
 * Status filter options
 */
export enum StatusFilter {
  All = 'all',
  Acquired = 'acquired',
  Missing = 'missing'
}

/**
 * Represents the current filter state
 */
export interface FilterState {
  categories: string[];
  levels: number[];
  status: StatusFilter;
  roleId: string | null;
}
