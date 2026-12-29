import { test as base, expect } from '@playwright/test';
import { ApiManager } from './api-manager';
import { PageManager } from './page-manager';
import { buildUser } from '../data/user-builder';
import { seedBrowserSession } from '../helpers/browser-session';
import type { LoginResponse } from '../api/auth-api';
import type { Cart } from '../api/carts-api';
import type { Paginated, Product } from '../api/products-api';

type Fixtures = { api: ApiManager; pom: PageManager; customerWithCart: void; guestWithCart: void };

/** Creates a cart holding one in-stock product through the API. */
async function createCartWithProduct(api: ApiManager) {
  const products: Paginated<Product> = await (await api.productsApi.getProducts()).json();
  const product = products.data.find((candidate) => candidate.in_stock)!;
  const { id: cartId }: Cart = await (await api.cartsApi.createCart()).json();
  await api.cartsApi.addItem(cartId, product.id, 1);
  return cartId;
}

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new ApiManager(request));
  },
  pom: async ({ page }, use) => {
    await use(new PageManager(page));
  },
  /**
   * API-first setup for checkout tests: registers a new customer, fills a cart with one in-stock
   * product, and seeds the browser as that signed-in customer. Deletes the cart afterwards.
   */
  customerWithCart: async ({ api, page }, use) => {
    const user = buildUser();
    await api.usersApi.register(user);
    const { access_token }: LoginResponse = await (await api.authApi.login(user.email, user.password)).json();
    const cartId = await createCartWithProduct(api);
    await seedBrowserSession(page, { token: access_token, cartId, cartQuantity: 1 });
    await use();
    await api.cartsApi.deleteCart(cartId);
  },
  /** API-first setup for guest checkout: a cart with one in-stock product, and no signed-in user. */
  guestWithCart: async ({ api, page }, use) => {
    const cartId = await createCartWithProduct(api);
    await seedBrowserSession(page, { cartId, cartQuantity: 1 });
    await use();
    await api.cartsApi.deleteCart(cartId);
  },
});

export { expect };
