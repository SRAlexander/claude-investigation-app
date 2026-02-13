import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RoleService } from './core/services';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  constructor(private roleService: RoleService) {}

  ngOnInit(): void {
    // Load roles on app initialization
    this.roleService.loadRoles().subscribe({
      error: (err) => {
        console.error('Error loading roles:', err);
      }
    });
  }
}
