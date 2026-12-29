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

  async payWithCashOnDelivery() {
    await this.page.getByTestId('payment-method').selectOption('cash-on-delivery');
    await this.page.getByTestId('finish').click();
    await expect(this.page.getByTestId('payment-success-message')).toBeVisible();
    await this.page.getByTestId('finish').click();
    await expect(this.page.locator('#order-confirmation')).toBeVisible();
  }

  async expectOrderConfirmed() {
    await expect(this.page.locator('#order-confirmation')).toHaveText(/Thanks for your order! Your invoice number is \S+\./);
  }
}
