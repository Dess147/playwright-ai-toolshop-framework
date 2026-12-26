import { randomUUID } from 'crypto';
import { test } from '../../playwright-utils/fixtures';
import { getToolshopCredentials } from '../../playwright-utils/helpers/credentials';

test.describe('Customer login', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test('Customer can log in with valid credentials', async ({ pom }) => {
    const { email, password } = getToolshopCredentials('customer');
    await pom.headerComponent.openLogin();
    await pom.loginPage.loginWithCredentials(email, password);
    await pom.accountPage.expectMyAccountVisible();
    await pom.headerComponent.expectSignedIn();
  });
});

test.describe('Login access', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test('Visitor sees an error when logging in with an unknown email', async ({ pom }) => {
    await pom.headerComponent.openLogin();
    await pom.loginPage.submitCredentials(`unknown-${randomUUID()}@example.com`, 'Unknown-Pass-123!');
    await pom.loginPage.expectLoginError('Invalid email or password');
  });

  test('Visitor is redirected to the login page when opening the account page', async ({ pom }) => {
    await pom.accountPage.openWhileSignedOut();
    await pom.loginPage.expectLoginFormVisible();
  });
});
