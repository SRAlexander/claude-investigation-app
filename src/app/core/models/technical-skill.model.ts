/**
 * Represents a technical skill
 */
export interface TechnicalSkill {
  id: string;
  name: string;
  description: string;
}

/**
 * Represents a category of technical skills
 */
export interface TechnicalSkillCategory {
  id: string;
  name: string;
  description: string;
  skills: TechnicalSkill[];
}

/**
 * Represents the complete technical skills data structure
 */
export interface TechnicalSkillsData {
  categories: TechnicalSkillCategory[];
  proficiencyLevels: ProficiencyLevel[];
}

/**
 * Represents a proficiency level (SFIA-style 1-7)
 */
export interface ProficiencyLevel {
  level: number;
  name: string;
  description: string;
}

/**
 * Represents a user's rating for a specific technical skill
 */
export interface TechnicalSkillRating {
  skillId: string;
  level: number; // 1-7 proficiency level
  lastUpdated: string;
  notes?: string;
}

/**
 * Storage structure for technical skill ratings
 */
export interface TechnicalSkillRatingsData {
  version: string;
  lastUpdated: string;
  ratings: TechnicalSkillRating[];
}
