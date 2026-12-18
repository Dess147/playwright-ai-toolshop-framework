import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export class AuthApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiURL: string,
  ) {}

  async login(email: string, password: string): Promise<APIResponse> {
    return this.request.post(`${this.apiURL}/users/login`, { data: { email, password } });
  }
}
