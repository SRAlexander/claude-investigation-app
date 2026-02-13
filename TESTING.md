# Testing Guide

## Overview

This project follows Test-Driven Development (TDD) practices using Vitest as the testing framework. All code changes must include corresponding tests, and all tests must pass before code can be committed.

## Quick Start

```bash
# Run all tests
npm test

# Run tests in watch mode (auto-reruns on file changes)
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run tests with UI (opens browser interface)
npm run test:ui
```

## Test-Driven Development (TDD)

### The TDD Cycle: Red-Green-Refactor

1. **🔴 Red**: Write a failing test
   - Write a test that describes the behavior you want
   - Run the test and watch it fail (proves the test works)

2. **🟢 Green**: Make it pass
   - Write the minimum code needed to make the test pass
   - Don't worry about perfection, just make it work

3. **🔵 Refactor**: Clean it up
   - Improve the code while keeping tests passing
   - Remove duplication, improve naming, enhance structure

### Example TDD Session

**Scenario:** Add a method to count skills by level

#### Step 1: Red - Write the failing test

```typescript
// progress.service.spec.ts
describe('getSkillCountByLevel', () => {
  it('should return count of skills at specific level', () => {
    service.markAsAcquired('PROG', 3);
    service.markAsAcquired('TEST', 3);
    service.markAsAcquired('DBAD', 4);

    expect(service.getSkillCountByLevel(3)).toBe(2);
    expect(service.getSkillCountByLevel(4)).toBe(1);
  });
});
```

Run test: `npm test`
Result: ❌ Method 'getSkillCountByLevel' does not exist

#### Step 2: Green - Make it pass

```typescript
// progress.service.ts
getSkillCountByLevel(level: number): number {
  return this.getAllProgress().filter(p => p.level === level).length;
}
```

Run test: `npm test`
Result: ✅ All tests passing

#### Step 3: Refactor - Improve if needed

```typescript
// progress.service.ts
getSkillCountByLevel(level: number): number {
  // Could be optimized with a computed signal if frequently used
  return this.progress().filter(p => p.level === level).length;
}
```

Run test: `npm test`
Result: ✅ All tests still passing

## Testing Conventions

### Test File Structure

```typescript
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ServiceName } from './service-name.service';

describe('ServiceName', () => {
  let service: ServiceName;

  beforeEach(() => {
    // Setup runs before each test
    TestBed.configureTestingModule({
      providers: [ServiceName]
    });
    service = TestBed.inject(ServiceName);
  });

  afterEach(() => {
    // Cleanup runs after each test
    vi.clearAllMocks();
  });

  describe('methodName', () => {
    it('should handle normal case', () => {
      // Arrange
      const input = 'test';

      // Act
      const result = service.methodName(input);

      // Assert
      expect(result).toBe('expected');
    });

    it('should handle edge case', () => {
      // Test edge cases
    });

    it('should handle error case', () => {
      // Test error handling
    });
  });
});
```

### Naming Conventions

**Test Suites (describe blocks):**
- Use the name of the class/method being tested
- Nest describe blocks for methods: `describe('ServiceName' → describe('methodName')`

**Test Cases (it blocks):**
- Start with "should"
- Be specific and descriptive
- Good: `it('should return null when skill not found')`
- Bad: `it('works')` or `it('test method')`

**Examples:**
```typescript
describe('ProgressService', () => {
  describe('markAsAcquired', () => {
    it('should mark skill as acquired with provided date');
    it('should use current date when date not provided');
    it('should save progress to storage after marking');
  });

  describe('getProgress', () => {
    it('should return progress for existing skill');
    it('should return undefined for non-existent skill');
  });
});
```

## Testing Angular Services

### Basic Service Test

```typescript
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { MyService } from './my.service';

describe('MyService', () => {
  let service: MyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
```

### Service with Dependencies

```typescript
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MyService } from './my.service';
import { DependencyService } from './dependency.service';

describe('MyService', () => {
  let service: MyService;
  let mockDependency: { method: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    // Create mock
    mockDependency = {
      method: vi.fn().mockReturnValue('mocked result')
    };

    // Configure TestBed with mock
    TestBed.configureTestingModule({
      providers: [
        MyService,
        { provide: DependencyService, useValue: mockDependency }
      ]
    });

    service = TestBed.inject(MyService);
  });

  it('should use dependency', () => {
    service.doSomething();

    expect(mockDependency.method).toHaveBeenCalled();
  });
});
```

### Testing HTTP Calls

```typescript
import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { DataService } from './data.service';

describe('DataService', () => {
  let service: DataService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DataService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(DataService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Verify no outstanding HTTP requests
    httpMock.verify();
  });

  it('should fetch data from API', () => {
    const mockData = { id: 1, name: 'Test' };

    service.getData().subscribe(data => {
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne('/api/data');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should handle HTTP errors', () => {
    service.getData().subscribe({
      next: () => fail('Should have failed'),
      error: (error) => {
        expect(error).toBeDefined();
      }
    });

    const req = httpMock.expectOne('/api/data');
    req.error(new ProgressEvent('Network error'), { status: 500 });
  });
});
```

## Mocking with Vitest

### Basic Mocks

```typescript
import { vi } from 'vitest';

// Mock a function
const mockFn = vi.fn();
mockFn.mockReturnValue('result');
mockFn.mockResolvedValue('async result'); // For promises

// Spy on existing method
const spy = vi.spyOn(object, 'method');
spy.mockImplementation(() => 'new behavior');

// Restore original behavior
spy.mockRestore();
```

### Mocking localStorage

```typescript
let mockLocalStorage: { [key: string]: string };

beforeEach(() => {
  mockLocalStorage = {};

  const localStorageMock = {
    getItem: vi.fn((key: string) => mockLocalStorage[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      mockLocalStorage[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete mockLocalStorage[key];
    }),
    clear: vi.fn(() => {
      mockLocalStorage = {};
    }),
    key: vi.fn((index: number) => Object.keys(mockLocalStorage)[index] || null),
    get length() {
      return Object.keys(mockLocalStorage).length;
    }
  };

  vi.stubGlobal('localStorage', localStorageMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});
```

### Mocking File API

```typescript
const mockFile = {
  text: vi.fn().mockResolvedValue('file content')
} as unknown as File;
```

## Testing Components

### Basic Component Test

```typescript
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { MyComponent } from './my.component';

describe('MyComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyComponent]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(MyComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
```

### Testing User Interactions

```typescript
it('should call method when button clicked', () => {
  const fixture = TestBed.createComponent(MyComponent);
  const component = fixture.componentInstance;
  const compiled = fixture.nativeElement;

  vi.spyOn(component, 'handleClick');

  const button = compiled.querySelector('button');
  button.click();

  expect(component.handleClick).toHaveBeenCalled();
});
```

### Testing Signals

```typescript
it('should update signal value', () => {
  const fixture = TestBed.createComponent(MyComponent);
  const component = fixture.componentInstance;

  expect(component.count()).toBe(0);

  component.increment();

  expect(component.count()).toBe(1);
});
```

## Coverage

### Running Coverage Reports

```bash
npm run test:coverage
```

This generates a coverage report in the `coverage/` directory.

### Coverage Goals

- **Services:** 100% coverage (all methods tested)
- **Components:** 80%+ coverage
- **Overall Project:** 80%+ coverage

### What the Coverage Report Shows

- **Statements:** % of code statements executed
- **Branches:** % of conditional branches tested (if/else)
- **Functions:** % of functions called
- **Lines:** % of code lines executed

## Common Testing Patterns

### Testing Async Code

```typescript
it('should handle async operation', async () => {
  const result = await service.asyncMethod();
  expect(result).toBe('expected');
});

// Or with observables
it('should emit value', (done) => {
  service.observable$.subscribe(value => {
    expect(value).toBe('expected');
    done();
  });
});
```

### Testing Error Cases

```typescript
it('should throw error for invalid input', () => {
  expect(() => service.methodWithError(null))
    .toThrow('Invalid input');
});

it('should handle rejected promise', async () => {
  await expect(service.asyncMethodThatFails())
    .rejects.toThrow('Error message');
});
```

### Testing State Changes

```typescript
it('should update state correctly', () => {
  expect(service.getState()).toBe('initial');

  service.updateState('new');

  expect(service.getState()).toBe('new');
});
```

## Pre-Commit Hook

Tests automatically run before every commit via Husky pre-commit hook.

If tests fail:
```
❌ Tests failed. Commit aborted.
💡 Fix the failing tests before committing.
```

To bypass (NOT RECOMMENDED):
```bash
git commit --no-verify -m "message"
```

**Note:** Only bypass the hook in emergencies. Committed code should always have passing tests.

## Debugging Tests

### Run Single Test File

```bash
npm test -- path/to/file.spec.ts
```

### Run Tests Matching Pattern

```bash
npm test -- --grep "pattern"
```

### Run Tests with UI

```bash
npm run test:ui
```

Opens a browser interface where you can:
- See all tests visually
- Filter and run specific tests
- Debug with browser dev tools
- View coverage

### Common Issues

**Issue:** Tests timeout
- **Solution:** Increase timeout in test: `it('test', { timeout: 10000 }, () => {...})`

**Issue:** Angular injection errors
- **Solution:** Always use `TestBed.inject()`, never `new Service()`

**Issue:** HTTP requests not found
- **Solution:** Check the URL in `httpMock.expectOne()` matches exactly

**Issue:** Tests pass locally but fail in CI
- **Solution:** Ensure tests aren't dependent on timing or file system state

## Best Practices

### ✅ Do

- Write tests first (TDD)
- Test behavior, not implementation
- Keep tests simple and focused
- Use descriptive test names
- Mock external dependencies
- Test edge cases and errors
- Keep tests independent (no shared state)
- Run tests before committing

### ❌ Don't

- Skip writing tests
- Test implementation details
- Create tests that depend on each other
- Leave commented-out tests
- Use `fit()` or `it.only()` in committed code
- Commit code with failing tests
- Test Angular framework code
- Test private methods directly

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Angular Testing Guide](https://angular.dev/guide/testing)
- [Test-Driven Development](https://www.agilealliance.org/glossary/tdd/)

## Getting Help

If you're stuck with testing:
1. Check this guide first
2. Look at existing tests for examples
3. Run `npm run test:ui` for visual debugging
4. Ask the team for help

Remember: **Tests are not optional. They're part of the code.**
