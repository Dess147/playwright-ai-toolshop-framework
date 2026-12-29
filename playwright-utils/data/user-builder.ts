import { randomUUID } from 'crypto';
import type { RegisterUserPayload } from '../api/users-api';
import type { NewCustomer } from '../pages/register-page';

/** A new, valid customer with a unique email and a generated password. Override any field per test. */
export function buildUser(overrides: Partial<RegisterUserPayload> = {}): RegisterUserPayload {
  return {
    first_name: 'Test',
    last_name: 'Customer',
    dob: '1990-01-01',
    phone: '5551234567',
    email: `toolshop+${Date.now()}-${randomUUID().slice(0, 8)}@example.com`,
    password: `Aa1!${randomUUID()}`,
    /* Matches the app's postcode lookup for US 10001: checkout rejects a city or state that differs from it. */
    address: { street: 'Sporer Views', house_number: '1', city: 'Gianniburgh', state: 'New Hampshire', country: 'US', postal_code: '10001' },
    ...overrides,
  };
}

/** A valid customer as the registration form takes it, with a unique email and a generated password. */
export function buildNewCustomer(overrides: Partial<NewCustomer> = {}): NewCustomer {
  const user = buildUser();
  return {
    firstName: user.first_name,
    lastName: user.last_name,
    dateOfBirth: user.dob,
    countryCode: user.address.country,
    postalCode: user.address.postal_code,
    houseNumber: user.address.house_number!,
    street: user.address.street,
    city: user.address.city,
    state: user.address.state,
    phone: user.phone,
    email: user.email,
    password: user.password,
    ...overrides,
  };
}
