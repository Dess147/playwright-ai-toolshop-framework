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

It is the sister project of [playwright-ai-framework](https://github.com/Dess147/playwright-ai-framework), which targets the Conduit app.

## Technology Stack

* Playwright
* TypeScript
* GitHub Actions
* Claude Code

## Current Status

* Phase 1 — Playwright + TypeScript scaffold: configurable `BASE_URL`, `getByTestId` mapped to the app's `data-test` attribute, three browser projects, environment-based credentials.
* Phase 2 — Claude Code tooling: `CLAUDE.md`, rules in `.claude/rules/`, and `pw-*` skills in `.claude/skills/` adapted from playwright-ai-framework.

Next: the first UI and API smoke tests, then CI.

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
