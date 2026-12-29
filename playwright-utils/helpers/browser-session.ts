import type { Page } from '@playwright/test';

/**
 * Seeds the browser with state created through the API, so a UI test starts
 * signed in and/or with a filled cart without clicking through it.
 * Must be called before the first `page.goto`.
 */
export async function seedBrowserSession(page: Page, session: { token?: string; cartId?: string; cartQuantity?: number }) {
  await page.addInitScript(({ token, cartId, cartQuantity }) => {
    if (token) localStorage.setItem('auth-token', token);
    if (cartId) sessionStorage.setItem('cart_id', cartId);
    if (cartQuantity) sessionStorage.setItem('cart_quantity', String(cartQuantity));
  }, session);
}
