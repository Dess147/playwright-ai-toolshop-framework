import { test, expect } from '../../playwright-utils/fixtures';
import type { Paginated, Product } from '../../playwright-utils/api/products-api';
import type { Cart } from '../../playwright-utils/api/carts-api';

test.describe('Carts API', () => {
  test('A cart can be created, filled with a product and deleted', async ({ api }) => {
    const productsBody: Paginated<Product> = await (await api.productsApi.getProducts()).json();
    const product = productsBody.data[0];

    const createResponse = await api.cartsApi.createCart();
    expect(createResponse.status()).toBe(201);
    const { id: cartId }: Cart = await createResponse.json();

    try {
      const addResponse = await api.cartsApi.addItem(cartId, product.id, 2);
      expect(addResponse.status()).toBe(200);
      const cartResponse = await api.cartsApi.getCart(cartId);
      expect(cartResponse.status()).toBe(200);
      const cart: Cart = await cartResponse.json();
      expect(cart.cart_items).toEqual([expect.objectContaining({ product_id: product.id, quantity: 2 })]);
    } finally {
      const deleteResponse = await api.cartsApi.deleteCart(cartId);
      expect(deleteResponse.status()).toBe(204);
    }
  });
});
