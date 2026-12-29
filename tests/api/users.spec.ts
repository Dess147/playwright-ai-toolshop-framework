import { test, expect } from '../../playwright-utils/fixtures';
import { buildUser } from '../../playwright-utils/data/user-builder';
import type { RegisteredUser } from '../../playwright-utils/api/users-api';

test.describe('Users API', () => {
  test('POST /users/register creates a customer who can log in', async ({ api }) => {
    const user = buildUser();

    const response = await api.usersApi.register(user);

    expect(response.status()).toBe(201);
    const body: RegisteredUser = await response.json();
    expect(body).toMatchObject({ id: expect.any(String), first_name: user.first_name, last_name: user.last_name, email: user.email });
    const loginResponse = await api.authApi.login(user.email, user.password);
    expect(loginResponse.status()).toBe(200);
  });

  test('POST /users/register rejects a duplicate email', async ({ api }) => {
    const payload = buildUser();
    expect((await api.usersApi.register(payload)).status()).toBe(201);

    const response = await api.usersApi.register(payload);

    expect(response.status()).toBe(409);
    expect(await response.json()).toMatchObject({ email: ['A customer with this email address already exists.'] });
  });
});
