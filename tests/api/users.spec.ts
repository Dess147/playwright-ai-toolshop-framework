import { randomUUID } from 'crypto';
import { test, expect } from '../../playwright-utils/fixtures';
import type { RegisteredUser } from '../../playwright-utils/api/users-api';

test.describe('Users API', () => {
  test('POST /users/register creates a customer who can log in', async ({ api }) => {
    const email = `toolshop+${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
    const password = `Aa1!${randomUUID()}`;

    const response = await api.usersApi.register({ first_name: 'Test', last_name: 'Visitor', dob: '1990-01-01', phone: '5551234567', email, password, address: { street: 'Main Street 1', city: 'New York', state: 'NY', country: 'US', postal_code: '10001' } });

    expect(response.status()).toBe(201);
    const body: RegisteredUser = await response.json();
    expect(body).toMatchObject({ id: expect.any(String), first_name: 'Test', last_name: 'Visitor', email });
    const loginResponse = await api.authApi.login(email, password);
    expect(loginResponse.status()).toBe(200);
  });

  test('POST /users/register rejects a duplicate email', async ({ api }) => {
    const email = `toolshop+${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
    const payload = { first_name: 'Test', last_name: 'Visitor', dob: '1990-01-01', phone: '5551234567', email, password: `Aa1!${randomUUID()}`, address: { street: 'Main Street 1', city: 'New York', state: 'NY', country: 'US', postal_code: '10001' } };
    expect((await api.usersApi.register(payload)).status()).toBe(201);

    const response = await api.usersApi.register(payload);

    expect(response.status()).toBe(409);
    expect(await response.json()).toMatchObject({ email: ['A customer with this email address already exists.'] });
  });
});
