import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ExportImportService } from './export-import.service';
import { ProgressData, SkillProgress } from '../models';

describe('ExportImportService', () => {
  let service: ExportImportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExportImportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('exportToFile', () => {
    it('should create and trigger download', () => {
      const mockData: ProgressData = {
        version: '1.0',
        lastUpdated: '2024-01-01T00:00:00Z',
        skills: []
      };

      // Mock DOM methods
      const mockLink = {
        href: '',
        download: '',
        click: vi.fn()
      };
      vi.spyOn(document, 'createElement').mockReturnValue(mockLink as any);
      vi.spyOn(document.body, 'appendChild').mockImplementation(() => mockLink as any);
      vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockLink as any);
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

      service.exportToFile(mockData);

      expect(document.createElement).toHaveBeenCalledWith('a');
      expect(mockLink.click).toHaveBeenCalled();
      expect(mockLink.download).toContain('sfia-progress-');
      expect(mockLink.download).toContain('.json');
    });

    it('should throw error on failure', () => {
      vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
        throw new Error('Failed');
      });

      expect(() => {
        service.exportToFile({} as any);
      }).toThrow();
    });
  });

  describe('parseImportFile', () => {
    it('should parse valid JSON file', async () => {
      const mockData: ProgressData = {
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

      const mockFile = {
        text: vi.fn().mockResolvedValue(JSON.stringify(mockData))
      } as unknown as File;

      const result = await service.parseImportFile(mockFile);

      expect(result).toEqual(mockData);
    });

    it('should throw error for invalid JSON', async () => {
      const mockFile = {
        text: vi.fn().mockResolvedValue('invalid json')
      } as unknown as File;

      await expect(service.parseImportFile(mockFile)).rejects.toThrow(/Invalid JSON file/);
    });

    it('should throw error for invalid data structure', async () => {
      const mockFile = {
        text: vi.fn().mockResolvedValue(JSON.stringify({ invalid: 'data' }))
      } as unknown as File;

      await expect(service.parseImportFile(mockFile)).rejects.toThrow();
    });
  });

  describe('validateProgressData', () => {
    it('should validate correct data structure', () => {
      const validData: ProgressData = {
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

      const result = service.validateProgressData(validData);

      expect(result.valid).toBe(true);
    });

    it('should reject null data', () => {
      const result = service.validateProgressData(null);

      expect(result.valid).toBe(false);
      expect(result.error).toContain('object');
    });

    it('should reject missing version', () => {
      const result = service.validateProgressData({
        lastUpdated: '2024-01-01T00:00:00Z',
        skills: []
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('version');
    });

    it('should reject missing lastUpdated', () => {
      const result = service.validateProgressData({
        version: '1.0',
        skills: []
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('lastUpdated');
    });

    it('should reject non-array skills', () => {
      const result = service.validateProgressData({
        version: '1.0',
        lastUpdated: '2024-01-01T00:00:00Z',
        skills: 'not an array'
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('array');
    });

    it('should reject invalid skill entry', () => {
      const result = service.validateProgressData({
        version: '1.0',
        lastUpdated: '2024-01-01T00:00:00Z',
        skills: [{ invalid: 'skill' }]
      });

      expect(result.valid).toBe(false);
    });

    it('should reject skill with invalid level', () => {
      const result = service.validateProgressData({
        version: '1.0',
        lastUpdated: '2024-01-01T00:00:00Z',
        skills: [
          {
            skillCode: 'PROG',
            level: 10, // Invalid: must be 1-7
            acquired: true,
            dateAcquired: null,
            evidence: []
          }
        ]
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('level');
    });
  });

  describe('mergeSkills', () => {
    it('should merge existing and imported skills', () => {
      const existing: SkillProgress[] = [
        {
          skillCode: 'PROG',
          level: 3,
          acquired: true,
          dateAcquired: '2024-01-01',
          evidence: ['Original']
        }
      ];

      const imported: SkillProgress[] = [
        {
          skillCode: 'TEST',
          level: 4,
          acquired: true,
          dateAcquired: '2024-01-02',
          evidence: ['New']
        }
      ];

      const result = service.mergeSkills(existing, imported);

      expect(result.length).toBe(2);
      expect(result.find(s => s.skillCode === 'PROG')).toBeDefined();
      expect(result.find(s => s.skillCode === 'TEST')).toBeDefined();
    });

    it('should override existing skills with imported ones', () => {
      const existing: SkillProgress[] = [
        {
          skillCode: 'PROG',
          level: 3,
          acquired: true,
          dateAcquired: '2024-01-01',
          evidence: ['Original']
        }
      ];

      const imported: SkillProgress[] = [
        {
          skillCode: 'PROG',
          level: 3,
          acquired: true,
          dateAcquired: '2024-01-02',
          evidence: ['Updated']
        }
      ];

      const result = service.mergeSkills(existing, imported);

      expect(result.length).toBe(1);
      expect(result[0].evidence).toEqual(['Updated']);
    });
  });

  describe('getImportStats', () => {
    it('should calculate import statistics', () => {
      const existing: SkillProgress[] = [
        {
          skillCode: 'PROG',
          level: 3,
          acquired: true,
          dateAcquired: '2024-01-01',
          evidence: ['Original']
        }
      ];

      const imported: SkillProgress[] = [
        {
          skillCode: 'PROG',
          level: 3,
          acquired: true,
          dateAcquired: '2024-01-02',
          evidence: ['Updated']
        },
        {
          skillCode: 'TEST',
          level: 4,
          acquired: true,
          dateAcquired: '2024-01-02',
          evidence: ['New']
        }
      ];

      const stats = service.getImportStats(existing, imported);

      expect(stats.total).toBe(2);
      expect(stats.new).toBe(1);
      expect(stats.updated).toBe(1);
    });

    it('should handle empty existing skills', () => {
      const imported: SkillProgress[] = [
        {
          skillCode: 'TEST',
          level: 4,
          acquired: true,
          dateAcquired: '2024-01-02',
          evidence: ['New']
        }
      ];

      const stats = service.getImportStats([], imported);

      expect(stats.total).toBe(1);
      expect(stats.new).toBe(1);
      expect(stats.updated).toBe(0);
    });
  });

  describe('isVersionCompatible', () => {
    it('should accept version 1.0', () => {
      expect(service.isVersionCompatible('1.0')).toBe(true);
    });

    it('should reject other versions', () => {
      expect(service.isVersionCompatible('2.0')).toBe(false);
      expect(service.isVersionCompatible('0.9')).toBe(false);
    });
  });
});
