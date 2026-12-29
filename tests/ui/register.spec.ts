import { test, expect } from '../../playwright-utils/fixtures';
import { buildNewCustomer, buildUser } from '../../playwright-utils/data/user-builder';

test.describe('Registration', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
    await pom.headerComponent.openLogin();
    await pom.loginPage.openRegister();
  });

  test('Visitor can register a new account that can then log in', async ({ api, pom }) => {
    const customer = buildNewCustomer();
    await pom.registerPage.registerCustomer(customer);
    // The app reloads the whole page after registering, and Cloudflare serves a bot challenge for that reload on CI runners,
    // so the new account is verified through the API. UI login is covered in login.spec.ts.
    const loginResponse = await api.authApi.login(customer.email, customer.password);
    expect(loginResponse.status()).toBe(200);
  });

  test('Visitor sees required-field errors when submitting an empty registration form', async ({ pom }) => {
    await pom.registerPage.submitEmptyForm();
    await pom.registerPage.expectRequiredFieldErrors(['first-name', 'last-name', 'dob', 'country', 'postal_code', 'house_number', 'street', 'city', 'state', 'phone', 'email', 'password']);
  });

  test('Visitor sees an error when registering with an email that already exists', async ({ api, pom }) => {
    const customer = buildNewCustomer();
    await api.usersApi.register(buildUser({ email: customer.email }));
    await pom.registerPage.submitInvalidRegistration(customer);
    await pom.registerPage.expectRegistrationError('A customer with this email address already exists.');
  });

  test('Visitor sees an error when registering under 18 years old', async ({ pom }) => {
    const seventeenYearsAgo = new Date();
    seventeenYearsAgo.setFullYear(seventeenYearsAgo.getFullYear() - 17);
    await pom.registerPage.submitInvalidRegistration(buildNewCustomer({ dateOfBirth: seventeenYearsAgo.toISOString().slice(0, 10) }));
    await pom.registerPage.expectRegistrationError('Customer must be 18 years old.');
  });

  test('Visitor sees format errors for an invalid email, phone and postal code', async ({ pom }) => {
    await pom.registerPage.submitInvalidRegistration(buildNewCustomer({ email: 'not-an-email', phone: '555-abc', postalCode: 'ABCDE' }));
    await pom.registerPage.expectFieldErrors({ email: 'Email format is invalid', phone: 'Only numbers are allowed.', postal_code: 'Please enter a valid postal code for the selected country.' });
  });

  for (const [weakness, password] of [['no uppercase letter', 'password1!'], ['no number', 'Password!!'], ['no symbol', 'Password123']]) {
    test(`Visitor sees a password error for a password with ${weakness}`, async ({ pom }) => {
      await pom.registerPage.submitInvalidRegistration(buildNewCustomer({ password }));
      await pom.registerPage.expectFieldErrors({ password: 'Password can not include invalid characters.' });
    });
  }
});
