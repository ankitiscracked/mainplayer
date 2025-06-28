import crypto from 'crypto'

const ALGORITHM = 'aes-256-gcm'
const IV_LENGTH = 16
const TAG_LENGTH = 16

function getEncryptionKey(): string {
  const key = process.env.ENCRYPTION_PRIVATE_KEY
  if (!key) {
    throw new Error('ENCRYPTION_PRIVATE_KEY environment variable is required')
  }
  return key
}

export function encrypt(text: string): string {
  const key = Buffer.from(getEncryptionKey(), 'hex')
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipherGCM(ALGORITHM, key, iv)
  cipher.setAAD(Buffer.from('gemini-api-key'))
  
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  
  const tag = cipher.getAuthTag()
  
  return iv.toString('hex') + ':' + tag.toString('hex') + ':' + encrypted
}

export function decrypt(encryptedText: string): string {
  const key = Buffer.from(getEncryptionKey(), 'hex')
  const parts = encryptedText.split(':')
  
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted text format')
  }
  
  const iv = Buffer.from(parts[0], 'hex')
  const tag = Buffer.from(parts[1], 'hex')
  const encrypted = parts[2]
  
  const decipher = crypto.createDecipherGCM(ALGORITHM, key, iv)
  decipher.setAuthTag(tag)
  decipher.setAAD(Buffer.from('gemini-api-key'))
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  
  return decrypted
}