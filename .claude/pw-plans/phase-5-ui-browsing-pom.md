# Coverage Plan: Phase 5 — Guest/customer UI browsing with Page Objects

**Actor:** unauthenticated visitor (browsing, cart) and customer (login)
**Feature area:** product catalogue (search, sort, filter, details), cart, header navigation, login
**Primary goal:** Cover the main storefront flows through Page Objects, a `PageManager` and the `pom` fixture, replacing the duplicated inline locators in the flat UI specs.
**Suggested file:** `tests/ui/products.spec.ts`, `tests/ui/product-details.spec.ts`, `tests/ui/cart.spec.ts` (new); `home.spec.ts` and `login.spec.ts` (existing, migrated to `pom`)
**Existing related tests:** "User sees the shop header and navigation on the home page", "User sees a list of products on the home page", "Customer can log in with valid credentials"

## Status
Implemented in PRs #6, #7 and #8.

| Case | Priority | Status | Where |
| --- | --- | --- | --- |
| 1, 2 Home and login via pom | P0 | Done | `home.spec.ts`, `login.spec.ts` |
| 3 Search by name | P0 | Done | `products.spec.ts` |
| 4 Open product details | P0 | Done | `product-details.spec.ts` |
| 5 Add to cart | P0 | Done | `cart.spec.ts` |
| 6 Sort by price | P1 | Done | `products.spec.ts` |
| 7 Category filter | P1 | Done | `products.spec.ts` |
| 9 Quantity before adding | P1 | Done | `cart.spec.ts` |
| 10 Update quantity and remove | P1 | Done | `cart.spec.ts` |
| 14 No results | P1 | Done | `products.spec.ts` |
| 16 Account redirect when signed out | P1 | Done | `login.spec.ts` |
| 17 Unknown email error | P1 | Done | `login.spec.ts` |
| 8 Brand filter | P2 | Done | `products.spec.ts` |
| 11 Reset search | P2 | Done | `products.spec.ts` |
| 13 Paging | P2 | Done | `products.spec.ts` |
| 12 Search with spaces or case | P2 | Deferred (open question) | — |
| 15 Out-of-stock product | P2 | Deferred (open question) | — |

## Assumptions
- Source was read from GitHub (sprint5); `.reference/` is not cloned locally. The live site wins on any difference.
- Checkout (address, payment, order) is out of this phase: it needs an authenticated session (Phase 6 storageState) and creates orders on the shared app.
- Cart state is browser-local plus an API cart; each test starts from a fresh context, so no cleanup is needed for guest carts.
- Duplication already exists: `page.goto('/')` and `nav-sign-in` in both specs, and the product-card locator will repeat in search/sort/detail/cart specs. This justifies the POM now.
- Page objects follow `.claude/rules/playwright-architecture.md`: inline locators, no tiny methods, `expect*` methods for goal assertions.

## Infrastructure (done first, with the first tests that need it)
- `playwright-utils/pages/header-component.ts`, `home-page.ts`, `login-page.ts`, `account-page.ts`, `product-list-page.ts`, `product-detail-page.ts`, `cart-page.ts` — add each only when a test uses it.
- `playwright-utils/fixtures/page-manager.ts` (eager construction) and a `pom` fixture added to `playwright-utils/fixtures/index.ts` next to `api`.
- Migrate `home.spec.ts` and `login.spec.ts` to `pom` (behaviour unchanged).

## Test cases

### Happy path
1. **Customer can log in with valid credentials (via pom)** — migrate the existing test _(P0)_
   - Pre: customer credentials from env
   - Steps: open home, go to sign in, log in
   - Expect: account page, "My account" heading, sign-in link hidden
2. **User sees the shop header and a product list on the home page (via pom)** — migrate the two existing tests _(P0)_
3. **User can search for a product by name** — search term shows matching results _(P0)_
   - Steps: open home, search for a term taken from a product seen in the list (e.g. "Pliers")
   - Expect: "Searched for" caption shows the term; every shown card name contains it
4. **User can open a product's details from the list** — _(P0)_
   - Steps: click first product card, remember its name
   - Expect: URL `/product/<id>`; detail heading matches the card name; price and add-to-cart visible
5. **User can add a product to the cart and see it in the cart** — _(P0)_
   - Steps: open a product, add to cart, open the cart
   - Expect: header cart count is 1; cart row shows the product name, quantity 1, line price = unit price
6. **User can sort products by price** — _(P1)_
   - Steps: choose "Price (Low - High)", then "High - Low"
   - Expect: card prices are in ascending, then descending order
7. **User can filter products by category** — _(P1)_
   - Steps: tick a category (looked up by name)
   - Expect: result list changes and is non-empty; unticking restores the list
8. **User can filter products by brand** — _(P2)_

### Edge cases
9. **User can change quantity before adding to cart** — increase to 3 and add _(P1)_
   - Expect: cart shows quantity 3 and line price = 3 × unit price
10. **User can update quantity and remove a line in the cart** — _(P1)_
    - Expect: totals update; removing the only line shows an empty cart
11. **User can reset a search** — click reset (X) _(P2)_
    - Expect: caption gone, full list back
12. **Searching with leading/trailing spaces or different case still finds the product** — _(P2)_ ?
13. **User can page through results** — go to page 2 _(P2)_
    - Expect: URL/page indicator changes and cards differ from page 1; no exact counts asserted

### Negative cases
14. **User sees "no results" for a search with no matches** — random string _(P1)_
    - Expect: `no-results` message, zero cards
15. **User sees an out-of-stock marker and cannot add an out-of-stock product** — _(P2)_ ?
    - Needs a stable out-of-stock product; look it up by the marker, skip if none exists
16. **Visitor is redirected to login when opening the account page** — _(P1)_
    - Expect: URL is the login page
17. **Visitor sees an error for an unknown email at login** — random non-existent email (never a shared account) _(P1)_
    - Expect: "Invalid email or password" message, stays on login

## Out of scope
- Checkout, payment and order creation — needs storageState/test data (Phase 6) and writes shared data.
- Registration — creates users on the shared app; belongs with the Phase 6 user builder.
- Admin screens — separate phase.
- Wrong password for default/shared accounts — lockout risk.
- Sorting by CO2 and eco filter — feature-flagged, not reliably present.
- Exact product counts or totals of shared data.

## Open questions
- Is the scope above right, or should Phase 5 stay smaller (cases 1–5 only)?
- Case 12: does the live search trim and ignore case?
- Case 15: is there a stable out-of-stock product on the live site?
- Case 16: where does an unauthenticated `/account` visit land on the live site?

## Verification
- Per test: `npx playwright test <file> --project=chromium`, then all three browsers.
- Then `git diff --check`, `npm run typecheck`, `npx playwright test --list`, `npm test`, `git status`.

## Docs
- Update the Phase 5 status in `CLAUDE.md` (Completed list, Current phase, Project Structure `pages/`, fixtures) and `README.md` (Current Status, Test Suite table, Next → Phase 6).
