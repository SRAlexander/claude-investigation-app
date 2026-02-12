# Technical Specification: SFIA Career Skill Tracker

## 1. Project Overview

### 1.1 Purpose
A single-user static web application for tracking career skills aligned with the Skills Framework for the Information Age (SFIA). The application provides visibility of acquired versus missing skills and enables users to mark skills as acquired with supporting evidence.

### 1.2 Target Users
- Individual IT professionals tracking their career progression
- Users familiar with SFIA framework and career levels

### 1.3 Technology Stack
- **Framework**: Angular (latest stable version)
- **Styling**: GOV.UK Design System (GDS)
- **Build Tool**: Angular CLI
- **Storage**: Browser localStorage + JSON export/import
- **Deployment**: Static hosting (GitHub Pages, Netlify, etc.)

## 2. Functional Requirements

### 2.1 Configuration Management

#### 2.1.1 Skill Definitions
- Load SFIA skill definitions from `skill-definitions.json`
- Support all SFIA levels (1-7)
- Support all SFIA skill categories
- File structure should include:
  - Skill code (e.g., "PROG", "TSTD")
  - Skill name
  - Category grouping
  - Level-specific descriptions

#### 2.1.2 Progress Data
- Store user progress in browser localStorage
- Export progress to JSON file
- Import progress from JSON file
- Progress data includes:
  - Skill identifier
  - SFIA level
  - Acquired flag (boolean)
  - Date acquired
  - Evidence/notes (free text)

### 2.2 Core Features

#### 2.2.1 Skill Display
- Display all skills from configuration file
- Group skills by category
- Show SFIA level for each skill
- Display skill descriptions
- Visual indication of acquired vs missing skills

#### 2.2.2 Skill Acquisition Tracking
- Mark skills as acquired via checkbox/toggle
- Capture date acquired (date picker)
- Capture evidence/notes (text area)
- Edit existing skill entries
- Unmark skills if needed

#### 2.2.3 Filtering and Navigation
- Filter by SFIA category
- Filter by SFIA level
- Filter by acquisition status (All, Acquired, Missing)
- Clear/reset filters
- Maintain filter state during session

#### 2.2.4 Data Persistence
- Auto-save to localStorage on changes
- Export all progress to JSON file (download)
- Import progress from JSON file (file upload)
- Merge or replace strategy on import (user choice)

### 2.3 User Interface Requirements

#### 2.3.1 Layout
- Header with application title and actions
- Filter panel (collapsible on mobile)
- Main content area with skills list
- Footer with export/import controls

#### 2.3.2 GDS Components
- GDS Typography
- GDS Buttons
- GDS Checkboxes
- GDS Text inputs and textareas
- GDS Date input
- GDS Tables or Lists
- GDS Accordion (for skill categories)
- GDS File upload (for import)

#### 2.3.3 Responsive Design
- Mobile-first approach
- Breakpoints aligned with GDS standards
- Touch-friendly controls

## 3. Data Structures

### 3.1 skill-definitions.json Schema

```json
{
  "version": "1.0",
  "categories": [
    {
      "id": "strategy_architecture",
      "name": "Strategy and Architecture",
      "skills": [
        {
          "code": "ARCH",
          "name": "Solution architecture",
          "levels": [
            {
              "level": 4,
              "description": "Designs components of single information system..."
            },
            {
              "level": 5,
              "description": "Designs information systems addressing business processes..."
            }
          ]
        }
      ]
    },
    {
      "id": "development_implementation",
      "name": "Development and Implementation",
      "skills": [
        {
          "code": "PROG",
          "name": "Programming/software development",
          "levels": [
            {
              "level": 3,
              "description": "Designs, codes, verifies, tests, documents..."
            }
          ]
        }
      ]
    }
  ]
}
```

### 3.2 progress.json Schema

```json
{
  "version": "1.0",
  "lastUpdated": "2024-01-15T10:30:00Z",
  "skills": [
    {
      "skillCode": "PROG",
      "level": 3,
      "acquired": true,
      "dateAcquired": "2024-01-10",
      "evidence": "Completed multiple Python projects including REST API development and unit testing."
    },
    {
      "skillCode": "ARCH",
      "level": 4,
      "acquired": false,
      "dateAcquired": null,
      "evidence": ""
    }
  ]
}
```

### 3.3 localStorage Schema

```typescript
interface LocalStorageData {
  version: string;
  lastUpdated: string;
  skills: SkillProgress[];
}

interface SkillProgress {
  skillCode: string;
  level: number;
  acquired: boolean;
  dateAcquired: string | null;
  evidence: string;
}
```

## 4. Technical Architecture

### 4.1 Application Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/
│   │   │   ├── skill-definition.model.ts
│   │   │   ├── skill-progress.model.ts
│   │   │   └── category.model.ts
│   │   ├── services/
│   │   │   ├── skill-definition.service.ts
│   │   │   ├── progress.service.ts
│   │   │   ├── storage.service.ts
│   │   │   └── export-import.service.ts
│   │   └── core.module.ts
│   ├── features/
│   │   ├── skill-list/
│   │   │   ├── skill-list.component.ts
│   │   │   ├── skill-list.component.html
│   │   │   ├── skill-list.component.scss
│   │   │   └── skill-item/
│   │   │       ├── skill-item.component.ts
│   │   │       ├── skill-item.component.html
│   │   │       └── skill-item.component.scss
│   │   ├── filters/
│   │   │   ├── filters.component.ts
│   │   │   ├── filters.component.html
│   │   │   └── filters.component.scss
│   │   └── dashboard/
│   │       ├── dashboard.component.ts
│   │       ├── dashboard.component.html
│   │       └── dashboard.component.scss
│   ├── shared/
│   │   ├── components/
│   │   │   ├── header/
│   │   │   ├── footer/
│   │   │   └── file-upload/
│   │   └── shared.module.ts
│   ├── app.component.ts
│   ├── app.component.html
│   ├── app.component.scss
│   └── app.routes.ts
├── assets/
│   ├── config/
│   │   └── skill-definitions.json
│   └── styles/
│       └── gds-overrides.scss
└── styles.scss
```

### 4.2 Key Services

#### 4.2.1 SkillDefinitionService
- Load skill-definitions.json from assets
- Parse and validate JSON structure
- Provide access to categories and skills
- Cache definitions in memory

#### 4.2.2 ProgressService
- Manage skill progress state
- CRUD operations for skill progress entries
- Emit changes via Observable
- Interface with StorageService

#### 4.2.3 StorageService
- Abstract localStorage operations
- Save progress data
- Load progress data
- Clear storage
- Handle localStorage errors/quota

#### 4.2.4 ExportImportService
- Export progress to JSON file (download)
- Import progress from JSON file
- Validate imported data structure
- Merge/replace strategies

### 4.3 Component Hierarchy

```
AppComponent
├── HeaderComponent
├── DashboardComponent (optional - future)
├── FiltersComponent
│   ├── CategoryFilterComponent
│   ├── LevelFilterComponent
│   └── StatusFilterComponent
├── SkillListComponent
│   └── SkillItemComponent
│       ├── AcquisitionFormComponent
│       └── EvidenceDisplayComponent
└── FooterComponent
    ├── ExportButtonComponent
    └── ImportButtonComponent
```

## 5. User Workflows

### 5.1 Initial Load
1. Application loads skill-definitions.json
2. Application loads progress from localStorage
3. Application displays skills with progress indicators
4. Filters default to "Show All"

### 5.2 Mark Skill as Acquired
1. User finds skill in list
2. User clicks checkbox or "Mark Acquired" button
3. Form expands showing date and evidence fields
4. User enters date (defaults to today)
5. User enters evidence (optional but encouraged)
6. User saves
7. Progress auto-saves to localStorage
8. UI updates to show skill as acquired

### 5.3 Filter Skills
1. User selects category filter
2. User selects level filter
3. User selects status filter (All/Acquired/Missing)
4. List updates to show matching skills only
5. Filter state maintained during session

### 5.4 Export Progress
1. User clicks "Export Progress" button
2. System generates JSON file from localStorage
3. Browser downloads `sfia-progress-YYYY-MM-DD.json`

### 5.5 Import Progress
1. User clicks "Import Progress" button
2. File picker opens
3. User selects JSON file
4. System validates JSON structure
5. System prompts: Merge or Replace?
6. System imports data to localStorage
7. UI refreshes to show updated progress

## 6. Non-Functional Requirements

### 6.1 Performance
- Initial load < 2 seconds
- Filter operations < 100ms
- Smooth scrolling with 100+ skills
- Debounced auto-save (500ms)

### 6.2 Accessibility
- WCAG 2.1 AA compliance (GDS standard)
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support
- Focus indicators on all interactive elements

### 6.3 Browser Compatibility
- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)

### 6.4 Data Integrity
- Validate JSON structure on import
- Handle localStorage quota exceeded
- Graceful error handling
- Data migration strategy for version changes

### 6.5 Usability
- Clear visual feedback for all actions
- Confirmation for destructive actions (import with replace)
- Helpful error messages
- Inline help text where needed

## 7. Implementation Phases

### Phase 1: Core Infrastructure (MVP)
- [ ] Angular project setup with GDS
- [ ] Data models and interfaces
- [ ] SkillDefinitionService implementation
- [ ] StorageService implementation
- [ ] Basic skill list display
- [ ] Checkbox-based acquisition tracking
- [ ] localStorage persistence

### Phase 2: Enhanced Tracking
- [ ] Date acquisition field
- [ ] Evidence/notes field
- [ ] Edit existing entries
- [ ] ProgressService with full CRUD

### Phase 3: Filtering and Navigation
- [ ] Category filter
- [ ] Level filter
- [ ] Status filter (Acquired/Missing)
- [ ] Filter state management

### Phase 4: Export/Import
- [ ] Export to JSON
- [ ] Import from JSON
- [ ] Merge/replace logic
- [ ] Error handling

### Phase 5: Polish and Refinement
- [ ] Responsive design refinement
- [ ] Accessibility audit
- [ ] Performance optimization
- [ ] User testing and feedback

## 8. Future Enhancements (Post-MVP)

### 8.1 Dashboard View
- Summary statistics (% complete per category)
- Progress bars
- Recent acquisitions timeline

### 8.2 Target Role Comparison
- Define target roles with required skills
- Gap analysis view
- Recommended learning path

### 8.3 Progress Visualization
- Charts and graphs
- Timeline view of skill acquisition
- Category-based progress rings

### 8.4 Search Functionality
- Full-text search across skill names and descriptions
- Quick jump to skill

### 8.5 Enhanced Evidence
- Multiple evidence entries per skill
- Link to external resources
- Attachment support

## 9. Testing Strategy

### 9.1 Unit Tests
- Service layer (all methods)
- Component logic
- Utility functions
- Target: 80%+ code coverage

### 9.2 Integration Tests
- localStorage operations
- Import/export flows
- Filter combinations

### 9.3 E2E Tests
- Complete user workflows
- Mark skill as acquired
- Export and import
- Filter operations

### 9.4 Accessibility Testing
- Automated (axe-core)
- Manual keyboard testing
- Screen reader testing

## 10. Deployment

### 10.1 Build Process
```bash
ng build --configuration production
```

### 10.2 Hosting Options
- GitHub Pages
- Netlify
- Vercel
- AWS S3 + CloudFront

### 10.3 Deployment Checklist
- [ ] Production build successful
- [ ] skill-definitions.json included
- [ ] GDS assets loaded correctly
- [ ] No console errors
- [ ] localStorage working
- [ ] Export/import functional
- [ ] Responsive on mobile
- [ ] Accessibility check passed

## 11. Maintenance Considerations

### 11.1 SFIA Updates
- Process for updating skill-definitions.json
- Version migration strategy
- Backward compatibility

### 11.2 Browser Storage
- Monitor localStorage usage
- Provide cleanup/archival options
- Handle quota exceeded scenarios

### 11.3 Data Backup
- Encourage regular exports
- Provide clear export instructions
- Consider auto-export reminders

## 12. Success Criteria

The application will be considered successful if:
- Users can load SFIA skills from configuration
- Users can mark skills as acquired with date and evidence
- Progress persists across sessions
- Users can export/import their progress
- Filters work correctly across all combinations
- Application is accessible (WCAG 2.1 AA)
- Application is responsive on mobile devices
- No critical bugs in core workflows

## Appendix A: SFIA Reference

SFIA (Skills Framework for the Information Age) is a comprehensive framework for describing skills and competencies for professionals working in information age. It includes:
- 7 levels of responsibility
- 6 major categories
- 100+ professional skills

For full SFIA documentation, refer to: https://sfia-online.org/

## Appendix B: GDS Resources

- Design System: https://design-system.service.gov.uk/
- Frontend toolkit: https://github.com/alphagov/govuk-frontend
- Angular implementation: Consider using govuk-frontend with Angular

---

**Document Version**: 1.0
**Last Updated**: 2024-02-12
**Author**: Requirements gathering session with user
