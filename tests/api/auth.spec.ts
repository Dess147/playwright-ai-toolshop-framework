import { test, expect } from '../../playwright-utils/fixtures';
import { getToolshopCredentials } from '../../playwright-utils/helpers/credentials';
import type { LoginResponse } from '../../playwright-utils/api/auth-api';

test.describe('Auth API', () => {
  test('POST /users/login returns a bearer token for a valid customer', async ({ api }) => {
    const { email, password } = getToolshopCredentials('customer');

    const response = await api.authApi.login(email, password);

    expect(response.status()).toBe(200);
    const body: LoginResponse = await response.json();
    expect(body.token_type).toBe('bearer');
    expect(body.access_token).toEqual(expect.any(String));
    expect(body.expires_in).toBeGreaterThan(0);
  });

  test('POST /users/login rejects an unknown user', async ({ api }) => {
    const unknownEmail = `toolshop+${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;

    const response = await api.authApi.login(unknownEmail, 'Wrong-pass-123!');

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'Unauthorized' });
  });
});
