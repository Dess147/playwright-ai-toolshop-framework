import { test } from '../../playwright-utils/fixtures';

test.describe('Checkout', () => {
  test.beforeEach(async ({ customerWithCart, pom }) => {
    await pom.homePage.open();
    await pom.headerComponent.openCart();
    await pom.cartPage.proceedToCheckout();
    await pom.checkoutPage.continueToPayment();
  });

  test('Customer can pay by cash on delivery and see the order confirmed', async ({ pom }) => {
    await pom.checkoutPage.payWithCashOnDelivery();
    await pom.checkoutPage.expectOrderConfirmed();
  });

  test('Customer can pay by credit card and see the order confirmed', async ({ pom }) => {
    const expirationYear = new Date().getFullYear() + 1;
    await pom.checkoutPage.payWithCreditCard({ number: '1111-2222-3333-4444', expirationDate: `12/${expirationYear}`, cvv: '123', holderName: 'Test Customer' });
    await pom.checkoutPage.expectOrderConfirmed();
  });
});
