# Coverage Plan: Phase 6 — Registration and checkout with API-first setup

**Actor:** unauthenticated visitor (registration, guest checkout) and customer (checkout)
**Feature area:** `/auth/register`, checkout wizard (`/checkout`: cart, sign-in, address, payment), plus the test infrastructure (storageState, per-role projects, data builders)
**Primary goal:** A visitor can register, and a customer can place an order, with state created through the API and only the step under test driven through the browser.
**Suggested files:** `tests/ui/register.spec.ts` (new), `tests/ui/customer/checkout.spec.ts` (new), `tests/setup/auth.setup.ts` (new), `tests/api/users.spec.ts` (new, optional)
**Existing related tests:** "Customer can log in with valid credentials", "User sees error for unknown email", signed-out `/account` redirect, cart add/update/remove (`cart.spec.ts`), `AuthApi.login`

## Status
Implemented on branch `phase-6-registration-checkout`.

| Case | Priority | Status | Where |
| --- | --- | --- | --- |
| 1 Register and log in | P0 | Done (login verified through the API: Cloudflare challenges the post-register page reload on CI) | `register.spec.ts` |
| 2 Cash on delivery | P0 | Done | `checkout.spec.ts` |
| 11 Empty registration form | P0 | Done | `register.spec.ts` |
| 20, 21 Auth setup and guest specs unaffected | P0 | Done | `auth.setup.ts`, `customer/account.spec.ts` |
| 3 Credit card | P1 | Done | `checkout.spec.ts` |
| 5 Guest checkout | P1 | Done | `checkout.spec.ts` |
| 12 Duplicate email | P1 | Done | `register.spec.ts` |
| 13 Weak password | P1 | Done (3 cases; short password not tested, see below) | `register.spec.ts` |
| 14 Under 18 | P1 | Done | `register.spec.ts` |
| 15 Invalid email, phone, postal code | P2 | Done | `register.spec.ts` |
| 16 Invalid card | P1 | Done (number, expiry, CVV) | `checkout.spec.ts` |
| 4 Other payment methods | P2 | Deferred | — |
| 6 Order visible in the account | P1 | Deferred | — |
| 7 Multi-product order | P1 | Deferred | — |
| 8, 9 Boundary age, unicode names | P2 | Deferred | — |
| 10 Prefilled address | P2 | Deferred | — |
| 17, 18 Address and guest email validation | P2 | Deferred | — |

App findings: a duplicate email returns HTTP 409 (not 422); an invalid card holder name disables Finish but shows no message; the short-password message says 6 characters while 8 are required.

## Assumptions
- Source read from GitHub sprint5 (no local `.reference/` clone). The live site wins on any difference.
- Registration form fields (`data-test`): `first-name`, `last-name`, `dob`, `country`, `postal_code`, `house_number`, `street`, `city`, `state`, `phone`, `email`, `password`; client rules: all required, phone digits only, password 8+ with mixed case, number, symbol, postal code format per country.
- API rules (`StoreCustomer`): user must be 18–75, email unique, password not in a leaked list, `POST /users/register`.
- Checkout steps use `proceed-2`, `proceed-3`, `finish`; payment methods: bank-transfer, cash-on-delivery, credit-card, buy-now-pay-later, gift-card. Guest checkout exists (`guest-email`, `guest-submit`).
- Orders and registered users cannot be deleted by a customer, so they accumulate on the shared app. Each test uses its own freshly registered user, never the shared default account, so orders do not pollute it.
- Carts are created through the API (`CartsApi`) and attached to the browser session only where the UI needs it; clean up carts a test creates.
- Per-role projects follow `.claude/rules/playwright-architecture.md`; the existing flat `tests/ui/*.spec.ts` stay in the unauthenticated `guest` project.

## Infrastructure (done with the first tests that need it)
- `tests/setup/auth.setup.ts` + `auth-setup`, `customer`, `admin` (admin only once an admin test exists), `guest` projects in `playwright.config.ts`; `.auth/` is already gitignored. The existing three browser projects must keep working.
- API clients: `UsersApi` (register), `CartsApi` (create cart, add item, delete), `InvoicesApi` (read order, only if a test needs it); wire into `ApiManager`.
- `playwright-utils/data/user-builder.ts`: unique email (`toolshop+<timestamp>-<random>@example.com`), generated valid password, valid DOB, address. Created only when registration and checkout both use it (two consumers).
- Page objects added only when used: `RegisterPage`, `CheckoutPage` (sign-in, address and payment steps as methods; strict page boundary per step), extend `HeaderComponent` and `AccountPage`.

## Test cases

### Happy path
1. **Visitor can register a new account and log in with it** — _(P0)_
   - Pre: unique user from the builder (not registered yet)
   - Steps: open register from the login page, fill every field, submit, then log in with the new credentials
   - Expect: redirected to login after register; login lands on `/account` showing "My account"
2. **Customer can pay by cash on delivery and see the order confirmed** — _(P0)_
   - Pre: user registered via API and logged in via storageState; cart with one product created via API
   - Steps: open cart, proceed through sign-in (already signed in), confirm the prefilled address, choose Cash on Delivery, finish
   - Expect: success message "Payment was successful"; after confirming, an order confirmation with an invoice number is shown
3. **Customer can pay by credit card** — _(P1)_
   - Pre: as case 2
   - Steps: choose Credit Card, enter a valid number, a future expiration date, CVV and holder name, finish
   - Expect: payment success message; order confirmation shown
4. **Customer can pay with the other methods (bank transfer, buy now pay later, gift card)** — _(P2)_
   - Pre/Steps: as case 3, one test per method, valid method-specific fields
   - Expect: payment success message
5. **Guest can check out without an account** — _(P1)_
   - Pre: cart created via API / UI add; no session
   - Steps: open cart, choose guest checkout with email and name, fill address and payment, finish
   - Expect: payment success message
6. **Customer sees their order in the account after checkout** — _(P1)_
   - Pre: as case 2, order placed through the API
   - Steps: open the account's invoices page
   - Expect: the new order appears in the list (assert on the order the test created, not on counts)

### Edge cases
7. **Customer checks out with several products and quantities** — _(P1)_
   - Pre: cart with two products, one with quantity 2, via API
   - Expect: cart totals match; order succeeds
8. **Visitor can register with a boundary-age date of birth** — _(P2)_
   - Steps: register with exactly 18 years old (and just under 75)
   - Expect: registration succeeds
9. **Registration accepts unicode and spaces in names** — _(P2, ?)_
   - Expect: succeeds; see open questions
10. **Logged-in customer's address is prefilled at checkout** — _(P2)_
    - Pre: user registered via API with a known address
    - Expect: address step shows the registered address

### Negative cases
11. **Visitor sees required-field errors when submitting an empty registration form** — _(P0)_
    - Expect: an error for each required field; stays on register
12. **Visitor sees an error when registering with an existing email** — _(P1)_
    - Pre: user registered via API
    - Expect: "A customer with this email address already exists."
13. **Visitor sees a password error for a weak password** — _(P1)_
    - Steps: try too short, no symbol, no number, no uppercase (one parametrized test)
    - Expect: password validation error, no registration
14. **Visitor sees an error for an under-18 date of birth** — _(P1)_
    - Expect: "Customer must be 18 years old." (server) or client date error
15. **Visitor sees an error for an invalid email, non-numeric phone, or wrong postal code format** — _(P2)_
    - Expect: matching field error
16. **Customer cannot finish checkout with invalid card details** — _(P1)_
    - Steps: past expiration date, bad card number format, missing CVV
    - Expect: field error shown; Finish stays disabled
17. **Customer cannot proceed past the address step with missing address fields** — _(P2)_
    - Expect: proceed button disabled
18. **Guest cannot proceed with an invalid or missing email** — _(P2)_
    - Expect: guest email validation error
19. **Signed-out visitor opening an account-only page is sent to login** — covered by existing `login.spec.ts` (no new case)

### Infrastructure checks (not product tests)
20. `auth.setup.ts` saves `.auth/customer.json` and a `customer`-project test starts signed in without UI login — _(P0)_
21. Existing guest specs still pass unchanged on all three browsers — _(P0)_

## Out of scope
- Wrong-password login for a default account: locks the shared account (3 failures), forbidden by safety rules.
- Deleting users or orders: no UI or API surface for customers; the shared app accumulates them.
- `POST /refresh`: rebuilds the whole database.
- Real payment failures (declined card): the app simulates payment; no reliable failing input known (see open questions).
- Postal-code lookup service behavior: external lookup, not stable on the hosted app.
- TOTP/2FA login and social login: need setup outside this project.
- Registration through admin: belongs to an admin phase.

## Open questions
- Do you want an `admin` project and setup now, or only `customer` until an admin test exists (recommended: customer only)?
- Should registered-user data builders live in one `user-builder.ts` now, or start inline in the registration spec and extract once checkout uses it?
- Case 9: should names with unicode/spaces be accepted? (`SubscriptSuperscriptRule` rejects some characters.)
- Is there a known failing payment input (for example a gift card or CVV value) to cover a declined payment? Otherwise case "payment failed" stays out.
- Are accumulated orders from our test users acceptable on the shared app, or should checkout tests be limited to the P0/P1 cases in CI?
