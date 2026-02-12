/**
 * Represents a SFIA skill level with its description
 */
export interface SkillLevel {
  level: number;
  description: string;
}

/**
 * Represents a SFIA skill definition
 */
export interface SkillDefinition {
  code: string;
  name: string;
  levels: SkillLevel[];
}
