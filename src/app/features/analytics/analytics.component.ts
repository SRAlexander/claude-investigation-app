import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RoleService, SkillDefinitionService, ProgressService, FilterService } from '../../core/services';

interface SkillAnalytics {
  code: string;
  name: string;
  level: number;
  acquired: boolean;
  dateAcquired?: string;
  category: string;
  skillType?: 'core' | 'specialism' | null;
}

@Component({
  selector: 'app-analytics',
  imports: [CommonModule],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.scss'
})
export class AnalyticsComponent implements OnInit {
  selectedRole = computed(() => this.roleService.getSelectedRole());
  skillAnalytics = signal<SkillAnalytics[]>([]);

  // Summary stats
  totalSkills = computed(() => this.skillAnalytics().length);
  acquiredSkills = computed(() => this.skillAnalytics().filter(s => s.acquired).length);
  progressPercentage = computed(() => {
    const total = this.totalSkills();
    if (total === 0) return 0;
    return Math.round((this.acquiredSkills() / total) * 100);
  });

  constructor(
    private roleService: RoleService,
    private skillDefinitionService: SkillDefinitionService,
    private progressService: ProgressService,
    private filterService: FilterService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const role = this.selectedRole();

    if (role) {
      // Role selected - show skills for that role
      this.loadAnalytics(role.allSkills, role.level);
    } else {
      // No role selected - show all skills based on filters
      this.loadAllSkillsAnalytics();
    }
  }

  /**
   * Load analytics for all skills based on current filters
   */
  private loadAllSkillsAnalytics(): void {
    const analytics: SkillAnalytics[] = [];
    const categories = this.skillDefinitionService.getCategories();
    const filters = this.filterService.currentFilters();

    categories.forEach(category => {
      // Apply category filter
      if (filters.categories.length > 0 && !filters.categories.includes(category.id)) {
        return;
      }

      category.skills.forEach(skill => {
        skill.levels.forEach(skillLevel => {
          // Apply level filter
          if (filters.levels.length > 0 && !filters.levels.includes(skillLevel.level)) {
            return;
          }

          const progress = this.progressService.getProgress(skill.code, skillLevel.level);

          // Apply status filter
          const isAcquired = progress?.acquired || false;
          if (filters.status === 'acquired' && !isAcquired) {
            return;
          }
          if (filters.status === 'missing' && isAcquired) {
            return;
          }

          analytics.push({
            code: skill.code,
            name: skill.name,
            level: skillLevel.level,
            acquired: isAcquired,
            dateAcquired: progress?.dateAcquired || undefined,
            category: category.name,
            skillType: null // No role context when showing all skills
          });
        });
      });
    });

    // Sort by category, then by name, then by level
    analytics.sort((a, b) => {
      if (a.category !== b.category) {
        return a.category.localeCompare(b.category);
      }
      if (a.name !== b.name) {
        return a.name.localeCompare(b.name);
      }
      return a.level - b.level;
    });

    this.skillAnalytics.set(analytics);
  }

  /**
   * Load analytics data for the role's skills
   */
  private loadAnalytics(skillCodes: string[], roleLevel: number): void {
    const analytics: SkillAnalytics[] = [];
    const role = this.selectedRole();

    skillCodes.forEach(code => {
      const skillDef = this.skillDefinitionService.getSkillByCode(code);
      if (!skillDef) return;

      // Find the category for this skill
      const categories = this.skillDefinitionService.getCategories();
      const category = categories.find(cat =>
        cat.skills.some(s => s.code === code)
      );

      // Check if skill at role level is acquired
      const progress = this.progressService.getProgress(code, roleLevel);

      // Determine if skill is core or specialism
      let skillType: 'core' | 'specialism' | null = null;
      if (role) {
        if (role.coreSkills.includes(code)) {
          skillType = 'core';
        } else if (role.specialismSkills.includes(code)) {
          skillType = 'specialism';
        }
      }

      analytics.push({
        code,
        name: skillDef.name,
        level: roleLevel,
        acquired: progress?.acquired || false,
        dateAcquired: progress?.dateAcquired || undefined,
        category: category?.name || 'Unknown',
        skillType
      });
    });

    // Sort by category, then by name
    analytics.sort((a, b) => {
      if (a.category !== b.category) {
        return a.category.localeCompare(b.category);
      }
      return a.name.localeCompare(b.name);
    });

    this.skillAnalytics.set(analytics);
  }

  /**
   * Navigate back to skills page
   */
  goToSkills(): void {
    this.router.navigate(['/skills']);
  }

  /**
   * Navigate to setup to change role
   */
  changeRole(): void {
    this.router.navigate(['/']);
  }

  /**
   * Get skills grouped by category
   */
  getSkillsByCategory(): Map<string, SkillAnalytics[]> {
    const grouped = new Map<string, SkillAnalytics[]>();

    this.skillAnalytics().forEach(skill => {
      if (!grouped.has(skill.category)) {
        grouped.set(skill.category, []);
      }
      grouped.get(skill.category)!.push(skill);
    });

    return grouped;
  }

  /**
   * Get percentage for a specific skill (0 or 100)
   */
  getSkillPercentage(skill: SkillAnalytics): number {
    return skill.acquired ? 100 : 0;
  }

  /**
   * Format date for display
   */
  formatDate(dateString: string | undefined): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
