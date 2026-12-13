import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { EncryptionService } from '../../core/services/encryption';

@Component({ selector: 'app-settings', standalone: false, templateUrl: './settings.html', styleUrl: './settings.scss' })
export class Settings implements OnInit {
  user: any = null;
  isLoadingUser = true;
  preferences = {
    dailyReminders: true,
    noteReminders: false,
    compactView: false,
  };

  constructor(private authService: AuthService, private encryptionService: EncryptionService) {}

  ngOnInit(): void {
    const cachedUser = this.authService.getCachedUser();
    if (cachedUser) {
      this.user = cachedUser;
      this.isLoadingUser = false;
    }

    this.authService.getCurrentUser().subscribe({
      next: (response: any) => {
        if (response?.success && response.user) {
          this.user = response.user;
        }
        this.isLoadingUser = false;
      },
      error: () => {
        this.isLoadingUser = false;
      },
      complete: () => {
        this.isLoadingUser = false;
      },
    });

    const saved = localStorage.getItem('digital-diary-preferences');
    if (saved) {
      try { this.preferences = { ...this.preferences, ...JSON.parse(saved) }; } catch {}
    }
  }

  savePreferences(): void {
    localStorage.setItem('digital-diary-preferences', JSON.stringify(this.preferences));
  }

  clearLocalPreferences(): void {
    localStorage.removeItem('digital-diary-preferences');
    this.preferences = { dailyReminders: true, noteReminders: false, compactView: false };
  }

  clearEncryptionKey(): void {
    this.encryptionService.clearKey();
  }
}
