import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-start',
  templateUrl: './start.component.html',
  styleUrls: ['./start.component.scss'],
  imports: [CommonModule],
  standalone: true
})
export class StartComponent {
  constructor(private router: Router) {}

  /**
   * Navigate to role selection for new users
   */
  startNow(): void {
    this.router.navigate(['/select-role']);
  }

  /**
   * Navigate to import page for returning users
   */
  importData(): void {
    this.router.navigate(['/import']);
  }
}
