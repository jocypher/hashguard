import crypto from 'crypto';

export type SupportedAlgorithm = 'md5' | 'sha1' | 'sha256' | 'sha512';

export const SUPPORTED_ALGORITHMS: SupportedAlgorithm[] = ['md5', 'sha1', 'sha256', 'sha512'];

/**
 * Hash a raw string using the given algorithm.
 * Great for understanding how the same input always produces the same hash
 * (deterministic) — a core property exploited by blockchain.
 */
export function hashString(input: string, algorithm: SupportedAlgorithm): string {
  return crypto.createHash(algorithm).update(input, 'utf8').digest('hex');
}

/**
 * Hash all supported algorithms at once for a given input.
 * This is useful for comparing avalanche effect: changing one character
 * completely changes the output of every hash — the "avalanche effect".
 */
export function hashAllAlgorithms(input: string): Record<SupportedAlgorithm, string> {
  return {
    md5: hashString(input, 'md5'),
    sha1: hashString(input, 'sha1'),
    sha256: hashString(input, 'sha256'),
    sha512: hashString(input, 'sha512'),
  };
}

export function compareHashes(a: string, b: string): boolean {
  // Use timingSafeEqual to prevent timing attacks — important for security tools
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}
