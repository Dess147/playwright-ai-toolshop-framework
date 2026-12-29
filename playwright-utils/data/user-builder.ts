import { randomUUID } from 'crypto';
import type { RegisterUserPayload } from '../api/users-api';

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
