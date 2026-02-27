import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { TechnicalSkillsService } from './technical-skills.service';
import { TechnicalSkillsData } from '../models';

describe('TechnicalSkillsService', () => {
  let service: TechnicalSkillsService;
  let httpMock: HttpTestingController;
  let mockLocalStorage: { [key: string]: string };

  beforeEach(() => {
    mockLocalStorage = {};

    vi.stubGlobal('localStorage', {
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
      key: vi.fn(),
      length: 0
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TechnicalSkillsService]
    });

    service = TestBed.inject(TechnicalSkillsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    vi.unstubAllGlobals();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadSkillsData', () => {
    it('should load technical skills data from JSON file', (done) => {
      const mockData: TechnicalSkillsData = {
        categories: [
          {
            id: 'frontend',
            name: 'Frontend',
            description: 'Frontend skills',
            skills: [
              { id: 'react', name: 'React', description: 'React library' }
            ]
          }
        ],
        proficiencyLevels: [
          { level: 1, name: 'Awareness', description: 'Basic understanding' }
        ]
      };

      service.loadSkillsData().subscribe(data => {
        expect(data).toEqual(mockData);
        expect(service.categories()).toEqual(mockData.categories);
        done();
      });

      const req = httpMock.expectOne('/assets/config/technical-skills.json');
      expect(req.request.method).toBe('GET');
      req.flush(mockData);
    });
  });

  describe('setRating', () => {
    it('should set a rating for a skill', () => {
      service.setRating('react', 3, 'Good knowledge');

      const rating = service.getRating('react');
      expect(rating).toBeDefined();
      expect(rating?.skillId).toBe('react');
      expect(rating?.level).toBe(3);
      expect(rating?.notes).toBe('Good knowledge');
    });

    it('should save ratings to localStorage', () => {
      service.setRating('react', 4);

      expect(localStorage.setItem).toHaveBeenCalled();
      const savedData = JSON.parse(mockLocalStorage['sfia-technical-skills-ratings']);
      expect(savedData.ratings).toHaveLength(1);
      expect(savedData.ratings[0].skillId).toBe('react');
    });
  });

  describe('removeRating', () => {
    it('should remove a rating', () => {
      service.setRating('react', 3);
      service.removeRating('react');

      const rating = service.getRating('react');
      expect(rating).toBeUndefined();
    });
  });

  describe('getStatistics', () => {
    it('should calculate statistics correctly', () => {
      // Load mock data first
      const mockData: TechnicalSkillsData = {
        categories: [
          {
            id: 'frontend',
            name: 'Frontend',
            description: 'Frontend skills',
            skills: [
              { id: 'react', name: 'React', description: 'React library' },
              { id: 'vue', name: 'Vue', description: 'Vue framework' }
            ]
          }
        ],
        proficiencyLevels: []
      };

      service.loadSkillsData().subscribe();
      const req = httpMock.expectOne('/assets/config/technical-skills.json');
      req.flush(mockData);

      service.setRating('react', 4);
      service.setRating('vue', 2);

      const stats = service.getStatistics();
      expect(stats.totalSkills).toBe(2);
      expect(stats.ratedSkills).toBe(2);
      expect(stats.unratedSkills).toBe(0);
      expect(stats.averageLevel).toBe(3);
    });
  });

  describe('clearAllRatings', () => {
    it('should clear all ratings', () => {
      service.setRating('react', 3);
      service.setRating('vue', 4);

      service.clearAllRatings();

      expect(service.getAllRatings()).toHaveLength(0);
      expect(localStorage.removeItem).toHaveBeenCalledWith('sfia-technical-skills-ratings');
    });
  });
});
