import { Component } from '@angular/core';
import { EncryptionService } from '../../core/services/encryption';

@Component({
  selector: 'app-encryption-test',
  standalone: false,
  styleUrl: './encryption-test.scss',
  templateUrl: './encryption-test.html',
})
export class EncryptionTest {
  originalText = 'Today is my first encrypted diary entry.';

  encryptedText = '';
  decryptedText = '';

  status = '';

  constructor(
    private encryptionService: EncryptionService
  ) {}

  async testEncryption() {
    try {
      this.status = 'Encrypting...';

      // Temporary test values.
      // Replace these with your actual test credentials later.
      const password = 'TestPassword123!';
      const salt = crypto.getRandomValues(
        new Uint8Array(16)
      );

      const saltBase64 = btoa(
        String.fromCharCode(...salt)
      );

      // Generate encryption key
      const key = await this.encryptionService.deriveKey(
        password,
        saltBase64
      );

      // Encrypt diary text
      const encrypted = await this.encryptionService.encryptDiary(
        this.originalText,
        key
      );

      this.encryptedText = encrypted.encryptedPayload;

      // Decrypt diary text
      const decrypted = await this.encryptionService.decryptDiary(
        encrypted.encryptedPayload,
        encrypted.iv,
        key
      );

      this.decryptedText = decrypted;

      this.status = 'Encryption and decryption successful!';

      console.log('Original:', this.originalText);
      console.log('Encrypted:', encrypted);
      console.log('Decrypted:', decrypted);

    } catch (error) {
      console.error('Encryption error:', error);
      this.status = 'Encryption failed. Check console.';
    }
  }
}

