'use server';

import { createHash } from 'crypto';

/**
 * Generates a SHA-256 hash for the given data.
 * @param data The string data to hash.
 * @returns A promise that resolves to the hex-encoded SHA-256 hash.
 */
export async function generateSha256Hash(data: string): Promise<string> {
  const hash = createHash('sha256');
  hash.update(data);
  return hash.digest('hex');
}
