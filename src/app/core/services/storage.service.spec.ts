import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { StorageService } from './storage.service';
import { SkillProgress } from '../models';

describe('StorageService', () => {
  let service: StorageService;
  let mockLocalStorage: { [key: string]: string };

  beforeEach(() => {
    // Mock localStorage
    mockLocalStorage = {};

    const localStorageMock = {
      getItem: vi.fn((key: string) => mockLocalStorage[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        mockLocalStorage[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete mockLocalStorage[key];
      }),
      clear: vi.fn(() => {
        mockLocalStorage = {};
      }),
      key: vi.fn((index: number) => {
        const keys = Object.keys(mockLocalStorage);
        return keys[index] || null;
      }),
      get length() {
        return Object.keys(mockLocalStorage).length;
      }
    };

    vi.stubGlobal('localStorage', localStorageMock);

    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('saveProgress', () => {
    it('should save progress to localStorage', () => {
      const skills: SkillProgress[] = [
        {
          skillCode: 'PROG',
          level: 3,
          acquired: true,
          dateAcquired: '2024-01-01',
          evidence: ['Test evidence']
        }
      ];

      const result = service.saveProgress(skills);

      expect(result).toBe(true);
      expect(localStorage.setItem).toHaveBeenCalled();
      const savedData = JSON.parse(mockLocalStorage['sfia-skill-tracker-progress']);
      expect(savedData.skills).toEqual(skills);
      expect(savedData.version).toBe('1.0');
    });

    it('should return false on error', () => {
      // Override the mock to throw an error
      vi.mocked(localStorage.setItem).mockImplementation(() => {
        throw new Error('Quota exceeded');
      });

      const result = service.saveProgress([]);

      expect(result).toBe(false);
    });
  });

  describe('loadProgress', () => {
    it('should load progress from localStorage', () => {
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
      mockLocalStorage['sfia-skill-tracker-progress'] = JSON.stringify(mockData);

      const result = service.loadProgress();

      expect(result).toEqual(mockData);
    });

    it('should return null when no data exists', () => {
      const result = service.loadProgress();

      expect(result).toBeNull();
    });

    it('should return null for invalid JSON', () => {
      mockLocalStorage['sfia-skill-tracker-progress'] = 'invalid json';

      const result = service.loadProgress();

      expect(result).toBeNull();
    });

    it('should return null for invalid data structure', () => {
      mockLocalStorage['sfia-skill-tracker-progress'] = JSON.stringify({
        invalid: 'structure'
      });

      const result = service.loadProgress();

      expect(result).toBeNull();
    });
  });

  describe('clearProgress', () => {
    it('should clear progress from localStorage', () => {
      mockLocalStorage['sfia-skill-tracker-progress'] = 'data';

      const result = service.clearProgress();

      expect(result).toBe(true);
      expect(localStorage.removeItem).toHaveBeenCalledWith('sfia-skill-tracker-progress');
    });

    it('should return false on error', () => {
      // Override the mock to throw an error
      vi.mocked(localStorage.removeItem).mockImplementation(() => {
        throw new Error('Error');
      });

      const result = service.clearProgress();

      expect(result).toBe(false);
    });
  });

  describe('isAvailable', () => {
    it('should return true when localStorage is available', () => {
      const result = service.isAvailable();

      expect(result).toBe(true);
    });

    it('should return false when localStorage throws error', () => {
      // Override the mock to throw an error
      vi.mocked(localStorage.setItem).mockImplementation(() => {
        throw new Error('Not available');
      });

      const result = service.isAvailable();

      expect(result).toBe(false);
    });
  });

  describe('getStorageInfo', () => {
    it('should return storage info', () => {
      mockLocalStorage['sfia-skill-tracker-progress'] = 'test data';

      const result = service.getStorageInfo();

      expect(result.available).toBe(true);
      expect(result.used).toBeGreaterThan(0);
    });

    it('should return zero used when no data', () => {
      const result = service.getStorageInfo();

      expect(result.available).toBe(true);
      expect(result.used).toBe(0);
    });
  });
});
