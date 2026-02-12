import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SkillListComponent } from './features/skill-list/skill-list.component';
import { FiltersComponent } from './features/filters/filters.component';
import { FooterComponent } from './shared/components/footer/footer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SkillListComponent, FiltersComponent, FooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('sfia-skill-tracker');
}
