import { test as base, expect } from '@playwright/test';
import { ApiManager } from './api-manager';
import { PageManager } from './page-manager';

type Fixtures = { api: ApiManager; pom: PageManager };

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new ApiManager(request));
  },
  pom: async ({ page }, use) => {
    await use(new PageManager(page));
  },
});

export { expect };
