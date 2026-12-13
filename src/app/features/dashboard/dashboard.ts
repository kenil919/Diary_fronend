import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { SharedModule } from '../../shared/shared-module';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { ChecklistService } from '../../core/services/checklist';
import { NotesService } from '../../core/services/notes';

interface DashboardTask {
  id: number | string;
  title: string;
  completed: boolean;
}

interface DashboardNote {
  title: string;
  category: string;
  date: Date;
  icon: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: false,
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit, OnDestroy {

  @ViewChild(Sidebar)
  sidebar!: Sidebar;

  userName = 'User';
  today = new Date();

  tasks: DashboardTask[] = [];
  notes: DashboardNote[] = [];
  isLoadingDashboard = true;
  private navigationSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private router: Router,
    private checklistService: ChecklistService,
    private notesService: NotesService,
    private cdr: ChangeDetectorRef,
  ){}

  ngOnInit(): void {
    const cachedUser = this.authService.getCachedUser();
    if (cachedUser?.name) this.userName = cachedUser.name;

    this.loadUser();
    this.loadDashboardData();

    this.navigationSubscription = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    ).subscribe((event) => {
      if (event.urlAfterRedirects === '/dashboard') {
        this.loadUser();
        this.loadDashboardData();
      }
    });
  }

  ngOnDestroy(): void {
    this.navigationSubscription?.unsubscribe();
  }

  loadUser(): void {
    this.authService.getCurrentUser().subscribe({
      next: (response) => {
        if (response.success && response.user) {
          this.userName = response.user.name;
        }
      },
      error: () => {
        this.router.navigate(['/login']);
      }
    });
  }

  loadDashboardData(): void {
    this.isLoadingDashboard = true;

    this.checklistService.getChecklists().subscribe({
      next: (response) => {
        const tasks = Array.isArray(response.data) ? response.data : [];
        this.tasks = tasks.map((task: any) => ({
          id: task._id,
          title: task.title,
          completed: task.completed,
        }));
        this.cdr.detectChanges();
      },
      error: () => {
        this.tasks = [];
        this.cdr.detectChanges();
      },
    });

    this.notesService.getNotes().subscribe({
      next: (response) => {
        const notes = Array.isArray(response.data) ? response.data : [];
        this.notes = notes.slice(0, 5).map((note: any) => ({
          title: note.title,
          category: note.category,
          date: new Date(note.updatedAt),
          icon: 'bi-sticky',
        }));
        this.isLoadingDashboard = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.notes = [];
        this.isLoadingDashboard = false;
        this.cdr.detectChanges();
      },
    });
  }

  get completedTasks(): number {
    return this.tasks.filter(task => task.completed).length;
  }

  get pendingTasks(): number {
    return this.tasks.length - this.completedTasks;
  }

  toggleTask(task: DashboardTask): void {
    if (typeof task.id !== 'string') {
      task.completed = !task.completed;
      return;
    }

    this.checklistService.toggleChecklist(task.id).subscribe({
      next: (response: any) => {
        if (response.data) task.completed = response.data.completed;
        this.loadDashboardData();
        this.cdr.detectChanges();
      },
      error: () => {},
    });
  }

  addTask(): void {
    const title = prompt('Enter your new task:');

    if (title?.trim()) {
      this.checklistService.createChecklist({ title: title.trim(), completed: false }).subscribe({
        next: (response: any) => {
          if (response.data) {
            this.tasks = [
              { id: response.data._id, title: response.data.title, completed: response.data.completed },
              ...this.tasks,
            ];
            this.loadDashboardData();
            this.cdr.detectChanges();
          }
        },
        error: () => {},
      });
    }
  }

  deleteTask(id: number | string): void {
    if (typeof id !== 'string') {
      this.tasks = this.tasks.filter(task => task.id !== id);
      return;
    }

    this.checklistService.deleteChecklist(id).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.loadDashboardData();
        this.cdr.detectChanges();
      },
      error: () => {},
    });
  }

  openNotes(): void {
    this.router.navigate(['/notes']);
  }

  openDiary(): void {
    this.router.navigate(['/diary']);
  }

}
