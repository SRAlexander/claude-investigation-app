import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Category, SkillDefinition } from '../models';

interface SkillDefinitionsConfig {
  version: string;
  categories: Category[];
}

@Injectable({
  providedIn: 'root'
})
export class SkillDefinitionService {
  private definitions = signal<Category[]>([]);
  private loaded = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  /**
   * Load skill definitions from assets/config/skill-definitions.json
   */
  loadDefinitions(): Observable<SkillDefinitionsConfig> {
    return this.http.get<SkillDefinitionsConfig>('/assets/config/skill-definitions.json').pipe(
      tap(config => {
        this.definitions.set(config.categories);
        this.loaded.set(true);
      })
    );
  }

  /**
   * Get all categories with their skills
   */
  getCategories(): Category[] {
    return this.definitions();
  }

  /**
   * Get skills for a specific category
   */
  getSkillsByCategory(categoryId: string): SkillDefinition[] {
    const category = this.definitions().find(cat => cat.id === categoryId);
    return category?.skills || [];
  }

  /**
   * Get a specific skill by code
   */
  getSkillByCode(skillCode: string): SkillDefinition | undefined {
    for (const category of this.definitions()) {
      const skill = category.skills.find(s => s.code === skillCode);
      if (skill) return skill;
    }
    return undefined;
  }

  /**
   * Check if definitions are loaded
   */
  isLoaded(): boolean {
    return this.loaded();
  }

  /**
   * Get all skills flattened (across all categories)
   */
  getAllSkills(): SkillDefinition[] {
    return this.definitions().flatMap(cat => cat.skills);
  }
}
