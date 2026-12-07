---
description: Conventions for Toolshop API clients and API-only tests - client layout, auth tokens, assertions, test data, and safety rules for the shared hosted API
paths: [tests/api/**, playwright-utils/api/**, playwright-utils/fixtures/**]
---

# Playwright API Rules

The Toolshop REST API is a Laravel app. Base URL comes from `API_URL` (default `https://api.practicesoftwaretesting.com`). Swagger: `https://api.practicesoftwaretesting.com/api/documentation`. Routes: `.reference/practice-software-testing/sprint5/API/routes/api.php`.

## Clients

- One class per API group in `playwright-utils/api/`, named after the route prefix: `AuthApi` (`/users/login`, `/users/me`, `/users/logout`), `UsersApi` (`/users/register`, ...), `ProductsApi`, `BrandsApi`, `CategoriesApi`, `CartsApi`, `FavoritesApi`, `InvoicesApi`, `PaymentApi`.
- Each client takes Playwright's `APIRequestContext` and is constructed by `ApiManager`, exposed through the `api` fixture. API tests use the `request`-based `api` fixture only — never `page`.
- Build URLs from `API_URL`, not hardcoded hosts, so the suite can target the with-bugs site or a local Docker build.
- Action methods send the request and return typed data or the `APIResponse`; `expect*` methods assert. Same split as Page Objects.
- Declare TypeScript interfaces for response bodies the tests read (`Product`, `Brand`, `Paginated<T>`). Type only the fields tests use.

## Auth

- `POST /users/login` with `{ email, password }` returns `{ access_token, token_type, expires_in }`. Send it as `Authorization: Bearer <token>`.
- Get credentials from `getToolshopCredentials(role)`; never hardcode them.
- **Lockout:** 3 failed logins lock an account (HTTP 423). Negative auth tests use a random non-existent email or a user registered in that test — never a shared default account.
- **Never call `POST /refresh`.** It rebuilds the whole database of the shared hosted app (throttled to once per 5 minutes). Token refresh is `GET /users/refresh`; prefer logging in again.

## Assertions

- Assert the status code first, then the fields the test cares about.
- For lists, assert shape and ranges (non-empty, every item has `id`, `name`, `price > 0`), not exact counts — the hosted data is shared and can change.
- For validation errors (HTTP 422), assert the field name and the message from the form request (e.g. `app/Http/Requests/Customer/StoreCustomer.php`).

## Test Data

- Never hardcode IDs. Product, brand and category IDs are ULIDs that change when data is reseeded; look them up by name (`GET /products/search?q=<name>`, `GET /brands`).
- Register fresh users with a unique email (`toolshop+<timestamp>-<random>@example.com`) and a generated password: at least 8 characters, mixed case, a number and a symbol, and not a known leaked password. Date of birth must make the user 18–75 years old.
- Anything a test creates (cart, favorite, brand, category, message) is removed by that test's cleanup through the API. Admin tests only change or delete data they created.

## Rate Limits

- `/reports/*` allows 60 requests a minute per user. Keep report tests few and serial.
- CI runs with 1 worker against the hosted API. Do not add retries or waits to hide 429 responses — reduce calls instead.
