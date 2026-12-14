import { test, expect } from '@playwright/test';

const apiURL = process.env.API_URL || 'https://api.practicesoftwaretesting.com';

test.describe('Status API', () => {
  test('GET /status reports the application is running', async ({ request }) => {
    const response = await request.get(`${apiURL}/status`);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ app_name: 'Toolshop', version: expect.any(String) });
  });
});
