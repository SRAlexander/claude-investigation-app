import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { RoleService } from './role.service';
import { Role, RolesData } from '../models';

describe('RoleService', () => {
  let service: RoleService;
  let httpMock: HttpTestingController;

  const mockRolesData: RolesData = {
    version: '9.0',
    roles: [
      {
        id: 'role1',
        title: 'Software Developer',
        level: 3,
        coreSkills: ['PROG', 'TEST'],
        specialismSkills: ['DBAD'],
        allSkills: ['PROG', 'TEST', 'DBAD']
      },
      {
        id: 'role2',
        title: 'Senior Developer',
        level: 4,
        coreSkills: ['PROG', 'ARCH'],
        specialismSkills: ['DBAD', 'UNAN'],
        allSkills: ['PROG', 'ARCH', 'DBAD', 'UNAN']
      },
      {
        id: 'role3',
        title: 'Junior Developer',
        level: 2,
        coreSkills: ['PROG'],
        specialismSkills: [],
        allSkills: ['PROG']
      }
    ]
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        RoleService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(RoleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadRoles', () => {
    it('should load roles from JSON file', () => {
      service.loadRoles().subscribe(data => {
        expect(data).toEqual(mockRolesData);
        expect(service.getRoles().length).toBe(3);
      });

      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      expect(req.request.method).toBe('GET');
      req.flush(mockRolesData);
    });

    it('should set loaded flag after loading', () => {
      expect(service.isLoaded()).toBe(false);

      service.loadRoles().subscribe();

      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);

      expect(service.isLoaded()).toBe(true);
    });

    it('should update roles signal', () => {
      service.loadRoles().subscribe();

      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);

      expect(service.roles().length).toBe(3);
      expect(service.roles()[0].id).toBe('role1');
    });
  });

  describe('getRoles', () => {
    it('should return empty array when no roles loaded', () => {
      expect(service.getRoles()).toEqual([]);
    });

    it('should return all roles after loading', () => {
      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);

      const roles = service.getRoles();
      expect(roles.length).toBe(3);
      expect(roles[0].title).toBe('Software Developer');
    });
  });

  describe('getSelectedRole', () => {
    it('should return null initially', () => {
      expect(service.getSelectedRole()).toBeNull();
    });

    it('should return selected role after setting', () => {
      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);

      const role = service.getRoles()[0];
      service.setSelectedRole(role);

      expect(service.getSelectedRole()).toEqual(role);
    });
  });

  describe('setSelectedRole', () => {
    it('should set the selected role', () => {
      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);

      const role = service.getRoles()[0];
      service.setSelectedRole(role);

      expect(service.getSelectedRole()?.id).toBe('role1');
    });

    it('should allow setting to null', () => {
      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);

      const role = service.getRoles()[0];
      service.setSelectedRole(role);
      service.setSelectedRole(null);

      expect(service.getSelectedRole()).toBeNull();
    });
  });

  describe('getRoleById', () => {
    beforeEach(() => {
      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);
    });

    it('should return role when found', () => {
      const role = service.getRoleById('role1');

      expect(role).toBeDefined();
      expect(role?.title).toBe('Software Developer');
    });

    it('should return undefined when not found', () => {
      const role = service.getRoleById('nonexistent');

      expect(role).toBeUndefined();
    });
  });

  describe('getRolesByLevel', () => {
    beforeEach(() => {
      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);
    });

    it('should return roles matching level', () => {
      const roles = service.getRolesByLevel(3);

      expect(roles.length).toBe(1);
      expect(roles[0].title).toBe('Software Developer');
    });

    it('should return empty array for level with no roles', () => {
      const roles = service.getRolesByLevel(7);

      expect(roles).toEqual([]);
    });

    it('should return multiple roles for same level', () => {
      const extraRole: Role = {
        id: 'role4',
        title: 'Another Level 3 Role',
        level: 3,
        coreSkills: ['PROG'],
        specialismSkills: [],
        allSkills: ['PROG']
      };

      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush({
        version: '9.0',
        roles: [...mockRolesData.roles, extraRole]
      });

      const roles = service.getRolesByLevel(3);
      expect(roles.length).toBe(2);
    });
  });

  describe('searchRoles', () => {
    beforeEach(() => {
      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);
    });

    it('should find roles by partial title match', () => {
      const roles = service.searchRoles('Developer');

      expect(roles.length).toBe(3);
    });

    it('should be case insensitive', () => {
      const roles = service.searchRoles('senior');

      expect(roles.length).toBe(1);
      expect(roles[0].title).toBe('Senior Developer');
    });

    it('should return empty array when no match', () => {
      const roles = service.searchRoles('Manager');

      expect(roles).toEqual([]);
    });

    it('should find single role by exact title', () => {
      const roles = service.searchRoles('Junior Developer');

      expect(roles.length).toBe(1);
      expect(roles[0].id).toBe('role3');
    });

    it('should find roles by partial word', () => {
      const roles = service.searchRoles('Sen');

      expect(roles.length).toBe(1);
      expect(roles[0].title).toBe('Senior Developer');
    });
  });

  describe('isLoaded', () => {
    it('should return false initially', () => {
      expect(service.isLoaded()).toBe(false);
    });

    it('should return true after loading', () => {
      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);

      expect(service.isLoaded()).toBe(true);
    });
  });

  describe('roles signal', () => {
    it('should provide readonly access to roles', () => {
      service.loadRoles().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-roles.json');
      req.flush(mockRolesData);

      const rolesSignal = service.roles;
      expect(rolesSignal().length).toBe(3);
    });
  });
});
