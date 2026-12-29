import { type Page, expect } from '@playwright/test';

export interface NewCustomer {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  countryCode: string;
  postalCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  password: string;
}

export class RegisterPage {
  constructor(private page: Page) {}

  async registerCustomer(customer: NewCustomer) {
    await this.page.getByTestId('first-name').fill(customer.firstName);
    await this.page.getByTestId('last-name').fill(customer.lastName);
    await this.page.getByTestId('dob').fill(customer.dateOfBirth);
    await this.page.getByTestId('country').selectOption(customer.countryCode);
    await this.page.getByTestId('postal_code').fill(customer.postalCode);
    await this.page.getByTestId('house_number').fill(customer.houseNumber);
    await this.page.getByTestId('street').fill(customer.street);
    await this.page.getByTestId('city').fill(customer.city);
    await this.page.getByTestId('state').fill(customer.state);
    await this.page.getByTestId('phone').fill(customer.phone);
    await this.page.getByTestId('email').fill(customer.email);
    await this.page.getByTestId('password').fill(customer.password);
    await this.page.getByTestId('register-submit').click();
    await expect(this.page).toHaveURL(/\/auth\/login$/);
  }

  async submitEmptyForm() {
    await this.page.getByTestId('register-submit').click();
    await expect(this.page).toHaveURL(/\/auth\/register$/);
  }

  async expectRequiredFieldErrors(fieldTestIds: string[]) {
    for (const fieldTestId of fieldTestIds) {
      await expect(this.page.getByTestId(`${fieldTestId}-error`)).toBeVisible();
    }
  }
}
