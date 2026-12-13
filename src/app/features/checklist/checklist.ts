import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Modal } from 'bootstrap';
import {
  ChecklistService,
  ChecklistTask,
} from '../../core/services/checklist';

@Component({
  selector: 'app-checklist',
  standalone: false,
  styleUrl: './checklist.scss',
  templateUrl: './checklist.html',
})
export class Checklist implements OnInit {
  tasks: ChecklistTask[] = [];
  filteredTasks: ChecklistTask[] = [];
  searchText = '';
  activeFilter = 'All';
  isLoading = false;
  isSaving = false;
  isEditMode = false;
  selectedTask: ChecklistTask | null = null;

  taskData: Partial<ChecklistTask> = {
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: null,
  };

  private modalInstances: { [key: string]: Modal } = {};

  constructor(
    private checklistService: ChecklistService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  async loadTasks(): Promise<void> {
    this.isLoading = true;

    try {
      const response = await firstValueFrom(this.checklistService.getChecklists());
      this.tasks = Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Failed to load checklist:', error);
      this.tasks = [];
    } finally {
      this.isLoading = false;
      this.applyFilters();
      this.cdr.detectChanges();
    }
  }

  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredTasks = this.tasks.filter((task) => {
      const matchesFilter =
        this.activeFilter === 'All' ||
        (this.activeFilter === 'Pending' && !task.completed) ||
        (this.activeFilter === 'Completed' && task.completed);

      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.description?.toLowerCase().includes(search);

      return matchesFilter && matchesSearch;
    });
  }

  get completedCount(): number {
    return this.tasks.filter((task) => task.completed).length;
  }

  get pendingCount(): number {
    return this.tasks.length - this.completedCount;
  }

  get progressPercent(): number {
    return this.tasks.length
      ? Math.round((this.completedCount / this.tasks.length) * 100)
      : 0;
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.selectedTask = null;
    this.taskData = {
      title: '',
      description: '',
      priority: 'Medium',
      dueDate: null,
    };
    this.openModal('taskModal');
  }

  openEditModal(task: ChecklistTask): void {
    this.isEditMode = true;
    this.selectedTask = task;
    this.taskData = {
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.substring(0, 10) : null,
    };
    this.openModal('taskModal');
  }

  openDeleteModal(task: ChecklistTask): void {
    this.selectedTask = task;
    this.openModal('deleteTaskModal');
  }

  async saveTask(): Promise<void> {
    if (
      this.isSaving ||
      !this.taskData.title?.trim()
    ) {
      return;
    }

    this.isSaving = true;

    try {
      if (this.isEditMode && this.selectedTask?._id) {
        const response = await firstValueFrom(
          this.checklistService.updateChecklist(this.selectedTask._id, this.taskData),
        );
        const updatedTask = !Array.isArray(response.data) ? response.data : undefined;

        if (updatedTask) {
          this.tasks = this.tasks.map((task) =>
            task._id === updatedTask._id ? updatedTask : task,
          );
        }
      } else {
        const response = await firstValueFrom(
          this.checklistService.createChecklist(this.taskData),
        );
        const createdTask = !Array.isArray(response.data) ? response.data : undefined;

        if (createdTask) {
          this.tasks = [createdTask, ...this.tasks];
        }
      }

      this.closeModal('taskModal');
      this.applyFilters();
    } catch (error) {
      console.error('Failed to save task:', error);
    } finally {
      this.isSaving = false;
      this.cdr.detectChanges();
    }
  }

  async toggleTask(task: ChecklistTask): Promise<void> {
    if (!task._id) return;

    try {
      const response = await firstValueFrom(
        this.checklistService.toggleChecklist(task._id),
      );
      const updatedTask = !Array.isArray(response.data) ? response.data : undefined;

      if (updatedTask) {
        this.tasks = this.tasks.map((item) =>
          item._id === updatedTask._id ? updatedTask : item,
        );
      }

      this.applyFilters();
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  }

  async confirmDeleteTask(): Promise<void> {
    if (!this.selectedTask?._id) return;

    try {
      await firstValueFrom(
        this.checklistService.deleteChecklist(this.selectedTask._id),
      );
      this.tasks = this.tasks.filter((task) => task._id !== this.selectedTask?._id);
      this.selectedTask = null;
      this.applyFilters();
      this.closeModal('deleteTaskModal');
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Failed to delete task:', error);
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
}
