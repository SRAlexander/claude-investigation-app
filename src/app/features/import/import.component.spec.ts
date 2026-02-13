import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ImportComponent } from './import.component';
import { ExportImportService, ProgressService, RoleService, FilterService } from '../../core/services';

describe('ImportComponent', () => {
  let component: ImportComponent;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };
  let mockExportImportService: {
    parseImportFile: ReturnType<typeof vi.fn>;
    isVersionCompatible: ReturnType<typeof vi.fn>;
  };
  let mockProgressService: { getAllProgress: ReturnType<typeof vi.fn>; importProgress: ReturnType<typeof vi.fn> };
  let mockRoleService: { getRoleById: ReturnType<typeof vi.fn>; setSelectedRole: ReturnType<typeof vi.fn> };
  let mockFilterService: { setRoleFilter: ReturnType<typeof vi.fn>; setLevelFilters: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockRouter = {
      navigate: vi.fn()
    };

    mockExportImportService = {
      parseImportFile: vi.fn(),
      isVersionCompatible: vi.fn().mockReturnValue(true)
    };

    mockProgressService = {
      getAllProgress: vi.fn().mockReturnValue([]),
      importProgress: vi.fn()
    };

    mockRoleService = {
      getRoleById: vi.fn(),
      setSelectedRole: vi.fn()
    };

    mockFilterService = {
      setRoleFilter: vi.fn(),
      setLevelFilters: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ImportComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: ExportImportService, useValue: mockExportImportService },
        { provide: ProgressService, useValue: mockProgressService },
        { provide: RoleService, useValue: mockRoleService },
        { provide: FilterService, useValue: mockFilterService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate back to start', () => {
    component.back();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });

  describe('role and filter restoration', () => {
    it('should restore role and filters when importing with selectedRoleId', async () => {
      const mockRole = {
        id: 'role1',
        title: 'Software Developer',
        level: 3,
        coreSkills: [],
        specialismSkills: [],
        allSkills: []
      };
      const mockImportData = {
        version: '1.0',
        lastUpdated: '2024-01-01',
        skills: [],
        selectedRoleId: 'role1'
      };

      mockExportImportService.parseImportFile.mockResolvedValue(mockImportData);
      mockRoleService.getRoleById.mockReturnValue(mockRole);

      const file = new File(['{}'], 'test.json', { type: 'application/json' });
      const event = { target: { files: [file], value: '' } } as any;

      await component.onFileSelected(event);
      // Wait for async operations
      await new Promise(resolve => setTimeout(resolve, 0));

      expect(mockRoleService.setSelectedRole).toHaveBeenCalledWith(mockRole);
      expect(mockFilterService.setRoleFilter).toHaveBeenCalledWith('role1');
      expect(mockFilterService.setLevelFilters).toHaveBeenCalledWith([3]);
    });

    it('should not set filters when importing without selectedRoleId', async () => {
      const mockImportData = {
        version: '1.0',
        lastUpdated: '2024-01-01',
        skills: [],
        selectedRoleId: null
      };

      mockExportImportService.parseImportFile.mockResolvedValue(mockImportData);

      const file = new File(['{}'], 'test.json', { type: 'application/json' });
      const event = { target: { files: [file], value: '' } } as any;

      await component.onFileSelected(event);
      // Wait for async operations
      await new Promise(resolve => setTimeout(resolve, 0));

      expect(mockRoleService.setSelectedRole).not.toHaveBeenCalled();
      expect(mockFilterService.setRoleFilter).not.toHaveBeenCalled();
      expect(mockFilterService.setLevelFilters).not.toHaveBeenCalled();
    });
  });
});
