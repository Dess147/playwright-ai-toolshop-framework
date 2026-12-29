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

  test('Customer cannot finish checkout with invalid credit card details', async ({ pom }) => {
    await pom.checkoutPage.enterCreditCardDetails({ number: '1234', expirationDate: '01/2020', cvv: '12', holderName: 'Test Customer' });
    await pom.checkoutPage.expectPaymentBlocked(['Invalid card number format.', 'Expiration date must be in the future.', 'CVV must be 3 or 4 digits.']);
  });
});
