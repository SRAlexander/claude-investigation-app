import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StartComponent } from './start.component';

describe('StartComponent', () => {
  let component: StartComponent;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockRouter = {
      navigate: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [StartComponent],
      providers: [
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(StartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('navigation', () => {
    it('should navigate to select-role when start button clicked', () => {
      component.startNow();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/select-role']);
    });

    it('should navigate to import when import button clicked', () => {
      component.importData();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/import']);
    });
  });

  describe('template', () => {
    it('should display service name', () => {
      const fixture = TestBed.createComponent(StartComponent);
      const compiled = fixture.nativeElement as HTMLElement;

      const heading = compiled.querySelector('h1');
      expect(heading?.textContent).toContain('SFIA Career Skill Tracker');
    });

    it('should display start now button', () => {
      const fixture = TestBed.createComponent(StartComponent);
      const compiled = fixture.nativeElement as HTMLElement;

      const button = compiled.querySelector('.govuk-button');
      expect(button?.textContent).toContain('Start now');
    });

    it('should display import data link', () => {
      const fixture = TestBed.createComponent(StartComponent);
      const compiled = fixture.nativeElement as HTMLElement;

      const detailsText = compiled.querySelector('.govuk-details__text');
      expect(detailsText?.textContent).toContain('Import existing data');
    });
  });
});
