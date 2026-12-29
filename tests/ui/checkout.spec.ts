import { test } from '../../playwright-utils/fixtures';
import { buildUser } from '../../playwright-utils/data/user-builder';
import { seedBrowserSession } from '../../playwright-utils/helpers/browser-session';
import type { LoginResponse } from '../../playwright-utils/api/auth-api';
import type { Cart } from '../../playwright-utils/api/carts-api';
import type { Paginated, Product } from '../../playwright-utils/api/products-api';

test.describe('Checkout', () => {
  test('Customer can pay by cash on delivery and see the order confirmed', async ({ api, page, pom }) => {
    const user = buildUser();
    await api.usersApi.register(user);
    const { access_token }: LoginResponse = await (await api.authApi.login(user.email, user.password)).json();
    const products: Paginated<Product> = await (await api.productsApi.getProducts()).json();
    const product = products.data.find((candidate) => candidate.in_stock)!;
    const { id: cartId }: Cart = await (await api.cartsApi.createCart()).json();
    await api.cartsApi.addItem(cartId, product.id, 1);
    await seedBrowserSession(page, { token: access_token, cartId, cartQuantity: 1 });
    try {
      await pom.homePage.open();
      await pom.headerComponent.openCart();
      await pom.cartPage.proceedToCheckout();
      await pom.checkoutPage.continueToPayment();
      await pom.checkoutPage.payWithCashOnDelivery();
      await pom.checkoutPage.expectOrderConfirmed();
    } finally {
      await api.cartsApi.deleteCart(cartId);
    }
  });
});
