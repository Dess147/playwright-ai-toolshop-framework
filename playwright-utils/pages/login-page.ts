import { type Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async submitCredentials(email: string, password: string) {
    await expect(this.page.getByRole('heading', { level: 3, name: 'Login' })).toBeVisible();
    await this.page.getByLabel('Email address *').fill(email);
    await this.page.getByLabel('Password *').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }

  async loginWithCredentials(email: string, password: string) {
    await this.submitCredentials(email, password);
    await expect(this.page).toHaveURL(/\/account$/);
  }

  async openRegister() {
    await this.page.getByTestId('register-link').click();
    await expect(this.page).toHaveURL(/\/auth\/register$/);
  }

  async expectLoginError(message: string) {
    await expect(this.page.getByTestId('login-error')).toContainText(message);
    await expect(this.page).toHaveURL(/\/auth\/login$/);
  }

  async expectLoginFormVisible() {
    await expect(this.page.getByRole('heading', { level: 3, name: 'Login' })).toBeVisible();
  }
}
