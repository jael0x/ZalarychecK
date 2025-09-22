
/**
* Convert string to Field element for circuit compatibility
* This converts a string to a bigint that can be used as a Noir Field
*/
export function stringToFieldNumber(str: string): string {
  // Convert string to bytes
  const bytes = new TextEncoder().encode(str);

  // Convert bytes to big integer (similar to how Noir handles strings)
  let result = 0n;
  for (let i = 0; i < Math.min(bytes.length, 31); i++) { // Limit to 31 bytes for field safety
    result = (result * 256n) + BigInt(bytes[i]);
  }

  // Return as string for Noir compatibility
  return result.toString();
}

/**
* Legacy function for backwards compatibility - converts to number
*/
export function stringToFieldNumberLegacy(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}
