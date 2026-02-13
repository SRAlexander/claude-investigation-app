import { Injectable, signal, computed } from '@angular/core';
import { FilterState, StatusFilter } from '../models';

@Injectable({
  providedIn: 'root'
})
export class FilterService {
  // Filter state
  private filterState = signal<FilterState>({
    categories: [],
    levels: [],
    status: StatusFilter.All,
    roleId: null
  });

  // Public readonly signals
  readonly currentFilters = this.filterState.asReadonly();

  // Computed signal to check if any filters are active
  readonly hasActiveFilters = computed(() => {
    const filters = this.filterState();
    return filters.categories.length > 0 ||
           filters.levels.length > 0 ||
           filters.status !== StatusFilter.All ||
           filters.roleId !== null;
  });

  /**
   * Set category filter (single category for simplicity)
   */
  setCategoryFilter(categoryId: string | null): void {
    this.filterState.update(state => ({
      ...state,
      categories: categoryId ? [categoryId] : []
    }));
  }

  /**
   * Set level filters
   */
  setLevelFilters(levels: number[]): void {
    this.filterState.update(state => ({
      ...state,
      levels: [...levels]
    }));
  }

  /**
   * Toggle a specific level
   */
  toggleLevel(level: number): void {
    this.filterState.update(state => {
      const levels = [...state.levels];
      const index = levels.indexOf(level);

      if (index === -1) {
        levels.push(level);
      } else {
        levels.splice(index, 1);
      }

      return { ...state, levels: levels.sort() };
    });
  }

  /**
   * Set status filter
   */
  setStatusFilter(status: StatusFilter): void {
    this.filterState.update(state => ({
      ...state,
      status
    }));
  }

  /**
   * Set role filter
   */
  setRoleFilter(roleId: string | null): void {
    this.filterState.update(state => ({
      ...state,
      roleId
    }));
  }

  /**
   * Get current role filter
   */
  getRoleFilter(): string | null {
    return this.filterState().roleId;
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.filterState.set({
      categories: [],
      levels: [],
      status: StatusFilter.All,
      roleId: null
    });
  }

  /**
   * Get current category filter
   */
  getCategoryFilter(): string | null {
    const categories = this.filterState().categories;
    return categories.length > 0 ? categories[0] : null;
  }

  /**
   * Get current level filters
   */
  getLevelFilters(): number[] {
    return this.filterState().levels;
  }

  /**
   * Get current status filter
   */
  getStatusFilter(): StatusFilter {
    return this.filterState().status;
  }

  /**
   * Check if a specific level is selected
   */
  isLevelSelected(level: number): boolean {
    return this.filterState().levels.includes(level);
  }
}
