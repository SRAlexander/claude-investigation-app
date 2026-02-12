import { SkillDefinition } from './skill-definition.model';

/**
 * Represents a SFIA skill category grouping
 */
export interface Category {
  id: string;
  name: string;
  skills: SkillDefinition[];
}
