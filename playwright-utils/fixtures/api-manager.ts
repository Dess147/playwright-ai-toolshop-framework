import type { APIRequestContext } from '@playwright/test';
import { AuthApi } from '../api/auth-api';
import { ProductsApi } from '../api/products-api';
import { StatusApi } from '../api/status-api';

/** Toolshop API. Override with API_URL to target another build (e.g. with-bugs or local Docker). */
const apiURL = process.env.API_URL || 'https://api.practicesoftwaretesting.com';

export class ApiManager {
  readonly authApi: AuthApi;
  readonly productsApi: ProductsApi;
  readonly statusApi: StatusApi;

  constructor(request: APIRequestContext) {
    this.authApi = new AuthApi(request, apiURL);
    this.productsApi = new ProductsApi(request, apiURL);
    this.statusApi = new StatusApi(request, apiURL);
  }
}
