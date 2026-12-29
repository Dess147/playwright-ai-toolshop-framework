import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface RegisterUserPayload {
  first_name: string;
  last_name: string;
  dob: string;
  phone: string;
  email: string;
  password: string;
  address: {
    street: string;
    house_number?: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };
}

export interface RegisteredUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
}

export class UsersApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiURL: string,
  ) {}

  async register(payload: RegisterUserPayload): Promise<APIResponse> {
    return this.request.post(`${this.apiURL}/users/register`, { data: payload });
  }
}
