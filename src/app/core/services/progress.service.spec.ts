import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ProgressService } from './progress.service';
import { StorageService } from './storage.service';
import { SkillProgress } from '../models';

describe('ProgressService', () => {
  let service: ProgressService;
  let storageServiceMock: { loadProgress: ReturnType<typeof vi.fn>; saveProgress: ReturnType<typeof vi.fn>; clearProgress: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    storageServiceMock = {
      loadProgress: vi.fn().mockReturnValue(null),
      saveProgress: vi.fn().mockReturnValue(true),
      clearProgress: vi.fn().mockReturnValue(true)
    };

    TestBed.configureTestingModule({
      providers: [
        ProgressService,
        { provide: StorageService, useValue: storageServiceMock }
      ]
    });

    service = TestBed.inject(ProgressService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initialization', () => {
    it('should load progress from storage on creation', () => {
      expect(storageServiceMock.loadProgress).toHaveBeenCalled();
    });

    it('should load existing progress data', () => {
      const mockData = {
        version: '1.0',
        lastUpdated: '2024-01-01T00:00:00Z',
        skills: [
          {
            skillCode: 'PROG',
            level: 3,
            acquired: true,
            dateAcquired: '2024-01-01',
            evidence: ['Test']
          }
        ]
      };

      // Configure a new TestBed with mocked storage that returns data
      const mockStorage = {
        loadProgress: vi.fn().mockReturnValue(mockData),
        saveProgress: vi.fn(),
        clearProgress: vi.fn()
      };

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ProgressService,
          { provide: StorageService, useValue: mockStorage }
        ]
      });

      const newService = TestBed.inject(ProgressService);

      expect(newService.getAllProgress().length).toBe(1);
      expect(newService.getAllProgress()[0].skillCode).toBe('PROG');
    });
  });

  describe('markAsAcquired', () => {
    it('should mark a skill as acquired', () => {
      service.markAsAcquired('PROG', 3, '2024-01-01', ['Test evidence']);

      const progress = service.getProgress('PROG', 3);

      expect(progress).toBeDefined();
      expect(progress?.acquired).toBe(true);
      expect(progress?.dateAcquired).toBe('2024-01-01');
      expect(progress?.evidence).toEqual(['Test evidence']);
    });

    it('should use current date if not provided', () => {
      service.markAsAcquired('PROG', 3);

      const progress = service.getProgress('PROG', 3);

      expect(progress?.dateAcquired).toBeTruthy();
    });

    it('should use empty evidence if not provided', () => {
      service.markAsAcquired('PROG', 3);

      const progress = service.getProgress('PROG', 3);

      expect(progress?.evidence).toEqual([]);
    });
  });

  describe('unmarkSkill', () => {
    it('should remove skill progress', () => {
      service.markAsAcquired('PROG', 3);

      service.unmarkSkill('PROG', 3);

      const progress = service.getProgress('PROG', 3);
      expect(progress).toBeUndefined();
    });
  });

  describe('getProgress', () => {
    it('should return progress for a skill', () => {
      service.markAsAcquired('PROG', 3, '2024-01-01', ['Test']);

      const progress = service.getProgress('PROG', 3);

      expect(progress).toBeDefined();
      expect(progress?.skillCode).toBe('PROG');
      expect(progress?.level).toBe(3);
    });

    it('should return undefined for non-existent skill', () => {
      const progress = service.getProgress('NONE', 1);

      expect(progress).toBeUndefined();
    });
  });

  describe('isAcquired', () => {
    it('should return true for acquired skill', () => {
      service.markAsAcquired('PROG', 3);

      expect(service.isAcquired('PROG', 3)).toBe(true);
    });

    it('should return false for non-acquired skill', () => {
      expect(service.isAcquired('PROG', 3)).toBe(false);
    });
  });

  describe('updateProgress', () => {
    it('should update existing progress', () => {
      service.markAsAcquired('PROG', 3, '2024-01-01', ['Original']);

      service.updateProgress('PROG', 3, { evidence: ['Updated'] });

      const progress = service.getProgress('PROG', 3);
      expect(progress?.evidence).toEqual(['Updated']);
    });

    it('should not create new entry if skill does not exist', () => {
      service.updateProgress('NONE', 1, { evidence: ['Test'] });

      const progress = service.getProgress('NONE', 1);
      expect(progress).toBeUndefined();
    });
  });

  describe('toggleAcquired', () => {
    it('should mark skill as acquired when not acquired', () => {
      service.toggleAcquired('PROG', 3);

      expect(service.isAcquired('PROG', 3)).toBe(true);
    });

    it('should unmark skill when already acquired', () => {
      service.markAsAcquired('PROG', 3);

      service.toggleAcquired('PROG', 3);

      expect(service.isAcquired('PROG', 3)).toBe(false);
    });
  });

  describe('getAllProgress', () => {
    it('should return all progress entries', () => {
      service.markAsAcquired('PROG', 3);
      service.markAsAcquired('TEST', 4);

      const all = service.getAllProgress();

      expect(all.length).toBe(2);
    });

    it('should return empty array when no progress', () => {
      const all = service.getAllProgress();

      expect(all).toEqual([]);
    });
  });

  describe('clearAll', () => {
    it('should clear all progress', () => {
      service.markAsAcquired('PROG', 3);
      service.markAsAcquired('TEST', 4);

      service.clearAll();

      expect(service.getAllProgress().length).toBe(0);
      expect(storageServiceMock.clearProgress).toHaveBeenCalled();
    });
  });

  describe('importProgress', () => {
    it('should import skills with merge', () => {
      service.markAsAcquired('PROG', 3, '2024-01-01', ['Original']);

      const imported: SkillProgress[] = [
        {
          skillCode: 'TEST',
          level: 4,
          acquired: true,
          dateAcquired: '2024-01-02',
          evidence: ['Imported']
        }
      ];

      service.importProgress(imported, false);

      expect(service.getAllProgress().length).toBe(2);
      expect(service.isAcquired('PROG', 3)).toBe(true);
      expect(service.isAcquired('TEST', 4)).toBe(true);
    });

    it('should replace all when replaceExisting is true', () => {
      service.markAsAcquired('PROG', 3);

      const imported: SkillProgress[] = [
        {
          skillCode: 'TEST',
          level: 4,
          acquired: true,
          dateAcquired: '2024-01-02',
          evidence: ['New']
        }
      ];

      service.importProgress(imported, true);

      expect(service.getAllProgress().length).toBe(1);
      expect(service.isAcquired('PROG', 3)).toBe(false);
      expect(service.isAcquired('TEST', 4)).toBe(true);
    });
  });

  describe('getStatistics', () => {
    it('should return correct statistics', () => {
      service.markAsAcquired('PROG', 3);
      service.markAsAcquired('TEST', 4);

      const stats = service.getStatistics();

      expect(stats.total).toBe(2);
      expect(stats.acquired).toBe(2);
      expect(stats.pending).toBe(0);
    });
  });

  describe('acquiredCount', () => {
    it('should return count of acquired skills', () => {
      service.markAsAcquired('PROG', 3);
      service.markAsAcquired('TEST', 4);

      expect(service.acquiredCount()).toBe(2);
    });

    it('should return 0 when no skills acquired', () => {
      expect(service.acquiredCount()).toBe(0);
    });
  });
});
