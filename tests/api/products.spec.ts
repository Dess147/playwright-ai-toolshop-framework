import { test, expect } from '@playwright/test';

const apiURL = process.env.API_URL || 'https://api.practicesoftwaretesting.com';

test.describe('Products API', () => {
  test('GET /products returns a paginated list of products', async ({ request }) => {
    const response = await request.get(`${apiURL}/products`);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.current_page).toBe(1);
    expect(body.total).toBeGreaterThan(0);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.length).toBeLessThanOrEqual(body.per_page);
    for (const product of body.data) {
      expect(product).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        price: expect.any(Number),
      });
      expect(product.price).toBeGreaterThan(0);
    }
  });
});
