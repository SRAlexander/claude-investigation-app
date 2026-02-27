import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TechnicalSkillsService } from '../../core/services';
import {
  TechnicalSkillCategory,
  TechnicalSkill,
  ProficiencyLevel
} from '../../core/models';

@Component({
  selector: 'app-technical-skills',
  imports: [CommonModule, FormsModule],
  templateUrl: './technical-skills.component.html',
  styleUrl: './technical-skills.component.scss',
  standalone: true
})
export class TechnicalSkillsComponent implements OnInit {
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);
  selectedCategory = signal<string | null>(null);
  expandedSkills = signal<Set<string>>(new Set());

  // Computed signals from service
  categories = computed(() => this.technicalSkillsService.categories());
  proficiencyLevels = computed(() => this.technicalSkillsService.proficiencyLevels());
  statistics = computed(() => this.technicalSkillsService.getStatistics());

  constructor(
    private technicalSkillsService: TechnicalSkillsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadSkills();
  }

  private loadSkills(): void {
    this.technicalSkillsService.loadSkillsData().subscribe({
      next: () => {
        this.isLoading.set(false);
        // Select first category by default
        const cats = this.categories();
        if (cats.length > 0) {
          this.selectedCategory.set(cats[0].id);
        }
      },
      error: (err) => {
        console.error('Error loading technical skills:', err);
        this.error.set('Failed to load technical skills. Please refresh the page.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Select a category to view
   */
  selectCategory(categoryId: string): void {
    this.selectedCategory.set(categoryId);
  }

  /**
   * Get the currently selected category
   */
  getCurrentCategory(): TechnicalSkillCategory | null {
    const categoryId = this.selectedCategory();
    if (!categoryId) return null;
    return this.categories().find(c => c.id === categoryId) || null;
  }

  /**
   * Toggle skill details expansion
   */
  toggleSkill(skillId: string): void {
    const expanded = new Set(this.expandedSkills());
    if (expanded.has(skillId)) {
      expanded.delete(skillId);
    } else {
      expanded.add(skillId);
    }
    this.expandedSkills.set(expanded);
  }

  /**
   * Check if a skill is expanded
   */
  isSkillExpanded(skillId: string): boolean {
    return this.expandedSkills().has(skillId);
  }

  /**
   * Get rating for a skill
   */
  getSkillRating(skillId: string): number {
    return this.technicalSkillsService.getRating(skillId)?.level || 0;
  }

  /**
   * Get notes for a skill
   */
  getSkillNotes(skillId: string): string {
    return this.technicalSkillsService.getRating(skillId)?.notes || '';
  }

  /**
   * Set rating for a skill
   */
  setRating(skillId: string, level: number): void {
    const currentNotes = this.getSkillNotes(skillId);
    this.technicalSkillsService.setRating(skillId, level, currentNotes);
  }

  /**
   * Update notes for a skill
   */
  updateNotes(skillId: string, notes: string): void {
    const currentLevel = this.getSkillRating(skillId);
    if (currentLevel > 0) {
      this.technicalSkillsService.setRating(skillId, currentLevel, notes);
    }
  }

  /**
   * Clear rating for a skill
   */
  clearRating(skillId: string): void {
    this.technicalSkillsService.removeRating(skillId);
  }

  /**
   * Get proficiency level description
   */
  getProficiencyDescription(level: number): string {
    const profLevel = this.proficiencyLevels().find(pl => pl.level === level);
    return profLevel ? `${profLevel.name}: ${profLevel.description}` : '';
  }

  /**
   * Get CSS class for rating level
   */
  getRatingClass(level: number): string {
    if (level === 0) return '';
    if (level <= 2) return 'rating-novice';
    if (level <= 4) return 'rating-intermediate';
    if (level <= 6) return 'rating-advanced';
    return 'rating-expert';
  }

  /**
   * Navigate back to start page
   */
  goBack(): void {
    this.router.navigate(['/']);
  }

  /**
   * Track by function for categories
   */
  trackByCategory(index: number, category: TechnicalSkillCategory): string {
    return category.id;
  }

  /**
   * Track by function for skills
   */
  trackBySkill(index: number, skill: TechnicalSkill): string {
    return skill.id;
  }

  /**
   * Track by function for proficiency levels
   */
  trackByLevel(index: number, level: ProficiencyLevel): number {
    return level.level;
  }
}
