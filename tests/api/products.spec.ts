import { test, expect } from '../../playwright-utils/fixtures';
import type { Paginated, Product } from '../../playwright-utils/api/products-api';

test.describe('Products API', () => {
  test('GET /products returns a paginated list of products', async ({ api }) => {
    const response = await api.productsApi.getProducts();

    expect(response.status()).toBe(200);
    const body: Paginated<Product> = await response.json();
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
