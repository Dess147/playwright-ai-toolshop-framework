import { test } from '../../../playwright-utils/fixtures';

test.describe('Customer session', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test('Customer is already signed in and can open the account page', async ({ pom }) => {
    await pom.headerComponent.expectSignedIn();
    await pom.headerComponent.openMyAccount();
    await pom.accountPage.expectMyAccountVisible();
  });
});
