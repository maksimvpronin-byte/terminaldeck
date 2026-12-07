import { createDecipheriv, pbkdf2 } from 'node:crypto'
import { promisify } from 'node:util'
import { wipe } from '../vault/crypto'

const deriveKey = promisify(pbkdf2)
const DEFAULT_MREMOTENG_PASSWORD = 'mR3m'

/** The AES-GCM payload from mRemoteNG's AeadCryptographyProvider. */
export async function readMRemoteNgPasswords(
  encrypted: ReadonlySet<string>,
  password: string,
  iterations: number,
  cancelled: () => boolean
): Promise<Map<string, string>> {
  const result = new Map<string, string>()
  // Bouncy Castle's Pkcs5PasswordToBytes takes the low byte of each UTF-16 code unit.
  const passwordBytes = Buffer.from(password || DEFAULT_MREMOTENG_PASSWORD, 'latin1')
  try {
    for (const value of encrypted) {
      if (cancelled()) break
      const base64 = value.replace(/\s/g, '')
      if (!/^[\dA-Za-z+/]+={0,2}$/.test(base64) || base64.length % 4 !== 0)
        throw new Error('Invalid mRemoteNG password payload')
      const bytes = Buffer.from(base64, 'base64')
      if (bytes.length < 48) throw new Error('Invalid mRemoteNG password payload')
      const salt = bytes.subarray(0, 16)
      const iv = bytes.subarray(16, 32)
      const ciphertext = bytes.subarray(32, -16)
      const tag = bytes.subarray(-16)
      const key = await deriveKey(passwordBytes, salt, iterations, 32, 'sha1')
      try {
        const decipher = createDecipheriv('aes-256-gcm', key, iv, { authTagLength: 16 })
        decipher.setAAD(salt)
        decipher.setAuthTag(tag)
        const plaintext = decipher.update(ciphertext)
        try {
          // The GCM tag must verify before any plaintext is used.
          decipher.final()
          result.set(
            value,
            new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(plaintext)
          )
        } finally {
          wipe(plaintext)
        }
      } finally {
        wipe(key)
      }
    }
    return result
  } finally {
    wipe(passwordBytes)
  }
}
