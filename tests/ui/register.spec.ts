import { randomUUID } from 'crypto';
import { test } from '../../playwright-utils/fixtures';

test.describe('Registration', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test('Visitor can register a new account and log in with it', async ({ pom }) => {
    const email = `toolshop+${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
    const password = `Aa1!${randomUUID()}`;
    await pom.headerComponent.openLogin();
    await pom.loginPage.openRegister();
    await pom.registerPage.registerCustomer({ firstName: 'Test', lastName: 'Visitor', dateOfBirth: '1990-01-01', countryCode: 'US', postalCode: '10001', houseNumber: '1', street: 'Main Street', city: 'New York', state: 'NY', phone: '5551234567', email, password });
    await pom.loginPage.expectLoginFormVisible();
    await pom.loginPage.loginWithCredentials(email, password);
    await pom.accountPage.expectMyAccountVisible();
    await pom.headerComponent.expectSignedIn();
  });

  test('Visitor sees required-field errors when submitting an empty registration form', async ({ pom }) => {
    await pom.headerComponent.openLogin();
    await pom.loginPage.openRegister();
    await pom.registerPage.submitEmptyForm();
    await pom.registerPage.expectRequiredFieldErrors(['first-name', 'last-name', 'dob', 'country', 'postal_code', 'house_number', 'street', 'city', 'state', 'phone', 'email', 'password']);
  });
});
