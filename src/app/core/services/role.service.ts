import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Role, RolesData } from '../models';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private _roles = signal<Role[]>([]);
  private selectedRole = signal<Role | null>(null);
  private loaded = signal<boolean>(false);

  // Public readonly computed signal for roles
  readonly roles = this._roles.asReadonly();

  constructor(private http: HttpClient) {}

  /**
   * Load role definitions from assets/config/sfia-9-roles.json
   */
  loadRoles(): Observable<RolesData> {
    return this.http.get<RolesData>('/assets/config/sfia-9-roles.json').pipe(
      tap(data => {
        this._roles.set(data.roles);
        this.loaded.set(true);
      })
    );
  }

  /**
   * Get all roles
   */
  getRoles(): Role[] {
    return this._roles();
  }

  /**
   * Get the currently selected role
   */
  getSelectedRole(): Role | null {
    return this.selectedRole();
  }

  /**
   * Set the currently selected role
   */
  setSelectedRole(role: Role | null): void {
    this.selectedRole.set(role);
  }

  /**
   * Get a role by ID
   */
  getRoleById(roleId: string): Role | undefined {
    return this._roles().find(role => role.id === roleId);
  }

  /**
   * Get roles by level
   */
  getRolesByLevel(level: number): Role[] {
    return this._roles().filter(role => role.level === level);
  }

  /**
   * Search roles by title (case-insensitive)
   */
  searchRoles(query: string): Role[] {
    const lowerQuery = query.toLowerCase();
    return this._roles().filter(role =>
      role.title.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Check if roles are loaded
   */
  isLoaded(): boolean {
    return this.loaded();
  }
}
