// Fixed TOTP secret for this demo — add this to Google Authenticator once
export const TOTP_SECRET = 'JBSWY3DPEHPK3PXP'
export const TOTP_ISSUER = 'Binance'
export const TOTP_ACCOUNT = 'sjammel1234@gmail.com'
export const TOTP_URI = `otpauth://totp/${encodeURIComponent(TOTP_ISSUER)}:${encodeURIComponent(TOTP_ACCOUNT)}?secret=${TOTP_SECRET}&issuer=${encodeURIComponent(TOTP_ISSUER)}&algorithm=SHA1&digits=6&period=30`

function base32Decode(str: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const cleaned = str.toUpperCase().replace(/=+$/, '')
  let bits = 0
  let value = 0
  const output: number[] = []
  for (const char of cleaned) {
    const idx = alphabet.indexOf(char)
    if (idx === -1) continue
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return new Uint8Array(output)
}

async function generateCode(secret: string, counter: number): Promise<string> {
  const keyBytes = base32Decode(secret).buffer as ArrayBuffer
  const counterBytes = new Uint8Array(new ArrayBuffer(8))
  const view = new DataView(counterBytes.buffer)
  view.setUint32(4, Math.floor(counter), false)

  const cryptoKey = await crypto.subtle.importKey(
    'raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, counterBytes)
  const hash = new Uint8Array(sig)

  const offset = hash[hash.length - 1] & 0x0f
  const code =
    ((hash[offset] & 0x7f) << 24) |
    ((hash[offset + 1] & 0xff) << 16) |
    ((hash[offset + 2] & 0xff) << 8) |
    (hash[offset + 3] & 0xff)

  return (code % 1_000_000).toString().padStart(6, '0')
}

/** Verify a 6-digit TOTP token (allows ±1 time step for clock skew) */
export async function verifyTOTP(token: string): Promise<boolean> {
  if (!/^\d{6}$/.test(token)) return false
  const counter = Date.now() / 1000 / 30
  for (const delta of [-1, 0, 1]) {
    const code = await generateCode(TOTP_SECRET, Math.floor(counter) + delta)
    if (code === token) return true
  }
  return false
}
