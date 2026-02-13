import { Injectable } from '@angular/core';
import { ProgressData, SkillProgress } from '../models';

export interface ImportResult {
  success: boolean;
  error?: string;
  skillCount?: number;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ExportImportService {

  /**
   * Export progress data as JSON file download
   */
  exportToFile(progressData: ProgressData): void {
    try {
      // Create JSON string with pretty formatting
      const jsonString = JSON.stringify(progressData, null, 2);

      // Create blob from JSON string
      const blob = new Blob([jsonString], { type: 'application/json' });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Generate filename with current date
      const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      link.download = `sfia-progress-${date}.json`;

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting data:', error);
      throw new Error('Failed to export data. Please try again.');
    }
  }

  /**
   * Parse and validate imported JSON file
   */
  async parseImportFile(file: File): Promise<ProgressData> {
    try {
      // Read file as text
      const text = await file.text();

      // Parse JSON
      const data = JSON.parse(text);

      // Validate structure
      const validation = this.validateProgressData(data);
      if (!validation.valid) {
        throw new Error(validation.error || 'Invalid data structure');
      }

      return data as ProgressData;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error('Invalid JSON file. Please check the file format.');
      }
      throw error;
    }
  }

  /**
   * Validate progress data structure
   */
  validateProgressData(data: any): ValidationResult {
    // Check if data is an object
    if (!data || typeof data !== 'object') {
      return { valid: false, error: 'Data must be an object' };
    }

    // Check required fields
    if (!data.version || typeof data.version !== 'string') {
      return { valid: false, error: 'Missing or invalid version field' };
    }

    if (!data.lastUpdated || typeof data.lastUpdated !== 'string') {
      return { valid: false, error: 'Missing or invalid lastUpdated field' };
    }

    if (!Array.isArray(data.skills)) {
      return { valid: false, error: 'Skills must be an array' };
    }

    // Validate each skill entry
    for (let i = 0; i < data.skills.length; i++) {
      const skill = data.skills[i];
      const validation = this.validateSkillProgress(skill, i);
      if (!validation.valid) {
        return validation;
      }
    }

    return { valid: true };
  }

  /**
   * Validate individual skill progress entry
   */
  private validateSkillProgress(skill: any, index: number): ValidationResult {
    if (!skill || typeof skill !== 'object') {
      return { valid: false, error: `Skill at index ${index} is not an object` };
    }

    if (!skill.skillCode || typeof skill.skillCode !== 'string') {
      return { valid: false, error: `Skill at index ${index} has missing or invalid skillCode` };
    }

    if (typeof skill.level !== 'number' || skill.level < 1 || skill.level > 7) {
      return { valid: false, error: `Skill at index ${index} has invalid level (must be 1-7)` };
    }

    if (typeof skill.acquired !== 'boolean') {
      return { valid: false, error: `Skill at index ${index} has invalid acquired field (must be boolean)` };
    }

    if (skill.dateAcquired !== null && typeof skill.dateAcquired !== 'string') {
      return { valid: false, error: `Skill at index ${index} has invalid dateAcquired field` };
    }

    // Evidence can be either string (old format) or array (new format)
    if (typeof skill.evidence === 'string') {
      // Migration: Convert old string format to array
      skill.evidence = skill.evidence ? [skill.evidence] : [];
    } else if (!Array.isArray(skill.evidence)) {
      return { valid: false, error: `Skill at index ${index} has invalid evidence field (must be array or string)` };
    } else {
      // Validate that all items in array are strings
      for (let j = 0; j < skill.evidence.length; j++) {
        if (typeof skill.evidence[j] !== 'string') {
          return { valid: false, error: `Skill at index ${index} has non-string evidence item at index ${j}` };
        }
      }
    }

    return { valid: true };
  }

  /**
   * Merge imported skills with existing skills
   */
  mergeSkills(existingSkills: SkillProgress[], importedSkills: SkillProgress[]): SkillProgress[] {
    const merged = new Map<string, SkillProgress>();

    // Add existing skills
    existingSkills.forEach(skill => {
      const key = `${skill.skillCode}-${skill.level}`;
      merged.set(key, skill);
    });

    // Add/update with imported skills
    importedSkills.forEach(skill => {
      const key = `${skill.skillCode}-${skill.level}`;
      // Imported skills override existing ones
      merged.set(key, skill);
    });

    return Array.from(merged.values());
  }

  /**
   * Get import statistics
   */
  getImportStats(existingSkills: SkillProgress[], importedSkills: SkillProgress[]): {
    total: number;
    new: number;
    updated: number;
  } {
    const existingKeys = new Set(
      existingSkills.map(s => `${s.skillCode}-${s.level}`)
    );

    let newCount = 0;
    let updatedCount = 0;

    importedSkills.forEach(skill => {
      const key = `${skill.skillCode}-${skill.level}`;
      if (existingKeys.has(key)) {
        updatedCount++;
      } else {
        newCount++;
      }
    });

    return {
      total: importedSkills.length,
      new: newCount,
      updated: updatedCount
    };
  }

  /**
   * Check version compatibility
   */
  isVersionCompatible(dataVersion: string): boolean {
    // For now, we only support version 1.0
    // In future, this can be expanded to handle migrations
    return dataVersion === '1.0';
  }
}
