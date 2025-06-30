import CryptoJS from "crypto-js";

function getEncryptionKey(): string {
  const key = process.env.ENCRYPTION_PRIVATE_KEY;
  if (!key) {
    throw new Error("ENCRYPTION_PRIVATE_KEY environment variable is required");
  }
  return key;
}

export function encrypt(text: string): string {
  const key = getEncryptionKey();
  const encrypted = CryptoJS.AES.encrypt(text, key).toString();
  return encrypted;
}

export function decrypt(encryptedText: string): string {
  const key = getEncryptionKey();
  const decrypted = CryptoJS.AES.decrypt(encryptedText, key);
  return decrypted.toString(CryptoJS.enc.Utf8);
}
