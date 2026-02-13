import { Routes } from '@angular/router';
import { StartComponent } from './features/start/start.component';
import { RoleSetupComponent } from './features/role-setup/role-setup.component';
import { SkillsPageComponent } from './features/skills-page/skills-page.component';
import { ImportComponent } from './features/import/import.component';
import { ImportConfirmComponent } from './features/import-confirm/import-confirm.component';
import { AnalyticsComponent } from './features/analytics/analytics.component';

export const routes: Routes = [
  // Start page for all users
  { path: '', component: StartComponent },

  // New user journey
  { path: 'select-role', component: RoleSetupComponent },
  { path: 'skills', component: SkillsPageComponent },
  { path: 'analytics', component: AnalyticsComponent },

  // Import journey
  { path: 'import', component: ImportComponent },
  { path: 'import-confirm', component: ImportConfirmComponent },

  // Catch-all redirect
  { path: '**', redirectTo: '' }
];
