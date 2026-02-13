import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FilterService, SkillDefinitionService } from '../../core/services';
import { StatusFilter } from '../../core/models';

@Component({
  selector: 'app-filters',
  imports: [CommonModule, FormsModule],
  templateUrl: './filters.component.html',
  styleUrl: './filters.component.scss'
})
export class FiltersComponent implements OnInit {
  readonly levels = [1, 2, 3, 4, 5, 6, 7];
  isExpanded = signal<boolean>(true); // Filter panel expansion
  isLevelFilterExpanded = signal<boolean>(false); // Level filter collapsed by default

  // Filter model for template binding
  selectedStatus: StatusFilter = StatusFilter.All;

  // Expose enum to template
  readonly StatusFilter = StatusFilter;

  constructor(
    public filterService: FilterService
  ) {}

  ngOnInit(): void {
    this.initializeFilters();
  }

  private initializeFilters(): void {
    this.selectedStatus = this.filterService.getStatusFilter();

    // Expand level filter if levels are selected
    if (this.filterService.getLevelFilters().length > 0) {
      this.isLevelFilterExpanded.set(true);
    }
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

  /**
   * Toggle level filter visibility
   */
  toggleLevelFilter(): void {
    this.isLevelFilterExpanded.update(value => !value);
  }
}
