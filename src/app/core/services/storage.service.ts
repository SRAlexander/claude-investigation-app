import { Injectable } from '@angular/core';
import { ProgressData, SkillProgress } from '../models';

const STORAGE_KEY = 'sfia-skill-tracker-progress';
const STORAGE_VERSION = '1.0';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  /**
   * Save progress data to localStorage
   */
  saveProgress(skills: SkillProgress[]): boolean {
    try {
      const data: ProgressData = {
        version: STORAGE_VERSION,
        lastUpdated: new Date().toISOString(),
        skills
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      if (this.isQuotaExceeded(error)) {
        console.error('localStorage quota exceeded. Please export and clear old data.');
      } else {
        console.error('Error saving to localStorage:', error);
      }
      return false;
    }
  }

  /**
   * Load progress data from localStorage
   */
  loadProgress(): ProgressData | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return null;

      const parsed = JSON.parse(data) as ProgressData;

      // Validate data structure
      if (!this.isValidProgressData(parsed)) {
        console.warn('Invalid progress data structure in localStorage');
        return null;
      }

      return parsed;
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return null;
    }
  }

  /**
   * Clear all progress data from localStorage
   */
  clearProgress(): boolean {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }

  /**
   * Check if localStorage is available
   */
  isAvailable(): boolean {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get storage usage information
   */
  getStorageInfo(): { used: number; available: boolean } {
    const available = this.isAvailable();
    let used = 0;

    if (available) {
      const data = localStorage.getItem(STORAGE_KEY);
      used = data ? new Blob([data]).size : 0;
    }

    return { used, available };
  }

  /**
   * Validate progress data structure
   */
  private isValidProgressData(data: any): data is ProgressData {
    return (
      data &&
      typeof data === 'object' &&
      typeof data.version === 'string' &&
      typeof data.lastUpdated === 'string' &&
      Array.isArray(data.skills) &&
      data.skills.every((skill: any) =>
        typeof skill.skillCode === 'string' &&
        typeof skill.level === 'number' &&
        typeof skill.acquired === 'boolean' &&
        (skill.dateAcquired === null || typeof skill.dateAcquired === 'string') &&
        // Support both old format (string) and new format (array) for migration
        (typeof skill.evidence === 'string' || Array.isArray(skill.evidence))
      )
    );
  }

  /**
   * Check if error is quota exceeded error
   */
  private isQuotaExceeded(error: any): boolean {
    return (
      error instanceof DOMException &&
      (error.code === 22 ||
        error.code === 1014 ||
        error.name === 'QuotaExceededError' ||
        error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
    );
  }
}
