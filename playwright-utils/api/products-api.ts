import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface Product {
  id: string;
  name: string;
  price: number;
  in_stock: boolean;
}

export interface Paginated<T> {
  current_page: number;
  per_page: number;
  total: number;
  data: T[];
}

export class ProductsApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiURL: string,
  ) {}

  async getProducts(): Promise<APIResponse> {
    return this.request.get(`${this.apiURL}/products`);
  }
}
