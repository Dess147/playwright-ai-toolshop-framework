import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface Status {
  version: string;
  environment: string;
  app_name: string;
}

export class StatusApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiURL: string,
  ) {}

  async getStatus(): Promise<APIResponse> {
    return this.request.get(`${this.apiURL}/status`);
  }
}
