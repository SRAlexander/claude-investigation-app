import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgressService, ExportImportService } from '../../../core/services';
import { ProgressData } from '../../../core/models';

interface NotificationMessage {
  type: 'success' | 'error';
  title: string;
  message: string;
}

@Component({
  selector: 'app-footer',
  imports: [CommonModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  notification = signal<NotificationMessage | null>(null);
  showImportDialog = signal<boolean>(false);
  importedData = signal<ProgressData | null>(null);
  importStats = signal<{ total: number; new: number; updated: number } | null>(null);

  constructor(
    private progressService: ProgressService,
    private exportImportService: ExportImportService
  ) {}

  /**
   * Handle export button click
   */
  onExport(): void {
    try {
      const skills = this.progressService.getAllProgress();

      if (skills.length === 0) {
        this.showNotification('error', 'No data to export', 'You have no acquired skills to export.');
        return;
      }

      const progressData: ProgressData = {
        version: '1.0',
        lastUpdated: new Date().toISOString(),
        skills
      };

      this.exportImportService.exportToFile(progressData);
      this.showNotification('success', 'Export successful', `Exported ${skills.length} skill${skills.length === 1 ? '' : 's'}.`);
    } catch (error: any) {
      this.showNotification('error', 'Export failed', error.message || 'An error occurred during export.');
    }
  }

  /**
   * Handle file selection for import
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    // Reset file input so the same file can be selected again
    input.value = '';

    this.importFile(file);
  }

  /**
   * Import and validate file
   */
  private async importFile(file: File): Promise<void> {
    try {
      // Parse and validate file
      const data = await this.exportImportService.parseImportFile(file);

      // Check version compatibility
      if (!this.exportImportService.isVersionCompatible(data.version)) {
        this.showNotification('error', 'Incompatible version',
          `This file uses version ${data.version}, but only version 1.0 is supported.`);
        return;
      }

      // Calculate import statistics
      const existingSkills = this.progressService.getAllProgress();
      const stats = this.exportImportService.getImportStats(existingSkills, data.skills);

      // Store imported data and show dialog
      this.importedData.set(data);
      this.importStats.set(stats);
      this.showImportDialog.set(true);

    } catch (error: any) {
      this.showNotification('error', 'Import failed', error.message || 'Failed to read the import file.');
    }
  }

  /**
   * Confirm import with merge strategy
   */
  confirmImport(replaceExisting: boolean): void {
    const data = this.importedData();
    if (!data) return;

    try {
      this.progressService.importProgress(data.skills, replaceExisting);

      const stats = this.importStats();
      const message = replaceExisting
        ? `Replaced all data with ${data.skills.length} skill${data.skills.length === 1 ? '' : 's'}.`
        : `Imported ${stats?.total || 0} skill${stats?.total === 1 ? '' : 's'} (${stats?.new || 0} new, ${stats?.updated || 0} updated).`;

      this.showNotification('success', 'Import successful', message);

      // Close dialog and reset
      this.cancelImport();
    } catch (error: any) {
      this.showNotification('error', 'Import failed', error.message || 'An error occurred during import.');
    }
  }

  /**
   * Cancel import
   */
  cancelImport(): void {
    this.showImportDialog.set(false);
    this.importedData.set(null);
    this.importStats.set(null);
  }

  /**
   * Show notification message
   */
  private showNotification(type: 'success' | 'error', title: string, message: string): void {
    this.notification.set({ type, title, message });

    // Auto-dismiss success notifications after 5 seconds
    if (type === 'success') {
      setTimeout(() => {
        this.notification.set(null);
      }, 5000);
    }
  }

  /**
   * Dismiss notification
   */
  dismissNotification(): void {
    this.notification.set(null);
  }
}
