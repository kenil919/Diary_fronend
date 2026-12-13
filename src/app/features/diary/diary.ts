import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { DiaryService } from '../../core/services/diary';
import { AuthService } from '../../core/services/auth';
import { EncryptionService } from '../../core/services/encryption';
import { Modal } from 'bootstrap';

@Component({
  selector: 'app-diary',
  standalone: false,
  templateUrl: './diary.html',
  styleUrl: './diary.scss',
})
export class Diary implements OnInit, OnDestroy {
  isLoading: boolean = true;
  user: any;
  diaries: any[] = [];
  isEditMode: boolean = false;
  diaryData: any = {
    title: '',
    content: '',
  };
  isSaving: boolean = false;
  selectedDiary: any = null;

  private modalInstances: { [key: string]: Modal } = {};

  constructor(
    private diaryService: DiaryService,
    private encryptionService: EncryptionService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      // STEP 1: Get logged-in user
      const data = await firstValueFrom(this.authService.getCurrentUser());
      this.user = data.user;

      if (!this.user?._id) {
        this.router.navigate(['/login']);
        this.isLoading = false;
        return;
      }

      const restored = await this.encryptionService.restoreKeyForDevice(this.user._id);
      if (!restored) {
        console.log('restored is Failed');
        this.isLoading = false;
        await this.router.navigate(['/login']);
        return;
      }
      this.loadDiaries();
    } catch (error) {
      this.isLoading = false;
      console.error('Error fetching user data:', error);
      this.router.navigate(['/login']);
    }
  }

  async loadDiaries(): Promise<void> {
    this.isLoading = true;
    try {
      const response: any = await firstValueFrom(this.diaryService.getDiaryList());
      const entries = Array.isArray(response) ? response : response?.data;

      if (!Array.isArray(entries)) {
        throw new Error('Invalid diary API response');
      }

      // Decrypt all diary entries
      const decryptedDiaries = await Promise.all(
        entries.map(async (diary: any) => {
          try {
            const decrypted = await this.encryptionService.decryptObject<any>(
              diary.encryptedPayload,
              diary.iv,
            );

            return {
              ...diary,
              ...decrypted,
            };
          } catch (error) {
            console.error('Diary decryption failed:', diary._id, error);

            return {
              ...diary,
              title: 'Decryption Failed',
              content: 'Unable to decrypt diary content.',
            };
          }
        }),
      );

      // Update component data after all diaries are decrypted
      this.diaries = decryptedDiaries;
      console.log('Parent diaries updated:', this.diaries);
    } catch (error) {
      console.error('Failed to load diaries:', error);
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  // MODAL HANDLING
  openModal(modalId: string): void {
    const element = document.getElementById(modalId);

    if (!element) {
      console.error('Modal not found:', modalId);
      return;
    }

    if (!this.modalInstances[modalId]) {
      this.modalInstances[modalId] = new Modal(element, {
        backdrop: 'static',
        keyboard: true,
      });
    }
    this.modalInstances[modalId].show();
  }

  closeModal(modalId: string): void {
    this.modalInstances[modalId]?.hide();
  }

  // ADD DIARY
  openAddModal(): void {
    this.isEditMode = false;
    this.selectedDiary = null;
    this.diaryData = {
      title: '',
      content: '',
    };
    this.openModal('diaryModal');
  }

  // EDIT DIARY
  openEditModal(diary: any): void {
    this.selectedDiary = diary;
    this.isEditMode = true;
    this.diaryData = {
      title: diary.title,
      content: diary.content,
    };

    this.openModal('diaryModal');
  }

  async saveDiary() {
    if (this.isSaving) return;

    if ( !this.diaryData.title.trim() || !this.diaryData.content.trim()) {
      return;
    }

    this.isSaving = true;
    try {
      if (!this.encryptionService.isInitialized()) {

        console.error('Encryption key not initialized');
        return;

      }

      // Encrypt diary data
      const encrypted = await this.encryptionService.encryptObject( this.diaryData );
      const payload = { encryptedPayload: encrypted.encryptedPayload, iv: encrypted.iv, };

      if (this.isEditMode) {
        
        if (!this.selectedDiary?._id) {
          throw new Error('Diary ID not found');
        }

        await firstValueFrom(this.diaryService.updateDiary(this.selectedDiary._id, payload));
        console.log('Diary updated successfully');
      } else {

        await firstValueFrom(this.diaryService.createDiary(payload));
      }
      this.closeModal('diaryModal');
      await this.loadDiaries();
    } catch (error) {
      console.error('Failed to save diary:', error);
    } finally {
      this.isSaving = false;
    }
  }

  // DELETE DIARY
  openDeleteModal(diary: any): void {
    this.selectedDiary = diary;
    this.openModal('deleteDiaryModal');
  }

  async confirmDeleteDiary() {
    if (!this.selectedDiary?._id) return;

    try {
      await firstValueFrom(this.diaryService.deleteDiary(this.selectedDiary._id));
      this.diaries = this.diaries.filter(diary => diary._id !== this.selectedDiary._id);
      console.log('Diary deleted successfully');
      this.loadDiaries();
    } catch (error) {
      console.error('Failed to delete diary:', error);
    } finally {
      this.closeModal('deleteDiaryModal');
    }
  }

  // VIEW DIARY
  openViewModal(diary: any): void {
    this.selectedDiary = diary;
    this.isEditMode = false;
    this.diaryData = {
      title: diary.title,
      content: diary.content,
    };

    this.openModal('viewDiaryModal');
  }

  ngOnDestroy() {}
}
