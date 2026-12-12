const crypto = require('crypto');

const SCRYPT_PREFIX = 'scrypt$';

function hashPassword(plain) {
  const password = String(plain || '');
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${SCRYPT_PREFIX}${salt}$${derived}`;
}

function timingSafeCompareStrings(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a || '')).digest();
  const hashB = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Verifies password against either `scrypt$<salt>$<hash>` or legacy plaintext/sha256 string.
 * Returns { valid: boolean, needsRehash: boolean }.
 */
function verifyPassword(plain, stored) {
  if (!plain || !stored || typeof stored !== 'string') {
    return { valid: false, needsRehash: false };
  }

  if (stored.startsWith(SCRYPT_PREFIX)) {
    const parts = stored.split('$');
    if (parts.length !== 3) return { valid: false, needsRehash: false };
    const [, salt, storedHex] = parts;
    try {
      const derived = crypto.scryptSync(String(plain), salt, 64);
      const storedBuf = Buffer.from(storedHex, 'hex');
      if (derived.length !== storedBuf.length) {
        return { valid: false, needsRehash: false };
      }
      return {
        valid: crypto.timingSafeEqual(derived, storedBuf),
        needsRehash: false,
      };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  // Legacy plaintext (e.g. `monsakun123` from admin_guru_rows.csv)
  const validPlain = timingSafeCompareStrings(String(plain), stored);
  if (validPlain) {
    return { valid: true, needsRehash: true };
  }

  // Legacy unsalted sha256 fallback from v1 seed
  const legacySha = crypto.createHash('sha256').update(`monsakun:${plain}`).digest('hex');
  const validLegacySha = timingSafeCompareStrings(legacySha, stored);
  return { valid: validLegacySha, needsRehash: validLegacySha };
}

module.exports = {
  hashPassword,
  verifyPassword,
};
