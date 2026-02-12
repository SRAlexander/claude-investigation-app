# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SFIA Career Skill Tracker - A single-user static web application for tracking career skills aligned with the Skills Framework for the Information Age (SFIA). The application provides visibility of acquired versus missing skills and enables users to mark skills as acquired with supporting evidence.

**Technology Stack:**
- Framework: Angular (latest stable)
- Styling: GOV.UK Design System (GDS)
- Storage: Browser localStorage + JSON export/import
- Deployment: Static hosting

## Key Documentation

- `TECHNICAL_SPEC.md` - Complete technical specification including requirements, architecture, data structures, and implementation phases
- `skill-definitions.json` - SFIA skill definitions (to be created in assets/config/)
- `progress.json` - User progress data structure (exported/imported by users)

## Development Commands

```bash
# Install dependencies
npm install

# Development server
ng serve

# Build for production
ng build --configuration production

# Run unit tests
ng test

# Run e2e tests
ng e2e

# Lint
ng lint
```

## Project Structure

Key directories:
- `src/app/core/` - Services and data models
- `src/app/features/` - Feature modules (skill-list, filters, dashboard)
- `src/app/shared/` - Shared components
- `src/assets/config/` - Configuration files (skill-definitions.json)

## Data Flow

1. **Skill Definitions**: Manually maintained `skill-definitions.json` loaded from assets
2. **Progress Tracking**: UI updates saved to localStorage, exportable to JSON
3. **Persistence**: Dual strategy - localStorage (primary) + export/import (backup/portability)

## Implementation Notes

- Follow GDS design patterns and components
- Ensure WCAG 2.1 AA accessibility compliance
- Use Angular services for data management (SkillDefinitionService, ProgressService, StorageService)
- Implement debounced auto-save (500ms) for localStorage updates
- Validate all imported JSON data structures

## Environment Configuration

- `.env` contains the Anthropic API key and is gitignored
- API key should never be committed to version control
