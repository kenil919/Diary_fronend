import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Modal } from 'bootstrap';
import { Note, NotesService } from '../../core/services/notes';

@Component({
  selector: 'app-notes',
  standalone: false,
  styleUrl: './notes.scss',
  templateUrl: './notes.html',
})
export class Notes implements OnInit {
  notes: Note[] = [];
  filteredNotes: Note[] = [];
  searchText = '';
  selectedCategory = 'All';
  categories = ['Personal', 'Work', 'Ideas', 'Important'];

  isLoading = false;
  isEditMode = false;
  isSaving = false;
  selectedNote: Note | null = null;
  noteData = {
    title: '',
    content: '',
    category: 'Personal',
  };

  private modalInstances: { [key: string]: Modal } = {};

  constructor(
    private notesService: NotesService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadNotes();
  }

  async loadNotes(): Promise<void> {
    this.isLoading = true;

    try {
      const response = await firstValueFrom(this.notesService.getNotes());
      this.notes = Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Failed to load notes:', error);
      this.notes = [];
    } finally {
      this.isLoading = false;
      this.applyFilters();
      this.cdr.detectChanges();
    }
  }

  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredNotes = this.notes
      .filter((note) => {
        const matchesCategory =
          this.selectedCategory === 'All' || note.category === this.selectedCategory;
        const matchesSearch =
          !search ||
          note.title.toLowerCase().includes(search) ||
          note.content.toLowerCase().includes(search);

        return matchesCategory && matchesSearch;
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.selectedNote = null;
    this.noteData = {
      title: '',
      content: '',
      category: 'Personal',
    };
    this.openModal('noteModal');
  }

  openEditModal(note: Note): void {
    this.isEditMode = true;
    this.selectedNote = note;
    this.noteData = {
      title: note.title,
      content: note.content,
      category: note.category,
    };
    this.openModal('noteModal');
  }

  async openViewModal(note: Note): Promise<void> {
    if (!note._id) {
      this.selectedNote = note;
      this.openModal('viewNoteModal');
      return;
    }

    try {
      const response = await firstValueFrom(this.notesService.getNoteById(note._id));
      this.selectedNote = !Array.isArray(response.data) ? response.data ?? note : note;
    } catch (error) {
      console.error('Failed to load note:', error);
      this.selectedNote = note;
    }

    this.openModal('viewNoteModal');
  }

  openDeleteModal(note: Note): void {
    this.selectedNote = note;
    this.openModal('deleteNoteModal');
  }

  async saveNote(): Promise<void> {
    if (this.isSaving || !this.noteData.title.trim() || !this.noteData.content.trim()) {
      return;
    }

    this.isSaving = true;

    try {
      if (this.isEditMode && this.selectedNote?._id) {
        const response = await firstValueFrom(
          this.notesService.updateNote(this.selectedNote._id, this.noteData),
        );
        const updatedNote = !Array.isArray(response.data) ? response.data : undefined;

        if (updatedNote) {
          this.notes = this.notes.map((note) =>
            note._id === updatedNote._id ? updatedNote : note,
          );
        } else {
          await this.loadNotes();
        }
      } else {
        const response = await firstValueFrom(this.notesService.createNote(this.noteData));
        const createdNote = !Array.isArray(response.data) ? response.data : undefined;

        if (createdNote) {
          this.notes = [createdNote, ...this.notes];
        } else {
          await this.loadNotes();
        }
      }

      this.closeModal('noteModal');
      this.applyFilters();
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Failed to save note:', error);
    } finally {
      this.isSaving = false;
      this.cdr.detectChanges();
    }
  }

  async confirmDeleteNote(): Promise<void> {
    if (!this.selectedNote?._id) return;

    try {
      await firstValueFrom(this.notesService.deleteNote(this.selectedNote._id));
      this.notes = this.notes.filter((note) => note._id !== this.selectedNote?._id);
      this.applyFilters();
      this.closeModal('deleteNoteModal');
      this.selectedNote = null;
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Failed to delete note:', error);
    }
  }

  openModal(modalId: string): void {
    const element = document.getElementById(modalId);
    if (!element) return;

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

  getCategoryCount(category: string): number {
    return category === 'All'
      ? this.notes.length
      : this.notes.filter((note) => note.category === category).length;
  }

  trackByNoteId(index: number, note: Note): string | number | undefined {
    return note._id ?? note.id;
  }
}
