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
