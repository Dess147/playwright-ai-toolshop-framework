import { test, expect } from '../../playwright-utils/fixtures';
import type { Status } from '../../playwright-utils/api/status-api';

test.describe('Status API', () => {
  test('GET /status reports the application is running', async ({ api }) => {
    const response = await api.statusApi.getStatus();

    expect(response.status()).toBe(200);
    const body: Status = await response.json();
    expect(body).toMatchObject({ app_name: 'Toolshop', version: expect.any(String) });
  });
});
