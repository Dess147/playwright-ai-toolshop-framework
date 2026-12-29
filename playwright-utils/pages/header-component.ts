import { type Page, expect } from '@playwright/test';

export class HeaderComponent {
  constructor(private page: Page) {}

  async openLogin() {
    await this.page.getByTestId('nav-sign-in').click();
    await expect(this.page).toHaveURL(/\/auth\/login$/);
  }

  async expectNavigationVisible() {
    await expect(this.page.getByTestId('nav-home')).toBeVisible();
    await expect(this.page.getByTestId('nav-contact')).toBeVisible();
    await expect(this.page.getByTestId('nav-sign-in')).toBeVisible();
  }

  async expectSignedIn() {
    await expect(this.page.getByTestId('nav-sign-in')).toBeHidden();
  }

  async openCart() {
    await this.page.getByTestId('nav-cart').click();
    await expect(this.page).toHaveURL(/\/checkout$/);
  }

  async expectCartQuantity(quantity: number) {
    await expect(this.page.getByTestId('cart-quantity')).toHaveText(String(quantity));
  }

  async openMyAccount() {
    await this.page.getByTestId('nav-menu').click();
    await this.page.getByTestId('nav-my-account').click();
    await expect(this.page).toHaveURL(/\/account$/);
  }
}
