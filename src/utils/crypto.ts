export async function hashPasscode(pin: string): Promise<string> {
  const normalized = pin.trim();
  const salt = 'aether-to-root-local-vault-v1';
  const payload = new TextEncoder().encode(`${salt}:${normalized}`);
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', payload);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal deterministic fallback if subtle crypto is unavailable
  let h = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    h ^= payload[i];
    h = Math.imul(h, 16777619);
  }
  return `fallback-${(h >>> 0).toString(16)}`;
}
