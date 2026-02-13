import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SkillsPageComponent } from './skills-page.component';
import { RoleService, ProgressService, ExportImportService } from '../../core/services';

describe('SkillsPageComponent', () => {
  let component: SkillsPageComponent;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };
  let mockRoleService: { getSelectedRole: ReturnType<typeof vi.fn> };
  let mockProgressService: { getAllProgress: ReturnType<typeof vi.fn> };
  let mockExportImportService: { exportToFile: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockRouter = {
      navigate: vi.fn()
    };

    mockRoleService = {
      getSelectedRole: vi.fn().mockReturnValue(null)
    };

    mockProgressService = {
      getAllProgress: vi.fn().mockReturnValue([])
    };

    mockExportImportService = {
      exportToFile: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [SkillsPageComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: RoleService, useValue: mockRoleService },
        { provide: ProgressService, useValue: mockProgressService },
        { provide: ExportImportService, useValue: mockExportImportService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(SkillsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('navigation', () => {
    it('should navigate to start page when changeRole called', () => {
      component.changeRole();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should navigate to analytics when viewAnalytics called', () => {
      component.viewAnalytics();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/analytics']);
    });
  });

  describe('export functionality', () => {
    it('should export progress data when exportProgress called', () => {
      const mockProgress = [
        {
          skillCode: 'PROG',
          level: 3,
          acquired: true,
          dateAcquired: '2024-01-01',
          evidence: ['Test']
        }
      ];
      mockProgressService.getAllProgress.mockReturnValue(mockProgress);

      component.exportProgress();

      expect(mockProgressService.getAllProgress).toHaveBeenCalled();
      expect(mockExportImportService.exportToFile).toHaveBeenCalled();
    });

    it('should include version and lastUpdated in exported data', () => {
      component.exportProgress();

      const exportCall = mockExportImportService.exportToFile.mock.calls[0][0];
      expect(exportCall.version).toBe('1.0');
      expect(exportCall.lastUpdated).toBeDefined();
      expect(exportCall.skills).toBeDefined();
    });

    it('should export empty skills array when no progress', () => {
      mockProgressService.getAllProgress.mockReturnValue([]);

      component.exportProgress();

      const exportCall = mockExportImportService.exportToFile.mock.calls[0][0];
      expect(exportCall.skills).toEqual([]);
    });

    it('should include selected role ID in exported data', () => {
      const mockRole = {
        id: 'role1',
        title: 'Software Developer',
        level: 3,
        coreSkills: [],
        specialismSkills: [],
        allSkills: []
      };
      mockRoleService.getSelectedRole.mockReturnValue(mockRole);

      component.exportProgress();

      const exportCall = mockExportImportService.exportToFile.mock.calls[0][0];
      expect(exportCall.selectedRoleId).toBe('role1');
    });

    it('should export null for selectedRoleId when no role selected', () => {
      mockRoleService.getSelectedRole.mockReturnValue(null);

      component.exportProgress();

      const exportCall = mockExportImportService.exportToFile.mock.calls[0][0];
      expect(exportCall.selectedRoleId).toBeNull();
    });
  });
});
