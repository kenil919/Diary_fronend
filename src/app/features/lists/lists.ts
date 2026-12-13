import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Modal } from 'bootstrap';
import { ListItem, ListsService, PersonalList } from '../../core/services/lists';

@Component({ selector: 'app-lists', standalone: false, templateUrl: './lists.html', styleUrl: './lists.scss' })
export class Lists implements OnInit {
  lists: PersonalList[] = [];
  selectedList: PersonalList | null = null;
  isSaving = false;
  isEditMode = false;
  listData = { title: '', color: '#526fe8', items: [] as ListItem[] };
  newItemText = '';
  private modalInstances: { [key: string]: Modal } = {};

  constructor(private service: ListsService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadLists(); }

  async loadLists(): Promise<void> {
    try {
      const response = await firstValueFrom(this.service.getLists());
      this.lists = response.data || [];
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Failed to load lists:', error);
    }
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.selectedList = null;
    this.listData = { title: '', color: '#526fe8', items: [] };
    this.newItemText = '';
    this.openModal('listModal');
  }

  openEditModal(list: PersonalList): void {
    this.isEditMode = true;
    this.selectedList = list;
    this.listData = { title: list.title, color: list.color, items: list.items.map((item) => ({ ...item })) };
    this.newItemText = '';
    this.openModal('listModal');
  }

  openViewModal(list: PersonalList): void {
    this.selectedList = list;
    this.openModal('viewListModal');
  }

  openDeleteModal(list: PersonalList): void {
    this.selectedList = list;
    this.openModal('deleteListModal');
  }

  addItem(): void {
    const text = this.newItemText.trim();
    if (!text) return;
    this.listData.items.push({ text, completed: false });
    this.newItemText = '';
  }

  removeItem(index: number): void {
    this.listData.items.splice(index, 1);
  }

  async saveList(): Promise<void> {
    if (this.isSaving || !this.listData.title.trim()) return;
    this.isSaving = true;

    try {
      if (this.isEditMode && this.selectedList?._id) {
        const response = await firstValueFrom(this.service.updateList(this.selectedList._id, this.listData));
        if (response.data) this.lists = this.lists.map((list) => list._id === response.data._id ? response.data : list);
      } else {
        const response = await firstValueFrom(this.service.createList(this.listData));
        if (response.data) this.lists = [response.data, ...this.lists];
      }
      this.closeModal('listModal');
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Failed to save list:', error);
    } finally {
      this.isSaving = false;
    }
  }

  async toggleListItem(list: PersonalList, item: ListItem): Promise<void> {
    if (!list._id) return;
    item.completed = !item.completed;
    try {
      await firstValueFrom(this.service.updateList(list._id, { items: list.items, title: list.title, color: list.color }));
      this.cdr.detectChanges();
    } catch (error) {
      item.completed = !item.completed;
      console.error('Failed to update list item:', error);
    }
  }

  async confirmDeleteList(): Promise<void> {
    if (!this.selectedList?._id) return;
    try {
      await firstValueFrom(this.service.deleteList(this.selectedList._id));
      this.lists = this.lists.filter((list) => list._id !== this.selectedList?._id);
      this.selectedList = null;
      this.closeModal('deleteListModal');
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Failed to delete list:', error);
    }
  }

  completedCount(list: PersonalList): number { return list.items.filter((item) => item.completed).length; }

  openModal(id: string): void {
    const element = document.getElementById(id);
    if (!element) return;
    if (!this.modalInstances[id]) this.modalInstances[id] = new Modal(element, { backdrop: 'static' });
    this.modalInstances[id].show();
  }

  closeModal(id: string): void { this.modalInstances[id]?.hide(); }
}
