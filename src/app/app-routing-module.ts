import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Dashboard } from './features/dashboard/dashboard';
import { authGuard } from './core/guards/auth-guard';
import { Diary } from './features/diary/diary';
import { Notes } from './features/notes/notes';
import { Checklist } from './features/checklist/checklist';
import { Lists } from './features/lists/lists';
import { Calendar } from './features/calendar/calendar';
import { Settings } from './features/settings/settings';


const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },

  { path: 'login', component: Login },
  { path: 'register', component: Register },

  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'diary', component: Diary, canActivate: [authGuard] },
  { path: 'notes', component: Notes, canActivate: [authGuard] },
  { path: 'checklist', component: Checklist, canActivate: [authGuard] },
  { path: 'lists', component: Lists, canActivate: [authGuard] },
  { path: 'calendar', component: Calendar, canActivate: [authGuard] },
  { path: 'settings', component: Settings, canActivate: [authGuard] },


  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
