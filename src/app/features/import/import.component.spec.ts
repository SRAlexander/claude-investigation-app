import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ImportComponent } from './import.component';
import { ExportImportService, ProgressService } from '../../core/services';

describe('ImportComponent', () => {
  let component: ImportComponent;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };
  let mockExportImportService: {
    parseImportFile: ReturnType<typeof vi.fn>;
    isVersionCompatible: ReturnType<typeof vi.fn>;
  };
  let mockProgressService: { getAllProgress: ReturnType<typeof vi.fn>; importProgress: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockRouter = {
      navigate: vi.fn()
    };

    mockExportImportService = {
      parseImportFile: vi.fn(),
      isVersionCompatible: vi.fn().mockReturnValue(true)
    };

    mockProgressService = {
      getAllProgress: vi.fn().mockReturnValue([]),
      importProgress: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ImportComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: ExportImportService, useValue: mockExportImportService },
        { provide: ProgressService, useValue: mockProgressService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate back to start', () => {
    component.back();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });
});
