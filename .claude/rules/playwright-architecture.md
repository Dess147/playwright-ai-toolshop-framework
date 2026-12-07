---
description: Playwright Page Objects, PageManager, fixtures, auth setup, and test organization patterns
paths: [tests/**,playwright-utils/**,playwright.config.ts]
---

# Playwright Architecture

## When to Use What

| Pattern | When | Location |
|---------|------|----------|
| **Page Object** | A page or major component with multi-step user flows | `playwright-utils/pages/` |
| **PageManager** | Single class that constructs every page object — exposed via the `pom` fixture | `playwright-utils/fixtures/page-manager.ts` |
| **Custom Fixture** | Resources needing setup/teardown (auth, DB, API) | `playwright-utils/fixtures/` |
| **Helper Function** | Stateless utility, no cleanup needed | `playwright-utils/helpers/` |

## Page Object Conventions

- One TypeScript class per page or major component
- File name: kebab-case (`login-page.ts`, `course-detail-page.ts`)
- Class name: PascalCase + `Page` (or component-appropriate) suffix (`LoginPage`, `HeaderComponent`)
- Constructor takes `Page` only — **no locator properties, no eager locator construction**
- **Locators inline in methods** — locators are self-descriptive and lazy; duplicating across methods is fine
- **No tiny methods** — a method covers a meaningful user task with multiple steps; never a single click or fill
- **Strict page boundaries** — a method only interacts with its own page; navigation marks the end of one method and the start of another on the next page
- **Validation at the start** — if the first step auto-waits (`click`, `fill`, locator assertion), the auto-wait is the start guard. Otherwise gate with an explicit `await expect(...)` or `waitFor(...)` before non-auto-waiting code (`textContent`, `count`, `all`, `inputValue`, `allTextContents`)
- **Validation at the end** — when the last step is an action without a trailing assertion, add a confirmation. For navigation use `expect(page).toHaveURL(...)` (page-agnostic). For in-page changes use `toBeVisible`/`toHaveText`/`toContainText` on the affected element. This is a stabilizing check, not the test's goal assertion
- **Action vs validation methods** — action methods may include lightweight stabilizing assertions; the test's **goal** assertions live in dedicated `expect*`-prefixed methods that are parametrized for reuse
- **Naming** — camelCase, descriptive verb phrases, no abbreviations or acronyms
- **Reuse first** — before adding a new method, scan the relevant class. Reuse if a method covers the flow; parametrize an existing method if it nearly does. Never write two methods that differ only in a hardcoded value

```typescript
// playwright-utils/pages/login-page.ts
import { type Page, expect } from '@playwright/test'

export class LoginPage {
  constructor(private page: Page) {}

  async loginWithCredentials(email: string, password: string) {
    await this.page.getByRole('textbox', { name: 'Email' }).fill(email)
    await this.page.getByLabel('Password').fill(password)
    await this.page.getByRole('button', { name: 'Login', exact: true }).click()
    await expect(this.page).toHaveURL(/\/dashboard$/)
  }

  // Validation method — owns the test's goal assertion, parametrized for reuse
  async expectErrorMessage(message: string) {
    await expect(this.page.getByRole('alert')).toHaveText(message)
  }
}
```

Test body reads as action → action → validation:

```typescript
test('User sees error for invalid password', async ({ pom }) => {
  await pom.homePage.openLogin()
  await pom.loginPage.loginWithCredentials('user@example.com', 'wrong-password')
  await pom.loginPage.expectErrorMessage('Invalid email or password')
})
```

### Component-Level Page Objects

For widgets reused across pages (header, cart drawer, modals), create a separate class. Components follow the same rules as pages.

```typescript
export class HeaderComponent {
  constructor(private page: Page) {}

  async openLogin() {
    await this.page.getByRole('link', { name: 'Log In' }).click()
    await expect(this.page).toHaveURL(/\/login$/)
  }
}
```

## PageManager and the `pom` Fixture

Every page object is instantiated **eagerly** inside `PageManager` and exposed as a camelCase property. A single `pom` fixture is the only test entry point — tests never construct page objects directly.

```typescript
// playwright-utils/fixtures/page-manager.ts
import type { Page } from '@playwright/test'
import { LoginPage } from '../pages/login-page'
import { DashboardPage } from '../pages/dashboard-page'
import { HomePage } from '../pages/home-page'

export class PageManager {
  readonly homePage: HomePage
  readonly loginPage: LoginPage
  readonly dashboardPage: DashboardPage

  constructor(page: Page) {
    this.homePage = new HomePage(page)
    this.loginPage = new LoginPage(page)
    this.dashboardPage = new DashboardPage(page)
  }
}
```

```typescript
// playwright-utils/fixtures/index.ts
import { test as base, expect } from '@playwright/test'
import { PageManager } from './page-manager'

type Fixtures = { pom: PageManager }

export const test = base.extend<Fixtures>({
  pom: async ({ page }, use) => {
    await use(new PageManager(page))
  },
})

export { expect }
```

Usage in tests:

```typescript
import { test, expect } from '../../playwright-utils/fixtures'

test('User can log in', async ({ pom }) => {
  await pom.homePage.openLogin()
  await pom.loginPage.loginWithCredentials('user@example.com', 'Password123!')
})
```

When adding a new page class:
1. Create `playwright-utils/pages/<page-name>.ts`
2. In `PageManager`: add the import, the `readonly` property, and the constructor instantiation
3. Property name = camelCase of the class name (`LoginPage` → `loginPage`)

## Auth Setup with storageState

Save authenticated sessions to avoid logging in every test. Credentials come from `getToolshopCredentials(role)` (env variables), never hardcoded:

```typescript
// tests/setup/auth.setup.ts
import { test as setup, expect } from '@playwright/test'
import { getToolshopCredentials, type ToolshopRole } from '../../playwright-utils/helpers/credentials'

const authFiles: Record<ToolshopRole, string> = {
  customer: '.auth/customer.json',
  admin: '.auth/admin.json',
}

for (const role of ['customer', 'admin'] as const) {
  setup(`authenticate as ${role}`, async ({ page }) => {
    const { email, password } = getToolshopCredentials(role)
    await page.goto('/')
    await page.getByTestId('nav-sign-in').click()
    await page.getByTestId('email').fill(email)
    await page.getByTestId('password').fill(password)
    await page.getByTestId('login-submit').click()
    await expect(page.getByTestId('page-title')).toBeVisible()
    await page.context().storageState({ path: authFiles[role] })
  })
}
```

Auth setup intentionally bypasses the POM — `setup()` blocks run before any test and don't import the `pom` fixture. Never use the setup to test wrong passwords: 3 failed logins lock the shared account.

### Config with Auth Projects

```typescript
// playwright.config.ts pattern
projects: [
  { name: 'auth-setup', testMatch: 'setup/auth.setup.ts' },
  {
    name: 'customer',
    testMatch: 'ui/customer/**/*.spec.ts',
    use: { storageState: '.auth/customer.json' },
    dependencies: ['auth-setup'],
  },
  {
    name: 'admin',
    testMatch: 'ui/admin/**/*.spec.ts',
    use: { storageState: '.auth/admin.json' },
    dependencies: ['auth-setup'],
  },
  {
    name: 'guest',
    testMatch: ['ui/*.spec.ts', 'api/**/*.spec.ts'],
    // No storageState — unauthenticated
  },
]
```

## Directory Structure

`tests/` is for spec files and setup files only — everything executable by the test runner. All support code lives in `playwright-utils/`.

```
tests/
  setup/
    auth.setup.ts            # storageState per role (setup project)
  ui/                        # Browser tests
    home.spec.ts
    login.spec.ts
    checkout.spec.ts
  api/                       # API-only tests (no `page`)
    products.spec.ts
    auth.spec.ts

playwright-utils/
  fixtures/
    index.ts                 # `pom` and `api` fixtures + extended `test` and `expect`
    page-manager.ts          # PageManager — constructs every page object
    api-manager.ts           # ApiManager — constructs every API client
  pages/
    header-component.ts
    login-page.ts
    product-list-page.ts
    product-detail-page.ts
  api/
    auth-api.ts
    products-api.ts
  data/
    user-builder.ts          # Unique users and addresses
  helpers/
    credentials.ts           # getToolshopCredentials(role)
```

## API-First Test Setup

Create the state a UI test needs (a registered user, a cart with a product, a favorite) through the API clients, then drive only the step under test through the browser. UI setup is slower and fails for reasons unrelated to the test. See `.claude/rules/playwright-api.md` for client conventions.

## Configuration Best Practices

```typescript
// playwright.config.ts
use: {
  baseURL: 'http://localhost:3000',
  trace: 'on-first-retry',          // Trace for debugging failures
  screenshot: 'only-on-failure',    // Screenshot on failure
  video: 'retain-on-failure',       // Video for CI debugging
}
```

### CI webServer Config

```typescript
// Auto-start dev server in CI
webServer: {
  command: 'npm run dev',
  url: 'http://localhost:3000',
  reuseExistingServer: !process.env.CI,
  timeout: 120_000,
}
```

## Test Suite Hooks

When all tests in a `test.describe` block share the same setup steps (e.g., starting at the home page), extract them into `test.beforeEach`.

```typescript
// GOOD: shared setup in beforeEach
test.describe('Guest Smoke', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open()
  })

  test('Home page displays key sections', async ({ pom }) => {
    await pom.homePage.expectHeroVisible()
  })

  test('User can navigate to blog', async ({ pom }) => {
    await pom.homePage.openBlog()
    await pom.productListPage.expectProductGridVisible()
  })
})
```

## Anti-Patterns

- **Locator constants on the class** (constructor or properties) — keep locators inline in methods
- **Single-action methods** (`clickLoginButton`, `fillEmail`) — fold them into a multi-step flow
- **Methods spanning two pages** — every navigation marks a method boundary on a different page object
- **Action methods owning goal assertions** — the test's goal lives in a separate `expect*` validation method
- **Duplicate methods differing only in a hardcoded value** — parametrize the existing method instead
- **Fat page objects** with every possible method — only add what tests actually use
- **Shared mutable state** between tests — each test must be independent
- **Global variables** for test data — use fixtures with proper setup/teardown
- **Skipping cleanup** — fixtures guarantee teardown even on failure
