import { test } from '@playwright/test';

export type ToolshopRole = 'customer' | 'admin';

const envNames: Record<ToolshopRole, { email: string; password: string }> = {
  customer: { email: 'TOOLSHOP_CUSTOMER_EMAIL', password: 'TOOLSHOP_CUSTOMER_PASSWORD' },
  admin: { email: 'TOOLSHOP_ADMIN_EMAIL', password: 'TOOLSHOP_ADMIN_PASSWORD' },
};

/**
 * Returns the credentials for a Toolshop role from environment variables.
 * Skips the calling test with a clear message when they are not set.
 */
export function getToolshopCredentials(role: ToolshopRole) {
  const names = envNames[role];
  const email = process.env[names.email];
  const password = process.env[names.password];

  test.skip(!email || !password, `${names.email} and ${names.password} must be set to run this test`);

  return { email: email!, password: password! };
}
