import { NgModule, provideBrowserGlobalErrorListeners, isDevMode } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';

import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Dashboard } from './features/dashboard/dashboard';
import { Sidebar } from './shared/sidebar/sidebar';
import { ServiceWorkerModule } from '@angular/service-worker';
import { Diary } from './features/diary/diary';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { DiaryList } from './features/diary/diary-list/diary-list';
import { Notes } from './features/notes/notes';
import { Checklist } from './features/checklist/checklist';
import { Lists } from './features/lists/lists';
import { Calendar } from './features/calendar/calendar';
import { Settings } from './features/settings/settings';

@NgModule({
  declarations: [App, Login, Register, Dashboard, Sidebar, Diary, DiaryList, Notes, Checklist, Lists, Calendar, Settings],
  imports: [
    NgbModule,
    CommonModule,
    FormsModule,
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
  providers: [],
  bootstrap: [App],
})
export class AppModule {}
