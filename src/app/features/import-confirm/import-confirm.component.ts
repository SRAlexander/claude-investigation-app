import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ExportImportService, ProgressService, RoleService, FilterService } from '../../core/services';
import { ProgressData } from '../../core/models';

interface ImportStats {
  total: number;
  new: number;
  updated: number;
}

@Component({
  selector: 'app-import-confirm',
  imports: [CommonModule],
  templateUrl: './import-confirm.component.html',
  styleUrl: './import-confirm.component.scss'
})
export class ImportConfirmComponent implements OnInit {
  importData = signal<ProgressData | null>(null);
  stats = signal<ImportStats | null>(null);
  error = signal<string | null>(null);

  constructor(
    private router: Router,
    private exportImportService: ExportImportService,
    private progressService: ProgressService,
    private roleService: RoleService,
    private filterService: FilterService
  ) {
    // Get import data from router state
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state as { importData?: ProgressData };

    if (state?.importData) {
      this.importData.set(state.importData);
    }
  }

  ngOnInit(): void {
    const data = this.importData();

    if (!data) {
      // No import data, redirect back to setup
      this.router.navigate(['/']);
      return;
    }

    // Calculate import statistics
    const existingSkills = this.progressService.getAllProgress();
    const stats = this.exportImportService.getImportStats(existingSkills, data.skills);
    this.stats.set(stats);
  }

  /**
   * Confirm import with merge strategy
   */
  confirmImport(replaceExisting: boolean): void {
    const data = this.importData();
    if (!data) return;

    try {
      this.progressService.importProgress(data.skills, replaceExisting);
      this.restoreSelectedRole(data.selectedRoleId);

      // Navigate to skills page to see imported data
      this.router.navigate(['/skills']);
    } catch (error: any) {
      this.error.set(error.message || 'An error occurred during import.');
    }
  }

  /**
   * Cancel import and go back
   */
  cancel(): void {
    this.router.navigate(['/']);
  }

  private restoreSelectedRole(roleId?: string | null): void {
    if (roleId) {
      const role = this.roleService.getRoleById(roleId);
      this.roleService.setSelectedRole(role || null);

      // Set role filter and level filter to match the role
      if (role) {
        this.filterService.setRoleFilter(role.id);
        this.filterService.setLevelFilters([role.level]);
      }
    }
  }
}
