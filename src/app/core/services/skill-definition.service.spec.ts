import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SkillDefinitionService } from './skill-definition.service';
import { Category, SkillDefinition, SkillLevel } from '../models';

describe('SkillDefinitionService', () => {
  let service: SkillDefinitionService;
  let httpMock: HttpTestingController;

  const mockSkillLevels: SkillLevel[] = [
    { level: 1, description: 'Level 1 description' },
    { level: 2, description: 'Level 2 description' }
  ];

  const mockSkillDefinitions: Category[] = [
    {
      id: 'cat1',
      name: 'Programming',
      skills: [
        {
          code: 'PROG',
          name: 'Programming/software development',
          levels: mockSkillLevels
        },
        {
          code: 'TEST',
          name: 'Testing',
          levels: mockSkillLevels
        }
      ]
    },
    {
      id: 'cat2',
      name: 'Data',
      skills: [
        {
          code: 'DBAD',
          name: 'Database administration',
          levels: mockSkillLevels
        }
      ]
    }
  ];

  const mockConfig = {
    version: '9.0',
    categories: mockSkillDefinitions
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SkillDefinitionService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(SkillDefinitionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadDefinitions', () => {
    it('should load definitions from JSON file', () => {
      service.loadDefinitions().subscribe(data => {
        expect(data).toEqual(mockConfig);
        expect(service.getCategories().length).toBe(2);
      });

      const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      expect(req.request.method).toBe('GET');
      req.flush(mockConfig);
    });

    it('should set loaded flag after loading', () => {
      expect(service.isLoaded()).toBe(false);

      service.loadDefinitions().subscribe();

      const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.flush(mockConfig);

      expect(service.isLoaded()).toBe(true);
    });

    it('should update definitions signal', () => {
      service.loadDefinitions().subscribe();

      const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.flush(mockConfig);

      const categories = service.getCategories();
      expect(categories.length).toBe(2);
      expect(categories[0].id).toBe('cat1');
    });
  });

  describe('getCategories', () => {
    it('should return empty array when no definitions loaded', () => {
      expect(service.getCategories()).toEqual([]);
    });

    it('should return all categories after loading', () => {
      service.loadDefinitions().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.flush(mockConfig);

      const categories = service.getCategories();
      expect(categories.length).toBe(2);
      expect(categories[0].name).toBe('Programming');
      expect(categories[1].name).toBe('Data');
    });
  });

  describe('getSkillsByCategory', () => {
    beforeEach(() => {
      service.loadDefinitions().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.flush(mockConfig);
    });

    it('should return skills for valid category', () => {
      const skills = service.getSkillsByCategory('cat1');

      expect(skills.length).toBe(2);
      expect(skills[0].code).toBe('PROG');
      expect(skills[1].code).toBe('TEST');
    });

    it('should return empty array for non-existent category', () => {
      const skills = service.getSkillsByCategory('nonexistent');

      expect(skills).toEqual([]);
    });

    it('should return correct skills for different category', () => {
      const skills = service.getSkillsByCategory('cat2');

      expect(skills.length).toBe(1);
      expect(skills[0].code).toBe('DBAD');
    });
  });

  describe('getSkillByCode', () => {
    beforeEach(() => {
      service.loadDefinitions().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.flush(mockConfig);
    });

    it('should return skill when found', () => {
      const skill = service.getSkillByCode('PROG');

      expect(skill).toBeDefined();
      expect(skill?.name).toBe('Programming/software development');
    });

    it('should return undefined when not found', () => {
      const skill = service.getSkillByCode('NONEXISTENT');

      expect(skill).toBeUndefined();
    });

    it('should find skills in different categories', () => {
      const skill1 = service.getSkillByCode('TEST');
      const skill2 = service.getSkillByCode('DBAD');

      expect(skill1).toBeDefined();
      expect(skill1?.name).toBe('Testing');
      expect(skill2).toBeDefined();
      expect(skill2?.name).toBe('Database administration');
    });

    it('should return first match when duplicate codes exist', () => {
      const duplicateConfig = {
        version: '9.0',
        categories: [
          {
            id: 'cat1',
            name: 'Category 1',
            skills: [
              {
                code: 'DUP',
                name: 'First Duplicate',
                levels: mockSkillLevels
              }
            ]
          },
          {
            id: 'cat2',
            name: 'Category 2',
            skills: [
              {
                code: 'DUP',
                name: 'Second Duplicate',
                levels: mockSkillLevels
              }
            ]
          }
        ]
      };

      service.loadDefinitions().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.flush(duplicateConfig);

      const skill = service.getSkillByCode('DUP');
      expect(skill?.name).toBe('First Duplicate');
    });
  });

  describe('isLoaded', () => {
    it('should return false initially', () => {
      expect(service.isLoaded()).toBe(false);
    });

    it('should return true after loading', () => {
      service.loadDefinitions().subscribe();
      const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.flush(mockConfig);

      expect(service.isLoaded()).toBe(true);
    });
  });

  describe('getAllSkills', () => {
    describe('with empty service', () => {
      it('should return empty array when no skills loaded', () => {
        expect(service.getAllSkills()).toEqual([]);
      });
    });

    describe('with loaded data', () => {
      beforeEach(() => {
        service.loadDefinitions().subscribe();
        const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
        req.flush(mockConfig);
      });

      it('should return all skills flattened across categories', () => {
        const skills = service.getAllSkills();

        expect(skills.length).toBe(3);
        expect(skills.map(s => s.code)).toContain('PROG');
        expect(skills.map(s => s.code)).toContain('TEST');
        expect(skills.map(s => s.code)).toContain('DBAD');
      });

      it('should maintain skill properties', () => {
        const skills = service.getAllSkills();
        const progSkill = skills.find(s => s.code === 'PROG');

        expect(progSkill).toBeDefined();
        expect(progSkill?.name).toBe('Programming/software development');
        expect(progSkill?.levels.length).toBe(2);
      });

      it('should return skills from all categories', () => {
        const skills = service.getAllSkills();
        const cat1Skills = mockSkillDefinitions[0].skills;
        const cat2Skills = mockSkillDefinitions[1].skills;

        expect(skills.length).toBe(cat1Skills.length + cat2Skills.length);
      });
    });
  });

  describe('error handling', () => {
    it('should handle HTTP errors', () => {
      service.loadDefinitions().subscribe({
        next: () => {
          throw new Error('Should not succeed');
        },
        error: (error) => {
          expect(error).toBeDefined();
        }
      });

      const req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.error(new ProgressEvent('Network error'), { status: 404 });
    });
  });

  describe('multiple loads', () => {
    it('should allow reloading definitions', () => {
      // First load
      service.loadDefinitions().subscribe();
      let req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.flush(mockConfig);

      expect(service.getCategories().length).toBe(2);

      // Second load with different data
      const newConfig = {
        version: '9.0',
        categories: [
          {
            id: 'cat3',
            name: 'New Category',
            skills: [
              {
                code: 'NEW',
                name: 'New Skill',
                levels: mockSkillLevels
              }
            ]
          }
        ]
      };

      service.loadDefinitions().subscribe();
      req = httpMock.expectOne('/assets/config/sfia-9-skills.json');
      req.flush(newConfig);

      const categories = service.getCategories();
      expect(categories.length).toBe(1);
      expect(categories[0].id).toBe('cat3');
    });
  });
});
