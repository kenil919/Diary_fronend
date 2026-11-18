import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EncryptionService {

  private readonly ITERATIONS = 310000;
  private readonly KEY_LENGTH = 256;

  // Convert ArrayBuffer to Base64
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);

    let binary = '';
    bytes.forEach(byte => binary += String.fromCharCode(byte));

    return btoa(binary);
  }

  // Convert Base64 to Uint8Array
  private base64ToArrayBuffer(base64: string): Uint8Array<ArrayBuffer> {
    const binary = atob(base64);

    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return bytes;
  }

  // Generate encryption key from password and salt
  async deriveKey(
    password: string,
    salt: string
  ): Promise<CryptoKey> {

    const encoder = new TextEncoder();

    const passwordKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: this.base64ToArrayBuffer(salt),
        iterations: this.ITERATIONS,
        hash: 'SHA-256'
      },
      passwordKey,
      {
        name: 'AES-GCM',
        length: this.KEY_LENGTH
      },
      false,
      ['encrypt', 'decrypt']
    );
  }

  // Encrypt diary content
  async encryptDiary(
    content: string,
    key: CryptoKey
  ): Promise<{ encryptedPayload: string; iv: string }> {

    const encoder = new TextEncoder();

    const iv = crypto.getRandomValues(
      new Uint8Array(12)
    );

    const encrypted = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      encoder.encode(content)
    );

    return {
      encryptedPayload: this.arrayBufferToBase64(encrypted),
      iv: this.arrayBufferToBase64(iv.buffer)
    };
  }

  // Decrypt diary content
  async decryptDiary(
    encryptedPayload: string,
    iv: string,
    key: CryptoKey
  ): Promise<string> {

    const decrypted = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: this.base64ToArrayBuffer(iv)
      },
      key,
      this.base64ToArrayBuffer(encryptedPayload)
    );

    const decoder = new TextDecoder();

    return decoder.decode(decrypted);
  }
}
