import { Injectable, signal, computed, effect } from '@angular/core';
import { SkillProgress } from '../models';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private progressMap = signal<Map<string, SkillProgress>>(new Map());
  private saveTimeout: any = null;
  private readonly DEBOUNCE_TIME = 500; // 500ms debounce for auto-save

  // Computed signal for progress array
  readonly progress = computed(() => Array.from(this.progressMap().values()));

  // Computed signal for acquired skills count
  readonly acquiredCount = computed(() =>
    this.progress().filter(p => p.acquired).length
  );

  constructor(private storageService: StorageService) {
    // Load progress from localStorage on initialization
    this.loadFromStorage();

    // Auto-save effect - saves to localStorage when progress changes
    effect(() => {
      // Access the signal to trigger effect
      this.progressMap();

      // Debounce the save operation
      this.debouncedSave();
    });
  }

  /**
   * Load progress from localStorage
   */
  private loadFromStorage(): void {
    const data = this.storageService.loadProgress();
    if (data?.skills) {
      const map = new Map<string, SkillProgress>();
      data.skills.forEach(skill => {
        const key = this.getProgressKey(skill.skillCode, skill.level);
        // Migration: Convert old string evidence to array format
        const migratedSkill: SkillProgress = {
          ...skill,
          evidence: Array.isArray(skill.evidence) ? skill.evidence :
                   (skill.evidence ? [skill.evidence] : [])
        };
        map.set(key, migratedSkill);
      });
      this.progressMap.set(map);
    }
  }

  /**
   * Debounced save to localStorage
   */
  private debouncedSave(): void {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }

    this.saveTimeout = setTimeout(() => {
      this.saveToStorage();
    }, this.DEBOUNCE_TIME);
  }

  /**
   * Save current progress to localStorage
   */
  private saveToStorage(): void {
    const skills = Array.from(this.progressMap().values());
    this.storageService.saveProgress(skills);
  }

  /**
   * Generate key for progress map
   */
  private getProgressKey(skillCode: string, level: number): string {
    return `${skillCode}-${level}`;
  }

  /**
   * Get progress for a specific skill and level
   */
  getProgress(skillCode: string, level: number): SkillProgress | undefined {
    const key = this.getProgressKey(skillCode, level);
    return this.progressMap().get(key);
  }

  /**
   * Check if a skill at a specific level is acquired
   */
  isAcquired(skillCode: string, level: number): boolean {
    return this.getProgress(skillCode, level)?.acquired || false;
  }

  /**
   * Mark a skill as acquired
   */
  markAsAcquired(skillCode: string, level: number, dateAcquired?: string, evidence?: string[]): void {
    const key = this.getProgressKey(skillCode, level);
    const progress: SkillProgress = {
      skillCode,
      level,
      acquired: true,
      dateAcquired: dateAcquired || new Date().toISOString().split('T')[0],
      evidence: evidence || []
    };

    const newMap = new Map(this.progressMap());
    newMap.set(key, progress);
    this.progressMap.set(newMap);
  }

  /**
   * Unmark a skill (mark as not acquired)
   */
  unmarkSkill(skillCode: string, level: number): void {
    const key = this.getProgressKey(skillCode, level);
    const newMap = new Map(this.progressMap());
    newMap.delete(key);
    this.progressMap.set(newMap);
  }

  /**
   * Update progress entry
   */
  updateProgress(skillCode: string, level: number, updates: Partial<SkillProgress>): void {
    const key = this.getProgressKey(skillCode, level);
    const current = this.progressMap().get(key);

    if (current) {
      const updated = { ...current, ...updates };
      const newMap = new Map(this.progressMap());
      newMap.set(key, updated);
      this.progressMap.set(newMap);
    }
  }

  /**
   * Toggle acquisition status
   */
  toggleAcquired(skillCode: string, level: number): void {
    const isCurrentlyAcquired = this.isAcquired(skillCode, level);

    if (isCurrentlyAcquired) {
      this.unmarkSkill(skillCode, level);
    } else {
      this.markAsAcquired(skillCode, level);
    }
  }

  /**
   * Get all progress entries
   */
  getAllProgress(): SkillProgress[] {
    return this.progress();
  }

  /**
   * Clear all progress
   */
  clearAll(): void {
    this.progressMap.set(new Map());
    this.storageService.clearProgress();
  }

  /**
   * Import progress data (merge strategy)
   */
  importProgress(skills: SkillProgress[], replaceExisting: boolean = false): void {
    const newMap = replaceExisting ? new Map<string, SkillProgress>() : new Map(this.progressMap());

    skills.forEach(skill => {
      const key = this.getProgressKey(skill.skillCode, skill.level);
      newMap.set(key, skill);
    });

    this.progressMap.set(newMap);
  }

  /**
   * Get progress statistics
   */
  getStatistics() {
    const all = this.progress();
    return {
      total: all.length,
      acquired: all.filter(p => p.acquired).length,
      pending: all.filter(p => !p.acquired).length
    };
  }
}
