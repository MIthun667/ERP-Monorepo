import bcrypt from 'bcrypt';

import { env } from '../config/env.js';

export const hashPassword = async (plainTextPassword: string): Promise<string> => {
  return bcrypt.hash(plainTextPassword, env.AUTH_BCRYPT_SALT_ROUNDS);
};

export const verifyPassword = async (
  plainTextPassword: string,
  passwordHash: string,
): Promise<boolean> => {
  return bcrypt.compare(plainTextPassword, passwordHash);
};
