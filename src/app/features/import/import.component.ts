import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ExportImportService, ProgressService, RoleService, FilterService } from '../../core/services';

interface NotificationMessage {
  type: 'success' | 'error';
  title: string;
  message: string;
}

@Component({
  selector: 'app-import',
  imports: [CommonModule],
  templateUrl: './import.component.html',
  styleUrl: './import.component.scss',
  standalone: true
})
export class ImportComponent {
  notification = signal<NotificationMessage | null>(null);

  constructor(
    private router: Router,
    private exportImportService: ExportImportService,
    private progressService: ProgressService,
    private roleService: RoleService,
    private filterService: FilterService
  ) {}

  back(): void {
    this.router.navigate(['/']);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    input.value = '';
    this.importFile(file);
  }

  private async importFile(file: File): Promise<void> {
    try {
      const data = await this.exportImportService.parseImportFile(file);

      if (!this.exportImportService.isVersionCompatible(data.version)) {
        this.showNotification('error', 'Incompatible version',
          `This file uses version ${data.version}, but only version 1.0 is supported.`);
        return;
      }

      const existingSkills = this.progressService.getAllProgress();

      if (existingSkills.length === 0) {
        this.progressService.importProgress(data.skills, false);
        this.restoreSelectedRole(data.selectedRoleId);
        this.router.navigate(['/skills']);
      } else {
        this.router.navigate(['/import-confirm'], {
          state: { importData: data }
        });
      }
    } catch (error: any) {
      this.showNotification('error', 'Import failed', error.message || 'Failed to read the import file.');
    }
  }

  private showNotification(type: 'success' | 'error', title: string, message: string): void {
    this.notification.set({ type, title, message });
  }

  dismissNotification(): void {
    this.notification.set(null);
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
