import { test as base, expect } from '@playwright/test';
import { ApiManager } from './api-manager';

type Fixtures = { api: ApiManager };

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new ApiManager(request));
  },
});

export { expect };
