/**
 * Represents user progress for a specific skill at a specific level
 */
export interface SkillProgress {
  skillCode: string;
  level: number;
  acquired: boolean;
  dateAcquired: string | null;
  evidence: string[]; // Array of evidence items to support multiple entries
}

/**
 * Progress data structure for export/import
 */
export interface ProgressData {
  version: string;
  lastUpdated: string;
  skills: SkillProgress[];
  selectedRoleId?: string | null;
}
