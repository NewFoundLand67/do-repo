---
description: Setup automated testing infrastructure for all layers
---

# Setup Testing Infrastructure

## Phase 1: Install Testing Dependencies

### For Frontend (React/TypeScript)
```powershell
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @vitest/ui
```

### For E2E Testing
```powershell
npm install -D @playwright/test
npx playwright install
```

### For Electron Testing
```powershell
npm install -D electron-playwright-helpers
```

## Phase 2: Configure Test Runners

### Create Vitest Config
Create `vitest.config.ts` in project root:
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### Create Test Setup File
Create `src/test/setup.ts`:
```typescript
import '@testing-library/jest-dom';
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});
```

### Add Test Scripts to package.json
```json
{
  "scripts": {
    "test:ui": "vitest --ui",
    "test:unit": "vitest run",
    "test:watch": "vitest watch",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:coverage": "vitest run --coverage"
  }
}
```

## Phase 3: Create Test Directory Structure

```
halum-1.0/
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   └── button.test.tsx          # Component tests
│   │   ├── HeroSection.tsx
│   │   └── HeroSection.test.tsx
│   └── test/
│       ├── setup.ts                      # Test setup
│       └── mocks/
│           └── electron.ts               # Mock IPC
├── electron/
│   └── services/
│       └── __tests__/
│           ├── DatabaseService.test.ts   # Service tests
│           ├── ImportService.test.ts
│           └── setup.ts
├── ai-service/
│   └── tests/
│       ├── test_endpoints.py             # Python API tests
│       └── test_models.py
└── e2e/
    ├── import.spec.ts                    # E2E tests
    ├── navigation.spec.ts
    └── playwright.config.ts
```

## Phase 4: Write First Tests

### Example Component Test
Create `src/components/ui/button.test.tsx`:
```typescript
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './button';

describe('Button', () => {
  it('renders with children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    let clicked = false;
    render(<Button onClick={() => clicked = true}>Click</Button>);
    fireEvent.click(screen.getByText('Click'));
    expect(clicked).toBe(true);
  });

  it('applies variant classes', () => {
    render(<Button variant="success">Success</Button>);
    const button = screen.getByText('Success');
    expect(button).toHaveClass('bg-success');
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByText('Disabled')).toBeDisabled();
  });
});
```

### Example E2E Test
Create `e2e/import.spec.ts`:
```typescript
import { test, expect, _electron as electron } from '@playwright/test';

test('import photos workflow', async () => {
  // Launch Electron app
  const app = await electron.launch({ args: ['.'] });
  const window = await app.firstWindow();

  // Navigate and interact
  await window.waitForSelector('[data-testid="drop-zone"]');
  
  // Simulate folder drop (requires test fixtures)
  // ... implementation details
  
  // Verify success
  await expect(window.locator('text=Success!')).toBeVisible();
  
  await app.close();
});
```

## Phase 5: Setup CI/CD (Optional)

### GitHub Actions Workflow
Create `.github/workflows/test.yml`:
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run unit tests
        run: npm run test:unit
      
      - name: Run E2E tests
        run: npm run test:e2e
```

## Phase 6: Run Tests

### Run all tests
```powershell
# Unit tests with UI
npm run test:ui

# Unit tests in CI mode
npm run test:unit

# Watch mode for development
npm run test:watch

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

## Verification

After setup, verify:
- [ ] `npm run test:unit` runs without errors
- [ ] Test files are discovered automatically
- [ ] Mock electron IPC works in tests
- [ ] E2E tests can launch Electron app
- [ ] Coverage reports generate correctly

## Next Steps

After infrastructure is set up:
1. Write tests for existing components
2. Add tests as you build new features
3. Aim for >80% coverage on critical paths
4. Run tests before committing code
