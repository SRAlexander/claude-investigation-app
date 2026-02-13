import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { RoleSetupComponent } from './role-setup.component';
import { RoleService, FilterService } from '../../core/services';
import { Role } from '../../core/models';

describe('RoleSetupComponent', () => {
  let component: RoleSetupComponent;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };
  let mockRoleService: {
    getRoles: ReturnType<typeof vi.fn>;
    getRoleById: ReturnType<typeof vi.fn>;
    setSelectedRole: ReturnType<typeof vi.fn>;
  };
  let mockFilterService: {
    setRoleFilter: ReturnType<typeof vi.fn>;
    setLevelFilters: ReturnType<typeof vi.fn>;
  };

  const mockRole: Role = {
    id: 'role1',
    title: 'Software Developer',
    level: 3,
    coreSkills: ['PROG'],
    specialismSkills: ['TEST'],
    allSkills: ['PROG', 'TEST']
  };

  beforeEach(async () => {
    mockRouter = {
      navigate: vi.fn()
    };

    mockRoleService = {
      getRoles: vi.fn().mockReturnValue([mockRole]),
      getRoleById: vi.fn().mockReturnValue(mockRole),
      setSelectedRole: vi.fn()
    };

    mockFilterService = {
      setRoleFilter: vi.fn(),
      setLevelFilters: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [RoleSetupComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: RoleService, useValue: mockRoleService },
        { provide: FilterService, useValue: mockFilterService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(RoleSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('role selection', () => {
    it('should update selected role when onRoleChange called', () => {
      component.onRoleChange('role1');

      expect(component.selectedRoleId()).toBe('role1');
    });

    it('should handle empty role selection', () => {
      component.onRoleChange('');

      expect(component.selectedRoleId()).toBe('');
    });
  });

  describe('continue', () => {
    it('should set role, filters, and navigate when role selected', () => {
      component.selectedRoleId.set('role1');

      component.continue();

      expect(mockRoleService.getRoleById).toHaveBeenCalledWith('role1');
      expect(mockRoleService.setSelectedRole).toHaveBeenCalledWith(mockRole);
      expect(mockFilterService.setRoleFilter).toHaveBeenCalledWith('role1');
      expect(mockFilterService.setLevelFilters).toHaveBeenCalledWith([3]);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/skills']);
    });

    it('should clear filters and navigate when no role selected', () => {
      component.selectedRoleId.set('');

      component.continue();

      expect(mockRoleService.setSelectedRole).toHaveBeenCalledWith(null);
      expect(mockFilterService.setRoleFilter).toHaveBeenCalledWith(null);
      expect(mockFilterService.setLevelFilters).toHaveBeenCalledWith([]);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/skills']);
    });
  });

  describe('back', () => {
    it('should navigate back to start page', () => {
      component.back();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    });
  });

  describe('template', () => {
    it('should display page heading', () => {
      const fixture = TestBed.createComponent(RoleSetupComponent);
      const compiled = fixture.nativeElement as HTMLElement;

      const heading = compiled.querySelector('h1');
      expect(heading?.textContent).toContain('Select your role');
    });

    it('should display continue button', () => {
      const fixture = TestBed.createComponent(RoleSetupComponent);
      const compiled = fixture.nativeElement as HTMLElement;

      const button = compiled.querySelector('.govuk-button');
      expect(button?.textContent).toContain('Continue');
    });

    it('should not display import functionality', () => {
      const fixture = TestBed.createComponent(RoleSetupComponent);
      const compiled = fixture.nativeElement as HTMLElement;

      const fileInput = compiled.querySelector('input[type="file"]');
      expect(fileInput).toBeNull();
    });
  });
});
