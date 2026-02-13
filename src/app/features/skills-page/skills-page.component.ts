import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SkillListComponent } from '../skill-list/skill-list.component';
import { FiltersComponent } from '../filters/filters.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { RoleService, ProgressService, ExportImportService } from '../../core/services';
import { ProgressData } from '../../core/models';

@Component({
  selector: 'app-skills-page',
  imports: [CommonModule, SkillListComponent, FiltersComponent, FooterComponent],
  templateUrl: './skills-page.component.html',
  styleUrl: './skills-page.component.scss',
  standalone: true
})
export class SkillsPageComponent {
  constructor(
    public roleService: RoleService,
    private router: Router,
    private progressService: ProgressService,
    private exportImportService: ExportImportService
  ) {}

  /**
   * Navigate back to setup page
   */
  changeRole(): void {
    this.router.navigate(['/']);
  }

  /**
   * Navigate to analytics page
   */
  viewAnalytics(): void {
    this.router.navigate(['/analytics']);
  }

  /**
   * Export progress data as JSON file
   */
  exportProgress(): void {
    const selectedRole = this.roleService.getSelectedRole();
    const progressData: ProgressData = {
      version: '1.0',
      lastUpdated: new Date().toISOString(),
      skills: this.progressService.getAllProgress(),
      selectedRoleId: selectedRole?.id || null
    };

    this.exportImportService.exportToFile(progressData);
  }
}
