import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface CartItem {
  product_id: string;
  quantity: number;
}

export interface Cart {
  id: string;
  cart_items: CartItem[];
}

export class CartsApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiURL: string,
  ) {}

  async createCart(): Promise<APIResponse> {
    return this.request.post(`${this.apiURL}/carts`);
  }

  async addItem(cartId: string, productId: string, quantity: number): Promise<APIResponse> {
    return this.request.post(`${this.apiURL}/carts/${cartId}`, { data: { product_id: productId, quantity } });
  }

  async getCart(cartId: string): Promise<APIResponse> {
    return this.request.get(`${this.apiURL}/carts/${cartId}`);
  }

  async deleteCart(cartId: string): Promise<APIResponse> {
    return this.request.delete(`${this.apiURL}/carts/${cartId}`);
  }
}
