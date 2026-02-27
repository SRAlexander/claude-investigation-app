import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import {
  TechnicalSkillsData,
  TechnicalSkillCategory,
  TechnicalSkillRating,
  TechnicalSkillRatingsData,
  ProficiencyLevel
} from '../models';

const STORAGE_KEY = 'sfia-technical-skills-ratings';
const STORAGE_VERSION = '1.0';

@Injectable({
  providedIn: 'root'
})
export class TechnicalSkillsService {
  private skillsData = signal<TechnicalSkillsData | null>(null);
  private ratingsMap = signal<Map<string, TechnicalSkillRating>>(new Map());

  // Computed signals
  readonly categories = computed(() => this.skillsData()?.categories || []);
  readonly proficiencyLevels = computed(() => this.skillsData()?.proficiencyLevels || []);
  readonly ratings = computed(() => Array.from(this.ratingsMap().values()));

  constructor(private http: HttpClient) {
    this.loadRatingsFromStorage();
  }

  /**
   * Load technical skills definitions from JSON file
   */
  loadSkillsData(): Observable<TechnicalSkillsData> {
    return this.http.get<TechnicalSkillsData>('/assets/config/technical-skills.json').pipe(
      tap(data => this.skillsData.set(data))
    );
  }

  /**
   * Get rating for a specific skill
   */
  getRating(skillId: string): TechnicalSkillRating | undefined {
    return this.ratingsMap().get(skillId);
  }

  /**
   * Set or update rating for a skill
   */
  setRating(skillId: string, level: number, notes?: string): void {
    const rating: TechnicalSkillRating = {
      skillId,
      level,
      lastUpdated: new Date().toISOString(),
      notes
    };

    const newMap = new Map(this.ratingsMap());
    newMap.set(skillId, rating);
    this.ratingsMap.set(newMap);

    this.saveRatingsToStorage();
  }

  /**
   * Remove rating for a skill
   */
  removeRating(skillId: string): void {
    const newMap = new Map(this.ratingsMap());
    newMap.delete(skillId);
    this.ratingsMap.set(newMap);

    this.saveRatingsToStorage();
  }

  /**
   * Get all ratings
   */
  getAllRatings(): TechnicalSkillRating[] {
    return this.ratings();
  }

  /**
   * Clear all ratings
   */
  clearAllRatings(): void {
    this.ratingsMap.set(new Map());
    localStorage.removeItem(STORAGE_KEY);
  }

  /**
   * Get proficiency level details
   */
  getProficiencyLevel(level: number): ProficiencyLevel | undefined {
    return this.proficiencyLevels().find(pl => pl.level === level);
  }

  /**
   * Get statistics about ratings
   */
  getStatistics() {
    const allRatings = this.ratings();
    const totalSkills = this.categories().reduce((sum, cat) => sum + cat.skills.length, 0);

    return {
      totalSkills,
      ratedSkills: allRatings.length,
      unratedSkills: totalSkills - allRatings.length,
      averageLevel: allRatings.length > 0
        ? allRatings.reduce((sum, r) => sum + r.level, 0) / allRatings.length
        : 0
    };
  }

  /**
   * Get ratings by category
   */
  getRatingsByCategory(categoryId: string): TechnicalSkillRating[] {
    const category = this.categories().find(c => c.id === categoryId);
    if (!category) return [];

    const skillIds = new Set(category.skills.map(s => s.id));
    return this.ratings().filter(r => skillIds.has(r.skillId));
  }

  /**
   * Load ratings from localStorage
   */
  private loadRatingsFromStorage(): void {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return;

      const parsed: TechnicalSkillRatingsData = JSON.parse(data);
      if (parsed.version === STORAGE_VERSION && Array.isArray(parsed.ratings)) {
        const map = new Map<string, TechnicalSkillRating>();
        parsed.ratings.forEach(rating => {
          map.set(rating.skillId, rating);
        });
        this.ratingsMap.set(map);
      }
    } catch (error) {
      console.error('Error loading technical skills ratings from localStorage:', error);
    }
  }

  /**
   * Save ratings to localStorage
   */
  private saveRatingsToStorage(): void {
    try {
      const data: TechnicalSkillRatingsData = {
        version: STORAGE_VERSION,
        lastUpdated: new Date().toISOString(),
        ratings: Array.from(this.ratingsMap().values())
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving technical skills ratings to localStorage:', error);
    }
  }

  /**
   * Export ratings data
   */
  exportRatings(): TechnicalSkillRatingsData {
    return {
      version: STORAGE_VERSION,
      lastUpdated: new Date().toISOString(),
      ratings: this.ratings()
    };
  }

  /**
   * Import ratings data
   */
  importRatings(data: TechnicalSkillRatingsData): void {
    if (data.version === STORAGE_VERSION && Array.isArray(data.ratings)) {
      const map = new Map<string, TechnicalSkillRating>();
      data.ratings.forEach(rating => {
        map.set(rating.skillId, rating);
      });
      this.ratingsMap.set(map);
      this.saveRatingsToStorage();
    }
  }
}
