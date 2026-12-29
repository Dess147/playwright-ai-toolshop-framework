# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Project Overview

This repository is a Playwright + TypeScript test automation portfolio project.

The Application Under Test is the **Practice Software Testing Toolshop**, sprint 5:

* UI: `https://practicesoftwaretesting.com` (`BASE_URL`)
* REST API: `https://api.practicesoftwaretesting.com` (`API_URL`)
* Swagger: `https://api.practicesoftwaretesting.com/api/documentation`
* Buggy twin for "find the bug" runs: `https://with-bugs.practicesoftwaretesting.com` / `https://api-with-bugs.practicesoftwaretesting.com`

The application is an Angular frontend on a Laravel API. Its source is public at `https://github.com/testsmith-io/practice-software-testing` but licensed for reference only: it must never be copied into this repository. This repository contains only the test framework, tests, configuration, and documentation.

The project is implemented incrementally. Each change should be small, focused, manually reviewable, and suitable for an independent Git commit.

## Application Source (read-only reference)

Skills and rules read the app source to build locators and find test cases. Keep a local clone in the gitignored `.reference/` folder:

```bash
git clone --depth 1 https://github.com/testsmith-io/practice-software-testing.git .reference/practice-software-testing
```

Use the `sprint5/` app only:

* UI components and templates: `.reference/practice-software-testing/sprint5/UI/src/app/`
* UI routes: `sprint5/UI/src/app/app-routing.module.ts`
* API routes: `sprint5/API/routes/api.php`
* API controllers and validation: `sprint5/API/app/Http/Controllers/`, `sprint5/API/app/Http/Requests/`

Never edit files under `.reference/`. If the live site differs from the source, the live site wins; use the `pw-new-test-cli` skill to inspect it.

## Safety Rules for the Shared Hosted App

The hosted app is shared with other testers. These rules apply to every test and every exploratory call:

* **Account lockout:** 3 failed logins lock an account (HTTP 423). Never send a wrong password to a default or shared account. Negative login tests use a random non-existent email or a user registered in that test.
* **Never call `POST /refresh`**: it rebuilds the whole database.
* Admin tests only update or delete data they created. Never delete seeded products, brands, categories, or users.
* Never hardcode database IDs (they are ULIDs that change on reseed). Look data up by name.
* Clean up carts, favorites, and other data a test creates.
* Do not assert exact counts of shared data; assert on data the test created or on shapes and ranges.

## Current Project Status

Completed:

* Phase 1 — Playwright + TypeScript scaffold: config with `BASE_URL`, `testIdAttribute: 'data-test'`, three browser projects, `.env.example`, `getToolshopCredentials(role)` helper.
* Phase 2 — Claude Code tooling: this file, rules in `.claude/rules/`, and `pw-*` skills in `.claude/skills/`.
* Phase 3 — first smoke tests (flat specs) and minimal CI: `tests/ui/home.spec.ts`, `tests/ui/login.spec.ts` (customer login), `tests/api/status.spec.ts`, `tests/api/products.spec.ts`; `.github/workflows/playwright.yml` runs typecheck and the Chromium tests on pull requests and pushes to `main`. All pass on Chromium, Firefox and WebKit. `@playwright/cli` is a devDependency for the `pw-new-test-cli` skill.
* Phase 4 — API clients and the `api` fixture: `StatusApi`, `ProductsApi`, `AuthApi` in `playwright-utils/api/`, constructed by `ApiManager` (`playwright-utils/fixtures/api-manager.ts`, the single place that reads `API_URL`) and exposed through the `api` fixture in `playwright-utils/fixtures/index.ts`. API specs import `test`/`expect` from `playwright-utils/fixtures`; added `tests/api/auth.spec.ts`. UI specs were still flat at this point.
* Phase 5 — UI coverage with Page Objects: `PageManager` (`playwright-utils/fixtures/page-manager.ts`) and the `pom` fixture next to `api` in `playwright-utils/fixtures/index.ts`; page objects `HomePage`, `LoginPage`, `AccountPage`, `HeaderComponent`, `ProductListPage`, `ProductDetailPage`, `CartPage` in `playwright-utils/pages/`. All UI specs use `pom`: `home`, `login` (login, unknown-email error, signed-out `/account` redirect), `products` (search, no results, reset search, sort, category and brand filter, paging), `product-details` and `cart` (add, quantity, update, remove). The coverage plan `.claude/pw-plans/phase-5-ui-browsing-pom.md` is done for P0, P1 and the confirmed P2 cases; two P2 cases stay deferred until their open questions are answered (search with spaces/case, out-of-stock product). Checkout and registration were left for Phase 6.
* Phase 6 — auth reuse, API-first setup and registration/checkout coverage. `tests/setup/auth.setup.ts` logs in as the customer once and saves `.auth/customer.json` (gitignored); `playwright.config.ts` has an `auth-setup` project, a `customer` project (Chromium, `storageState`, specs in `tests/ui/customer/`), and the three browser projects, which ignore `setup/` and `ui/customer/`. API clients `UsersApi` and `CartsApi` join `ApiManager`. `playwright-utils/data/user-builder.ts` has `buildUser()` (API payload) and `buildNewCustomer()` (registration form); its address matches the app's postcode lookup for US 10001 because checkout re-validates city and state against that lookup. `playwright-utils/helpers/browser-session.ts` seeds the token and cart into the browser, and the `customerWithCart` and `guestWithCart` fixtures use it for API-first checkout setup (with cart cleanup). New page objects `RegisterPage` and `CheckoutPage`. Specs: `register` (register with the new account verified through the API login, because Cloudflare serves a bot challenge on CI for the page reload after registering; required fields, duplicate email, under 18, format errors, three weak passwords) and `checkout` (cash on delivery, credit card, invalid card, guest). The plan `.claude/pw-plans/phase-6-checkout-registration.md` is done for P0 and P1 plus the credit card, guest and validation cases; other payment methods, multi-product orders, prefilled address and boundary-age cases stay deferred.

Current phase:

* Phase 7 — CI hardening (Chromium on PRs, all browsers nightly, tags, reports). Known gaps to handle there: CI runs `npm run test:chromium`, which runs the checkout and registration specs (each run registers users and places orders on the shared app) but not the `customer` project, so `tests/ui/customer/` is not run in CI yet.

Next steps:

* Registration and checkout leftovers from the Phase 6 plan, and an admin project once an admin test exists.

## Commands

```bash
# Install dependencies
npm ci

# Install Playwright browsers and required system dependencies
npm run install:browsers

# Run all tests
npm test

# Run tests in Playwright UI mode
npm run test:ui

# Run tests in debug mode
npm run test:debug

# Run tests in Chromium only
npm run test:chromium

# TypeScript validation
npm run typecheck

# View the latest Playwright HTML report
npm run report

# List detected tests without running them
npx playwright test --list

# Run a specific test file
npx playwright test tests/ui/home.spec.ts
```

Always use the existing npm scripts when an appropriate script is available.

## Project Structure

* `playwright.config.ts` — Playwright configuration: test directory, browser projects, reporter, retries, trace settings, `baseURL` from `BASE_URL`, and `testIdAttribute: 'data-test'`.
* `tsconfig.json` — TypeScript configuration.
* `tests/ui/` — UI tests. `tests/api/` — API tests. `tests/setup/` — auth setup; `tests/ui/customer/` — specs that run signed in as the customer.
* `.github/workflows/playwright.yml` — CI: typecheck and Chromium smoke tests on PRs and `main`; needs the `TOOLSHOP_CUSTOMER_*` repository secrets for the login test (it skips without them).
* `playwright-utils/` — support code: `helpers/` (credentials, browser session seeding), `api/` (API clients), `fixtures/` (`ApiManager`, `PageManager`; `api`, `pom`, `customerWithCart` and `guestWithCart` fixtures), `pages/` (page objects), and `data/` (user builders). See `.claude/rules/playwright-architecture.md`.
* `.claude/rules/` — `playwright-scripting.md` (locators, assertions, structure), `playwright-architecture.md` (POM, fixtures, auth), `playwright-api.md` (API clients and API tests).
* `.claude/skills/` — `pw-coverage-planner`, `pw-new-test`, `pw-new-test-cli`, `pw-test-audit`, `pw-refactor-into-pom`, `pw-debug-test`, `pw-debug-live`, `pw-debug-actions`, `pw-pr-description`.
* `.claude/pw-plans/` — coverage plans written by `pw-coverage-planner`.
* `.reference/` — gitignored clone of the application source.
* `playwright-report/`, `test-results/` — generated output; never edit or commit.

## Credentials

Credentials come from environment variables (`.env` locally, repository secrets in CI): `TOOLSHOP_CUSTOMER_EMAIL`, `TOOLSHOP_CUSTOMER_PASSWORD`, `TOOLSHOP_ADMIN_EMAIL`, `TOOLSHOP_ADMIN_PASSWORD`. Read them with `getToolshopCredentials(role)`, which skips the test with a clear message when they are missing. Never hardcode credentials in tests, even the publicly documented default accounts.

## Implementation Principles

* Make small and focused changes.
* Do not modify unrelated files.
* Keep every completed step in a working state.
* Prefer readable and explicit Playwright tests.
* Prefer accessible locators such as `getByRole`, `getByLabel`, and `getByText`; use the app's existing `data-test` attributes via `getByTestId` when those are not unique or reliable.
* Avoid brittle CSS selectors and XPath.
* Use the configured `baseURL` and relative navigation such as `page.goto('/')`.
* Use Playwright's built-in capabilities before adding external libraries.
* Do not add dependencies unless they solve a demonstrated project need.
* Do not add artificial waits such as `page.waitForTimeout()`.
* Do not commit changes unless explicitly requested.

## Architecture Rules

Do not introduce abstractions prematurely. For the first tests in any new area:

* use flat spec files;
* use inline Playwright locators;
* do not introduce a Page Object, custom fixture, or API client;
* do not create helper functions for one-time interactions;
* do not create test data factories.

A Page Object, API client, fixture, helper, or shared configuration is introduced only after real duplication appears in at least two tests. Once it exists, follow `.claude/rules/playwright-architecture.md` and `.claude/rules/playwright-api.md`.

## Verification

Before considering a change complete, run the checks relevant to the modified files:

```bash
git diff --check
npm run typecheck
npx playwright test --list
npm test
git status
```

For a specific new test, run it on its own first, then the full suite:

```bash
npx playwright test tests/ui/home.spec.ts --project=chromium
```

Do not fix a failing test by adding retries, longer timeouts, or hardcoded waits. First inspect the page behavior, locator stability, navigation, and assertion.
