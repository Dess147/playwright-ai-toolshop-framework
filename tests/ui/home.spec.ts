import { test } from '../../playwright-utils/fixtures';

test.describe('Home page', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test('User sees the shop header and navigation on the home page', async ({ pom }) => {
    await pom.homePage.expectShopTitleVisible();
    await pom.headerComponent.expectNavigationVisible();
  });

  test('User sees a list of products on the home page', async ({ pom }) => {
    await pom.homePage.expectProductsListed();
  });
});
