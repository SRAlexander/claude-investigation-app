import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FilterService, SkillDefinitionService } from '../../core/services';
import { Category, StatusFilter } from '../../core/models';

@Component({
  selector: 'app-filters',
  imports: [CommonModule, FormsModule],
  templateUrl: './filters.component.html',
  styleUrl: './filters.component.scss'
})
export class FiltersComponent implements OnInit {
  categories = signal<Category[]>([]);
  readonly levels = [1, 2, 3, 4, 5, 6, 7];
  isExpanded = signal<boolean>(true); // Collapsed by default on mobile

  // Filter model for template binding
  selectedCategory: string = '';
  selectedStatus: StatusFilter = StatusFilter.All;

  // Expose enum to template
  readonly StatusFilter = StatusFilter;

  constructor(
    public filterService: FilterService,
    private skillDefinitionService: SkillDefinitionService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.initializeFilters();
  }

  private loadCategories(): void {
    // Skill definitions should already be loaded by SkillListComponent
    this.categories.set(this.skillDefinitionService.getCategories());
  }

  private initializeFilters(): void {
    const categoryFilter = this.filterService.getCategoryFilter();
    this.selectedCategory = categoryFilter || '';
    this.selectedStatus = this.filterService.getStatusFilter();
  }

  /**
   * Handle category filter change
   */
  onCategoryChange(): void {
    const categoryId = this.selectedCategory === '' ? null : this.selectedCategory;
    this.filterService.setCategoryFilter(categoryId);
  }

  /**
   * Handle level checkbox toggle
   */
  onLevelToggle(level: number): void {
    this.filterService.toggleLevel(level);
  }

  /**
   * Handle status filter change
   */
  onStatusChange(): void {
    this.filterService.setStatusFilter(this.selectedStatus);
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.filterService.clearFilters();
    this.selectedCategory = '';
    this.selectedStatus = StatusFilter.All;
  }

  /**
   * Check if a level is selected
   */
  isLevelSelected(level: number): boolean {
    return this.filterService.isLevelSelected(level);
  }

  /**
   * Get selected level count
   */
  getSelectedLevelCount(): number {
    return this.filterService.getLevelFilters().length;
  }

  /**
   * Toggle filter expansion (for mobile)
   */
  toggleExpanded(): void {
    this.isExpanded.update(value => !value);
  }
}
