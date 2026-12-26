# Playwright AI Toolshop Framework

An AI-assisted test automation framework built with Playwright and TypeScript.

## Project Goal

This project shows how Playwright and AI-assisted development tools can be combined to build, maintain, review, and troubleshoot a modern test automation framework.

The Application Under Test is the **Practice Software Testing Toolshop** (sprint 5):

* UI: https://practicesoftwaretesting.com
* REST API: https://api.practicesoftwaretesting.com
* Swagger: https://api.practicesoftwaretesting.com/api/documentation
* Application source (reference only): https://github.com/testsmith-io/practice-software-testing

The application source is not part of this repository. This repository contains only the test framework, tests, configuration, and documentation.

## Technology Stack

* Playwright
* TypeScript
* GitHub Actions
* Claude Code

## Current Status

* Phase 1 — Playwright + TypeScript scaffold: configurable `BASE_URL`, `getByTestId` mapped to the app's `data-test` attribute, three browser projects, environment-based credentials.
* Phase 2 — Claude Code tooling: `CLAUDE.md`, rules in `.claude/rules/`, and `pw-*` skills in `.claude/skills/` for planning, writing, auditing, refactoring, and debugging tests.

* Phase 3 — smoke tests and minimal CI: home page, customer login, and `/status` and `/products` API checks as flat specs. GitHub Actions runs typecheck and the Chromium tests on pull requests and pushes to `main`.

* Phase 4 — API clients (`StatusApi`, `ProductsApi`, `AuthApi`), an `ApiManager` and the `api` fixture; API specs now use them.

* Phase 5 — UI coverage with Page Objects: a `PageManager` and the `pom` fixture, with page objects for home, login, account, header, product list, product details and cart. All UI specs use them and cover login (including an unknown email and the signed-out account redirect), search, no results, reset search, sorting, category and brand filters, paging, product details and the cart. Two low-priority cases (search with spaces/case, out-of-stock products) are deferred in `.claude/pw-plans/phase-5-ui-browsing-pom.md`.

Next (Phase 6): `storageState` auth reuse and test data builders, then checkout and registration. After that (Phase 7): CI hardening.

## Test Suite

| Area | Spec | Covers |
| --- | --- | --- |
| UI | `tests/ui/home.spec.ts` | Header, navigation and product list |
| UI | `tests/ui/login.spec.ts` | Customer login (skips without credentials), unknown-email error, signed-out `/account` redirect |
| UI | `tests/ui/products.spec.ts` | Search by name, no results, reset search, sort by price, category and brand filter, paging |
| UI | `tests/ui/product-details.spec.ts` | Open product details from the list |
| UI | `tests/ui/cart.spec.ts` | Add to cart, choose quantity, update quantity, remove |
| API | `tests/api/status.spec.ts` | `GET /status` |
| API | `tests/api/products.spec.ts` | `GET /products` shape and pagination |
| API | `tests/api/auth.spec.ts` | `POST /users/login` token for a customer (skips without credentials) and 401 for an unknown user |

Add `TOOLSHOP_CUSTOMER_EMAIL` and `TOOLSHOP_CUSTOMER_PASSWORD` as repository secrets so the login test runs in CI.

## Installation

```bash
git clone https://github.com/Dess147/playwright-ai-toolshop-framework.git
cd playwright-ai-toolshop-framework
npm ci
npm run install:browsers
```

## Configuration

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `BASE_URL` | Toolshop UI (default `https://practicesoftwaretesting.com`) |
| `API_URL` | Toolshop API (default `https://api.practicesoftwaretesting.com`) |
| `TOOLSHOP_CUSTOMER_EMAIL` / `TOOLSHOP_CUSTOMER_PASSWORD` | Customer test account |
| `TOOLSHOP_ADMIN_EMAIL` / `TOOLSHOP_ADMIN_PASSWORD` | Admin test account |

`.env` is gitignored and must never be committed. Tests that need credentials skip with a clear message when they are not set. In CI the same variables come from repository secrets.

**Account lockout:** the app locks an account after 3 failed logins. Negative login tests must never use the shared default accounts.

## Running Tests

```bash
npm test               # all tests, all browsers
npm run test:chromium  # Chromium only
npm run test:ui        # Playwright UI mode
npm run test:headed    # headed browsers
npm run test:debug     # debug mode
npm run typecheck      # TypeScript validation
npm run report         # open the last HTML report
```

## AI-Assisted Development

Claude Code is used for test planning, generation, auditing, debugging, and refactoring, guided by project-specific rules and skills in `.claude/`. AI-generated changes are reviewed and verified before they are accepted.

Some skills read the application source to choose locators and test cases. Clone it into the gitignored `.reference/` folder (it is licensed for reference only and is never committed):

```bash
git clone --depth 1 https://github.com/testsmith-io/practice-software-testing.git .reference/practice-software-testing
```

| Skill | Purpose |
| --- | --- |
| `pw-coverage-planner` | Plan positive, negative and edge cases for a feature |
| `pw-new-test` | Write a test from steps, reading the app source |
| `pw-new-test-cli` | Write a test by exploring the live site |
| `pw-test-audit` | Fresh-eyes review of new test changes |
| `pw-refactor-into-pom` | Move tests onto Page Objects |
| `pw-debug-test` / `pw-debug-live` / `pw-debug-actions` | Debug failures from a trace, a live session, or a CI run |
| `pw-pr-description` | Write a pull request description from the branch diff |
