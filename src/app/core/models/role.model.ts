/**
 * Represents a job role with required skills
 */
export interface Role {
  id: string;
  title: string;
  level: number;
  coreSkills: string[];
  specialismSkills: string[];
  allSkills: string[];
}

/**
 * Role definitions data structure
 */
export interface RolesData {
  version: string;
  roles: Role[];
}
