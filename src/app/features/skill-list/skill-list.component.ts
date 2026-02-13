import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SkillDefinitionService, ProgressService, FilterService, RoleService } from '../../core/services';
import { Category, SkillDefinition, SkillLevel, SkillProgress, StatusFilter } from '../../core/models';

interface EditingState {
  skillCode: string;
  level: number;
  dateAcquired: string;
  evidence: string[]; // Array of evidence items
  newEvidenceItem: string; // Temporary field for adding new evidence
  isNew: boolean;
}

@Component({
  selector: 'app-skill-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './skill-list.component.html',
  styleUrl: './skill-list.component.scss'
})
export class SkillListComponent implements OnInit {
  categories = signal<Category[]>([]);
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);
  editingSkill = signal<EditingState | null>(null);

  // Computed signal for whether any skills are acquired
  hasAcquiredSkills = computed(() => this.progressService.acquiredCount() > 0);

  // Computed signal for filtered categories
  filteredCategories = computed(() => {
    const allCategories = this.categories();
    const filters = this.filterService.currentFilters();

    // Filter by category
    let filtered = filters.categories.length > 0
      ? allCategories.filter(cat => filters.categories.includes(cat.id))
      : allCategories;

    // Filter skills within categories
    filtered = filtered.map(category => ({
      ...category,
      skills: category.skills.map(skill => ({
        ...skill,
        levels: skill.levels.filter(level => this.shouldShowSkillLevel(skill.code, level.level))
      })).filter(skill => skill.levels.length > 0)
    })).filter(category => category.skills.length > 0);

    return filtered;
  });

  // Computed signal for total visible skills count
  visibleSkillsCount = computed(() => {
    return this.filteredCategories().reduce((total, category) => {
      return total + category.skills.reduce((skillTotal, skill) => {
        return skillTotal + skill.levels.length;
      }, 0);
    }, 0);
  });

  constructor(
    private skillDefinitionService: SkillDefinitionService,
    public progressService: ProgressService,
    public filterService: FilterService,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.loadSkills();
  }

  private loadSkills(): void {
    this.skillDefinitionService.loadDefinitions().subscribe({
      next: () => {
        this.categories.set(this.skillDefinitionService.getCategories());
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading skill definitions:', err);
        this.error.set('Failed to load skill definitions. Please refresh the page.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Handle checkbox change - start editing or unmark
   */
  onCheckboxChange(event: Event, skillCode: string, level: number): void {
    const checkbox = event.target as HTMLInputElement;
    const wasChecked = this.isSkillAcquired(skillCode, level);

    if (checkbox.checked && !wasChecked) {
      // Newly checked - start editing mode with defaults
      const today = new Date().toISOString().split('T')[0];
      this.editingSkill.set({
        skillCode,
        level,
        dateAcquired: today,
        evidence: [],
        newEvidenceItem: '',
        isNew: true
      });
      // Don't toggle yet - wait for save
      checkbox.checked = false;
    } else if (!checkbox.checked && wasChecked) {
      // Unchecking - remove the skill
      this.progressService.unmarkSkill(skillCode, level);
      this.editingSkill.set(null);
    }
  }

  /**
   * Start editing an existing acquired skill
   */
  startEditing(skillCode: string, level: number): void {
    const progress = this.progressService.getProgress(skillCode, level);
    if (progress) {
      this.editingSkill.set({
        skillCode,
        level,
        dateAcquired: progress.dateAcquired || new Date().toISOString().split('T')[0],
        evidence: [...progress.evidence], // Create a copy of the array
        newEvidenceItem: '',
        isNew: false
      });
    }
  }

  /**
   * Save the edited/new skill
   */
  saveSkill(): void {
    const editing = this.editingSkill();
    if (!editing) return;

    this.progressService.markAsAcquired(
      editing.skillCode,
      editing.level,
      editing.dateAcquired,
      editing.evidence
    );

    this.editingSkill.set(null);
  }

  /**
   * Cancel editing
   */
  cancelEditing(): void {
    this.editingSkill.set(null);
  }

  /**
   * Check if currently editing this skill
   */
  isEditing(skillCode: string, level: number): boolean {
    const editing = this.editingSkill();
    return editing !== null && editing.skillCode === skillCode && editing.level === level;
  }

  /**
   * Check if a skill level is acquired
   */
  isSkillAcquired(skillCode: string, level: number): boolean {
    return this.progressService.isAcquired(skillCode, level);
  }

  /**
   * Get progress for a skill
   */
  getProgress(skillCode: string, level: number): SkillProgress | undefined {
    return this.progressService.getProgress(skillCode, level);
  }

  /**
   * Get checkbox ID for a skill level
   */
  getCheckboxId(skillCode: string, level: number): string {
    return `skill-${skillCode}-${level}`;
  }

  /**
   * Format date for display
   */
  formatDate(dateString: string | null | undefined): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /**
   * Get skill type (core or specialism) for the selected role
   */
  getSkillType(skillCode: string): 'core' | 'specialism' | null {
    const role = this.roleService.getSelectedRole();
    if (!role) return null;

    if (role.coreSkills.includes(skillCode)) {
      return 'core';
    } else if (role.specialismSkills.includes(skillCode)) {
      return 'specialism';
    }
    return null;
  }

  /**
   * Determine if a skill level should be shown based on filters
   */
  private shouldShowSkillLevel(skillCode: string, level: number): boolean {
    const filters = this.filterService.currentFilters();
    const isAcquired = this.progressService.isAcquired(skillCode, level);

    // Apply role filter - check if skill is in selected role's allSkills AND matches role level
    if (filters.roleId) {
      const selectedRole = this.roleService.getSelectedRole();
      if (selectedRole) {
        // Check if skill is in the role's skill list
        if (!selectedRole.allSkills.includes(skillCode)) {
          return false;
        }
        // Check if the skill level matches the role's level
        if (level !== selectedRole.level) {
          return false;
        }
      }
    }

    // Apply level filter
    if (filters.levels.length > 0 && !filters.levels.includes(level)) {
      return false;
    }

    // Apply status filter
    if (filters.status === StatusFilter.Acquired && !isAcquired) {
      return false;
    }
    if (filters.status === StatusFilter.Missing && isAcquired) {
      return false;
    }

    return true;
  }

  /**
   * Add a new evidence item to the editing state
   */
  addEvidenceItem(): void {
    const editing = this.editingSkill();
    if (!editing || !editing.newEvidenceItem.trim()) return;

    const updated = {
      ...editing,
      evidence: [...editing.evidence, editing.newEvidenceItem.trim()],
      newEvidenceItem: ''
    };
    this.editingSkill.set(updated);
  }

  /**
   * Remove an evidence item from the editing state
   */
  removeEvidenceItem(index: number): void {
    const editing = this.editingSkill();
    if (!editing) return;

    const updated = {
      ...editing,
      evidence: editing.evidence.filter((_, i) => i !== index)
    };
    this.editingSkill.set(updated);
  }

  /**
   * Track by function for evidence items
   */
  trackByIndex(index: number): number {
    return index;
  }

  /**
   * Track by function for categories
   */
  trackByCategory(index: number, category: Category): string {
    return category.id;
  }

  /**
   * Track by function for skills
   */
  trackBySkill(index: number, skill: SkillDefinition): string {
    return skill.code;
  }

  /**
   * Track by function for skill levels
   */
  trackByLevel(index: number, level: SkillLevel): number {
    return level.level;
  }
}
