import { type Page, expect } from '@playwright/test';

export class CheckoutPage {
  constructor(private page: Page) {}

  async continueToPayment() {
    await this.page.getByTestId('proceed-2').click();
    await expect(this.page.getByTestId('house_number')).not.toHaveValue('');
    await expect(this.page.getByTestId('proceed-3')).toBeEnabled();
    await this.page.getByTestId('proceed-3').click();
    await expect(this.page.getByTestId('payment-method')).toBeVisible();
  }

  async continueAsGuest(guest: { email: string; firstName: string; lastName: string }) {
    await this.page.getByRole('tab', { name: 'Continue as Guest' }).click();
    await this.page.getByTestId('guest-email').fill(guest.email);
    await this.page.getByTestId('guest-first-name').fill(guest.firstName);
    await this.page.getByTestId('guest-last-name').fill(guest.lastName);
    await this.page.getByTestId('guest-submit').click();
    await this.page.getByTestId('proceed-2-guest').click();
    await expect(this.page.getByTestId('country')).toBeVisible();
  }

  /** Street, city and state are filled in by the app's postcode lookup, and the server checks them against it. */
  async enterAddressAndContinueToPayment(address: { countryCode: string; postalCode: string; houseNumber: string }) {
    const lookupResponse = this.page.waitForResponse((response) => response.url().includes('/postcode-lookup') && response.ok());
    await this.page.getByTestId('country').selectOption(address.countryCode);
    await this.page.getByTestId('postal_code').fill(address.postalCode);
    await this.page.getByTestId('house_number').fill(address.houseNumber);
    const lookup: { street: string; city: string; state: string } = await (await lookupResponse).json();
    await expect(this.page.getByTestId('street')).toHaveValue(lookup.street);
    await expect(this.page.getByTestId('city')).toHaveValue(lookup.city);
    await expect(this.page.getByTestId('state')).toHaveValue(lookup.state);
    await this.page.getByTestId('proceed-3').click();
    await expect(this.page.getByTestId('payment-method')).toBeVisible();
  }

  async payWithCashOnDelivery() {
    await this.page.getByTestId('payment-method').selectOption('cash-on-delivery');
    await this.confirmPayment();
  }

  async enterCreditCardDetails(card: { number: string; expirationDate: string; cvv: string; holderName: string }) {
    await this.page.getByTestId('payment-method').selectOption('credit-card');
    await this.page.getByTestId('credit_card_number').fill(card.number);
    await this.page.getByTestId('expiration_date').fill(card.expirationDate);
    await this.page.getByTestId('cvv').fill(card.cvv);
    await this.page.getByTestId('card_holder_name').fill(card.holderName);
  }

  async payWithCreditCard(card: { number: string; expirationDate: string; cvv: string; holderName: string }) {
    await this.enterCreditCardDetails(card);
    await this.confirmPayment();
  }

  private async confirmPayment() {
    await this.page.getByTestId('finish').click();
    await expect(this.page.getByTestId('payment-success-message')).toBeVisible();
    await this.page.getByTestId('finish').click();
    await expect(this.page.locator('#order-confirmation')).toBeVisible();
  }

  async expectOrderConfirmed() {
    await expect(this.page.locator('#order-confirmation')).toHaveText(/Thanks for your order! Your invoice number is \S+\./);
  }

  async expectPaymentBlocked(errorMessages: string[]) {
    for (const errorMessage of errorMessages) {
      await expect(this.page.getByText(errorMessage)).toBeVisible();
    }
    await expect(this.page.getByTestId('finish')).toBeDisabled();
  }
}
