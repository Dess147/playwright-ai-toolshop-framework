import { type Page, expect } from '@playwright/test';

export class AccountPage {
  constructor(private page: Page) {}

  async openWhileSignedOut() {
    await this.page.goto('/account');
    await expect(this.page).toHaveURL(/\/auth\/login$/);
  }

  async expectMyAccountVisible() {
    await expect(this.page.getByRole('heading', { level: 1, name: 'My account' })).toBeVisible();
  }
}
