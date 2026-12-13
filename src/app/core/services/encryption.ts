
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class EncryptionService {

  // ==========================================
  // 1. ENCRYPTION CONFIGURATION
  // ==========================================

  private readonly ITERATIONS = 310000;
  private readonly DB_NAME = 'DigitalDiarySecurity';
  private readonly STORE_NAME = 'encryptionKeys';
  private readonly DB_VERSION = 1;

  // Encryption key stays in application memory.
  private encryptionKey: CryptoKey | null = null;


  // ==========================================
  // 2. BASE64 CONVERSION
  // ==========================================

  private toBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);

    let binary = '';
    const chunkSize = 8192;

    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(
        ...bytes.subarray(i, i + chunkSize)
      );
    }

    return btoa(binary);
  }


  private fromBase64(
    base64: string
  ): Uint8Array<ArrayBuffer> {

    if (!base64 || typeof base64 !== 'string') {
      throw new Error('Invalid Base64 data');
    }

    try {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);

      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      return bytes;

    } catch {
      throw new Error('Invalid Base64 data');
    }
  }


  // ==========================================
  // 3. GENERATE ENCRYPTION SALT
  // ==========================================

  generateSalt(): string {

    const salt = crypto.getRandomValues(
      new Uint8Array(16)
    );

    return this.toBase64(
      salt.buffer as ArrayBuffer
    );
  }


  // ==========================================
  // 4. CHECK ENCRYPTION STATUS
  // ==========================================

  isInitialized(): boolean {
    return this.encryptionKey !== null;
  }


  // ==========================================
  // 5. INITIALIZE ENCRYPTION
  // ==========================================

  async initialize(
    password: string,
    salt: string
  ): Promise<void> {

    if (!password) {
      throw new Error('Password is required');
    }

    if (!salt) {
      throw new Error('Encryption salt is required');
    }

    const encoder = new TextEncoder();

    // Import password for PBKDF2.
    const passwordKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    // Generate AES-256 encryption key.
    this.encryptionKey = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: this.fromBase64(salt),
        iterations: this.ITERATIONS,
        hash: 'SHA-256',
      },
      passwordKey,
      {
        name: 'AES-GCM',
        length: 256,
      },
      false,
      ['encrypt', 'decrypt']
    );
  }


  // ==========================================
  // 6. ENCRYPT STRING
  // ==========================================

  async encrypt(
    data: string
  ): Promise<{
    encryptedPayload: string;
    iv: string;
  }> {

    if (!this.encryptionKey) {
      throw new Error('Encryption key not initialized');
    }

    const iv = crypto.getRandomValues(
      new Uint8Array(12)
    );

    const encrypted = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv,
      },
      this.encryptionKey,
      new TextEncoder().encode(data)
    );

    return {
      encryptedPayload: this.toBase64(encrypted),
      iv: this.toBase64(iv.buffer as ArrayBuffer),
    };
  }


  // ==========================================
  // 7. ENCRYPT OBJECT
  // ==========================================

  async encryptObject<T>(
    data: T
  ): Promise<{
    encryptedPayload: string;
    iv: string;
  }> {

    const jsonData = JSON.stringify(data);

    if (jsonData === undefined) {
      throw new Error('Invalid object data');
    }

    return this.encrypt(jsonData);
  }


  // ==========================================
  // 8. DECRYPT STRING
  // ==========================================

  async decrypt(
    encryptedPayload: string,
    iv: string
  ): Promise<string> {

    if (!this.encryptionKey) {
      throw new Error('Encryption key not initialized');
    }

    const decrypted = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: this.fromBase64(iv),
      },
      this.encryptionKey,
      this.fromBase64(encryptedPayload)
    );

    return new TextDecoder().decode(decrypted);
  }


  // ==========================================
  // 9. DECRYPT OBJECT
  // ==========================================

  async decryptObject<T = any>(
    encryptedPayload: string,
    iv: string
  ): Promise<T> {

    const decryptedString = await this.decrypt(
      encryptedPayload,
      iv
    );

    return JSON.parse(decryptedString) as T;
  }


  // ==========================================
  // 10. OPEN INDEXEDDB
  // ==========================================

  private openKeyDB(): Promise<IDBDatabase> {

    return new Promise((resolve, reject) => {

      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is not supported'));
        return;
      }

      const request = indexedDB.open(
        this.DB_NAME,
        this.DB_VERSION
      );

      request.onupgradeneeded = () => {

        const db = request.result;

        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          db.createObjectStore(this.STORE_NAME);
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(
          request.error || new Error('Database opening failed')
        );
      };

      request.onblocked = () => {
        reject(new Error('IndexedDB upgrade is blocked'));
      };
    });
  }


  // ==========================================
  // 11. VALIDATE USER ID
  // ==========================================

  private validateUserId(userId: string): void {

    if (
      !userId ||
      typeof userId !== 'string' ||
      !userId.trim()
    ) {
      throw new Error('Invalid user ID');
    }
  }


  // ==========================================
  // 12. SAVE ENCRYPTION KEY IN INDEXEDDB
  // ==========================================

  async saveKeyForDevice(
    userId: string
  ): Promise<void> {

    this.validateUserId(userId);

    if (!this.encryptionKey) {
      throw new Error('Encryption key not initialized');
    }

    const db = await this.openKeyDB();

    return new Promise((resolve, reject) => {

      const transaction = db.transaction(
        this.STORE_NAME,
        'readwrite'
      );

      transaction.objectStore(this.STORE_NAME).put(
        this.encryptionKey!,
        userId
      );

      transaction.oncomplete = () => {
        db.close();
        resolve();
      };

      transaction.onerror = () => {
        db.close();
        reject(
          transaction.error ||
          new Error('Failed to save encryption key')
        );
      };

      transaction.onabort = () => {
        db.close();
        reject(
          transaction.error ||
          new Error('Saving encryption key was aborted')
        );
      };
    });
  }


  // ==========================================
  // 13. RESTORE KEY AFTER PAGE REFRESH
  // ==========================================

  async restoreKeyForDevice(
    userId: string
  ): Promise<boolean> {

    this.validateUserId(userId);

    // Already initialized? No need to restore again.
    if (this.isInitialized()) {
      return true;
    }

    const db = await this.openKeyDB();

    return new Promise((resolve, reject) => {

      const transaction = db.transaction(
        this.STORE_NAME,
        'readonly'
      );

      const request = transaction
        .objectStore(this.STORE_NAME)
        .get(userId);

      let restoredKey: CryptoKey | undefined;

      request.onsuccess = () => {
        restoredKey = request.result as
          CryptoKey | undefined;
      };

      transaction.oncomplete = () => {

        db.close();

        if (restoredKey) {
          this.encryptionKey = restoredKey;
          
          resolve(true);
        } else {
          resolve(false);
        }
      };

      transaction.onerror = () => {
        db.close();
        reject(
          transaction.error ||
          new Error('Failed to restore encryption key')
        );
      };

      transaction.onabort = () => {
        db.close();
        reject(
          transaction.error ||
          new Error('Key restoration was aborted')
        );
      };
    });
  }


  // ==========================================
  // 14. CLEAR KEY FROM APPLICATION MEMORY
  // ==========================================

  clearKey(): void {
    this.encryptionKey = null;
  }


  // ==========================================
  // 15. DELETE SAVED KEY FROM INDEXEDDB
  // ==========================================

  async clearDeviceKey(
    userId: string
  ): Promise<void> {

    this.validateUserId(userId);

    const db = await this.openKeyDB();

    return new Promise((resolve, reject) => {

      const transaction = db.transaction(
        this.STORE_NAME,
        'readwrite'
      );

      transaction.objectStore(this.STORE_NAME).delete(
        userId
      );

      transaction.oncomplete = () => {
        db.close();
        resolve();
      };

      transaction.onerror = () => {
        db.close();
        reject(
          transaction.error ||
          new Error('Failed to delete device key')
        );
      };

      transaction.onabort = () => {
        db.close();
        reject(
          transaction.error ||
          new Error('Key deletion was aborted')
        );
      };
    });
  }

}

// {
// 	"success": true,
// 	"message": "Diary entry created successfully",
// 	"data": {
// 		"user": "6b097b3eb596bea8b80816ee",
// 		"encryptedPayload": "JBQ4aWmMwYuPC/XnwAUEyimZYZcUPLlN4Uvx6lkuQgldJ/J9kmcph36rZNTUxpIGihg6jBOcPg==",
// 		"iv": "xzH4eWCXWPbmx1fj",
// 		"_id": "6b0c020b17784ab1ec4d61aa",
// 		"createdAt": "2026-11-29T10:44:27.774Z",
// 		"updatedAt": "2026-11-29T10:44:27.774Z",
// 		"__v": 0
// 	}
// }