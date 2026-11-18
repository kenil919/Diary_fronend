import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { Router } from '@angular/router';
import { SharedModule } from '../../shared/shared-module';
import { Sidebar } from '../../shared/sidebar/sidebar';

interface DashboardTask {
  id: number;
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
export class Dashboard implements OnInit{

  @ViewChild(Sidebar)
  sidebar!: Sidebar;

  userName = 'User';
  today = new Date();

  tasks: DashboardTask[] = [
    { id: 1, title: 'Practice Angular', completed: false },
    { id: 2, title: 'Improve English communication', completed: false },
    { id: 3, title: 'Read something new', completed: true },
    { id: 4, title: `Review today's progress`, completed: false }
  ];

  notes: DashboardNote[] = [
    {
      title: 'My Learning Goals',
      category: 'Personal',
      date: new Date(),
      icon: 'bi-book'
    },
    {
      title: 'Project Ideas',
      category: 'Work',
      date: new Date(),
      icon: 'bi-lightbulb'
    },
    {
      title: `Today's Thoughts`,
      category: 'Diary',
      date: new Date(),
      icon: 'bi-journal-text'
    }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ){}

  ngOnInit(): void {
    this.loadUser();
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

  get completedTasks(): number {
    return this.tasks.filter(task => task.completed).length;
  }

  get pendingTasks(): number {
    return this.tasks.length - this.completedTasks;
  }

  toggleTask(task: DashboardTask): void {
    task.completed = !task.completed;
  }

  addTask(): void {
    const title = prompt('Enter your new task:');

    if (title && title.trim()) {
      this.tasks.push({
        id: Date.now(),
        title: title.trim(),
        completed: false
      });
    }
  }

  deleteTask(id: number): void {
    this.tasks = this.tasks.filter(task => task.id !== id);
  }

  openNotes(): void {
    this.router.navigate(['/notes']);
  }

  openDiary(): void {
    this.router.navigate(['/diary']);
  }

}
