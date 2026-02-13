import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { FilterService } from './filter.service';
import { StatusFilter } from '../models';

describe('FilterService', () => {
  let service: FilterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FilterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have empty filters initially', () => {
      const filters = service.currentFilters();

      expect(filters.categories).toEqual([]);
      expect(filters.levels).toEqual([]);
      expect(filters.status).toBe(StatusFilter.All);
      expect(filters.roleId).toBeNull();
    });

    it('should have no active filters initially', () => {
      expect(service.hasActiveFilters()).toBe(false);
    });
  });

  describe('setCategoryFilter', () => {
    it('should set category filter', () => {
      service.setCategoryFilter('cat1');

      const filters = service.currentFilters();
      expect(filters.categories).toEqual(['cat1']);
    });

    it('should clear category filter when null', () => {
      service.setCategoryFilter('cat1');
      service.setCategoryFilter(null);

      const filters = service.currentFilters();
      expect(filters.categories).toEqual([]);
    });

    it('should update hasActiveFilters', () => {
      service.setCategoryFilter('cat1');

      expect(service.hasActiveFilters()).toBe(true);
    });
  });

  describe('setLevelFilters', () => {
    it('should set level filters', () => {
      service.setLevelFilters([1, 2, 3]);

      const filters = service.currentFilters();
      expect(filters.levels).toEqual([1, 2, 3]);
    });

    it('should clear level filters with empty array', () => {
      service.setLevelFilters([1, 2]);
      service.setLevelFilters([]);

      const filters = service.currentFilters();
      expect(filters.levels).toEqual([]);
    });

    it('should update hasActiveFilters', () => {
      service.setLevelFilters([1]);

      expect(service.hasActiveFilters()).toBe(true);
    });
  });

  describe('toggleLevel', () => {
    it('should add level when not present', () => {
      service.toggleLevel(1);

      const filters = service.currentFilters();
      expect(filters.levels).toContain(1);
    });

    it('should remove level when present', () => {
      service.setLevelFilters([1, 2, 3]);

      service.toggleLevel(2);

      const filters = service.currentFilters();
      expect(filters.levels).toEqual([1, 3]);
    });

    it('should keep levels sorted', () => {
      service.toggleLevel(3);
      service.toggleLevel(1);
      service.toggleLevel(2);

      const filters = service.currentFilters();
      expect(filters.levels).toEqual([1, 2, 3]);
    });
  });

  describe('setStatusFilter', () => {
    it('should set status filter to Acquired', () => {
      service.setStatusFilter(StatusFilter.Acquired);

      const filters = service.currentFilters();
      expect(filters.status).toBe(StatusFilter.Acquired);
    });

    it('should set status filter to Missing', () => {
      service.setStatusFilter(StatusFilter.Missing);

      const filters = service.currentFilters();
      expect(filters.status).toBe(StatusFilter.Missing);
    });

    it('should update hasActiveFilters when not All', () => {
      service.setStatusFilter(StatusFilter.Acquired);

      expect(service.hasActiveFilters()).toBe(true);
    });
  });

  describe('setRoleFilter', () => {
    it('should set role filter', () => {
      service.setRoleFilter('role1');

      const filters = service.currentFilters();
      expect(filters.roleId).toBe('role1');
    });

    it('should clear role filter when null', () => {
      service.setRoleFilter('role1');
      service.setRoleFilter(null);

      const filters = service.currentFilters();
      expect(filters.roleId).toBeNull();
    });

    it('should update hasActiveFilters', () => {
      service.setRoleFilter('role1');

      expect(service.hasActiveFilters()).toBe(true);
    });
  });

  describe('getRoleFilter', () => {
    it('should return null when no role filter set', () => {
      expect(service.getRoleFilter()).toBeNull();
    });

    it('should return current role filter', () => {
      service.setRoleFilter('role1');

      expect(service.getRoleFilter()).toBe('role1');
    });
  });

  describe('clearFilters', () => {
    it('should clear all filters', () => {
      service.setCategoryFilter('cat1');
      service.setLevelFilters([1, 2]);
      service.setStatusFilter(StatusFilter.Acquired);
      service.setRoleFilter('role1');

      service.clearFilters();

      const filters = service.currentFilters();
      expect(filters.categories).toEqual([]);
      expect(filters.levels).toEqual([]);
      expect(filters.status).toBe(StatusFilter.All);
      expect(filters.roleId).toBeNull();
    });

    it('should reset hasActiveFilters', () => {
      service.setCategoryFilter('cat1');
      service.clearFilters();

      expect(service.hasActiveFilters()).toBe(false);
    });
  });

  describe('getCategoryFilter', () => {
    it('should return null when no category set', () => {
      expect(service.getCategoryFilter()).toBeNull();
    });

    it('should return current category', () => {
      service.setCategoryFilter('cat1');

      expect(service.getCategoryFilter()).toBe('cat1');
    });
  });

  describe('getLevelFilters', () => {
    it('should return empty array when no levels set', () => {
      expect(service.getLevelFilters()).toEqual([]);
    });

    it('should return current level filters', () => {
      service.setLevelFilters([1, 2, 3]);

      expect(service.getLevelFilters()).toEqual([1, 2, 3]);
    });
  });

  describe('getStatusFilter', () => {
    it('should return All by default', () => {
      expect(service.getStatusFilter()).toBe(StatusFilter.All);
    });

    it('should return current status filter', () => {
      service.setStatusFilter(StatusFilter.Acquired);

      expect(service.getStatusFilter()).toBe(StatusFilter.Acquired);
    });
  });

  describe('isLevelSelected', () => {
    it('should return false when level not selected', () => {
      expect(service.isLevelSelected(1)).toBe(false);
    });

    it('should return true when level is selected', () => {
      service.setLevelFilters([1, 2, 3]);

      expect(service.isLevelSelected(2)).toBe(true);
    });

    it('should return false for unselected level', () => {
      service.setLevelFilters([1, 3]);

      expect(service.isLevelSelected(2)).toBe(false);
    });
  });

  describe('hasActiveFilters computed signal', () => {
    it('should be false with no filters', () => {
      expect(service.hasActiveFilters()).toBe(false);
    });

    it('should be true with category filter', () => {
      service.setCategoryFilter('cat1');

      expect(service.hasActiveFilters()).toBe(true);
    });

    it('should be true with level filters', () => {
      service.setLevelFilters([1]);

      expect(service.hasActiveFilters()).toBe(true);
    });

    it('should be true with non-All status', () => {
      service.setStatusFilter(StatusFilter.Acquired);

      expect(service.hasActiveFilters()).toBe(true);
    });

    it('should be true with role filter', () => {
      service.setRoleFilter('role1');

      expect(service.hasActiveFilters()).toBe(true);
    });

    it('should be true with multiple filters', () => {
      service.setCategoryFilter('cat1');
      service.setLevelFilters([1, 2]);
      service.setStatusFilter(StatusFilter.Acquired);

      expect(service.hasActiveFilters()).toBe(true);
    });
  });
});
