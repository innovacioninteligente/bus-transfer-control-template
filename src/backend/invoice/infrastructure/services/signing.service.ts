import type { SigningService } from '@/backend/invoice/domain/ports';

/**
 * Placeholder implementation of the SigningService.
 * In a real application, this service would interact with a secure key management
 * system (like Google Cloud KMS, Azure Key Vault, or a hardware security module)
 * to sign the data hash with a private key.
 *
 * NOTE: With the Verifacti integration, this service is no longer used for invoice CREATION,
 * as Verifacti handles the signing process. It might still be used for other internal purposes.
 */
export class PlaceholderSigningService implements SigningService {
  /**
   * Simulates signing a data hash.
   * @param data The data hash to be signed.
   * @returns A promise that resolves to a placeholder signature string.
   */
  async sign(data: string): Promise<string> {
    console.log(`[PlaceholderSigningService] Signing hash: ${data}`);
    // This is a placeholder. A real implementation would involve an async call to a KMS.
    const signature = `signed(${data})`;
    console.log(`[PlaceholderSigningService] Generated signature: ${signature}`);
    return Promise.resolve(signature);
  }
}
