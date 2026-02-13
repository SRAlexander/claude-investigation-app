import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RoleService, FilterService } from '../../core/services';

/**
 * Role Selection Component
 * Focused on allowing users to select their target job role
 * Follows GDS "one thing per page" principle
 */
@Component({
  selector: 'app-role-setup',
  imports: [CommonModule, FormsModule],
  templateUrl: './role-setup.component.html',
  styleUrl: './role-setup.component.scss',
  standalone: true
})
export class RoleSetupComponent {
  roles = computed(() => this.roleService.getRoles());
  selectedRoleId = signal<string>('');

  constructor(
    private roleService: RoleService,
    private router: Router,
    private filterService: FilterService
  ) {}

  /**
   * Handle role selection change
   */
  onRoleChange(roleId: string): void {
    this.selectedRoleId.set(roleId);
  }

  /**
   * Continue to skills page with selected role
   */
  continue(): void {
    const roleId = this.selectedRoleId();

    if (roleId) {
      const role = this.roleService.getRoleById(roleId);
      this.roleService.setSelectedRole(role || null);

      // Set role filter and level filter to match the role
      if (role) {
        this.filterService.setRoleFilter(role.id);
        this.filterService.setLevelFilters([role.level]);
      }
    } else {
      // No role selected - clear filters
      this.roleService.setSelectedRole(null);
      this.filterService.setRoleFilter(null);
      this.filterService.setLevelFilters([]);
    }

    // Navigate to skills page
    this.router.navigate(['/skills']);
  }

  /**
   * Navigate back to start page
   */
  back(): void {
    this.router.navigate(['/']);
  }
}
