import { test } from '../../playwright-utils/fixtures';

test.describe('Cart', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test('User can add a product to the cart and see it in the cart', async ({ pom }) => {
    await pom.productListPage.openFirstInStockProduct();
    const { name, unitPrice } = await pom.productDetailPage.addToCart();
    await pom.headerComponent.expectCartQuantity(1);
    await pom.headerComponent.openCart();
    await pom.cartPage.expectProductInCart(name, 1, unitPrice);
  });
});
