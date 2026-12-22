import { type Page, expect } from '@playwright/test';

export class AccountPage {
  constructor(private page: Page) {}

  async expectMyAccountVisible() {
    await expect(this.page.getByRole('heading', { level: 1, name: 'My account' })).toBeVisible();
  }
}
