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

  test('User can change the quantity before adding a product to the cart', async ({ pom }) => {
    await pom.productListPage.openFirstInStockProduct();
    const { name, unitPrice } = await pom.productDetailPage.addToCart(3);
    await pom.headerComponent.openCart();
    await pom.cartPage.expectProductInCart(name, 3, unitPrice);
  });

  test('User can update the quantity and remove a product in the cart', async ({ pom }) => {
    await pom.productListPage.openFirstInStockProduct();
    const { name, unitPrice } = await pom.productDetailPage.addToCart();
    await pom.headerComponent.openCart();
    await pom.cartPage.updateQuantity(name, 2);
    await pom.cartPage.expectProductInCart(name, 2, unitPrice);
    await pom.cartPage.removeProduct(name);
    await pom.cartPage.expectCartEmpty();
  });
});
