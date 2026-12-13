import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Modal } from 'bootstrap';
import { CalendarEvent, CalendarService } from '../../core/services/calendar';

@Component({ selector: 'app-calendar', standalone: false, templateUrl: './calendar.html', styleUrl: './calendar.scss' })
export class Calendar implements OnInit {
  events: CalendarEvent[] = [];
  selectedDate = new Date();
  monthName = '';
  calendarDays: { date: Date; currentMonth: boolean }[] = [];
  eventData = { title: '', description: '', date: '', time: '', color: '#526fe8' };
  selectedEvent: CalendarEvent | null = null;
  isSaving = false;
  isEditMode = false;
  private modalInstances: { [key: string]: Modal } = {};

  constructor(private service: CalendarService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.buildCalendar(); this.loadEvents(); }

  async loadEvents(): Promise<void> {
    try {
      const response = await firstValueFrom(this.service.getEvents());
      this.events = response.data || [];
      this.cdr.detectChanges();
    } catch (error) { console.error('Failed to load calendar events:', error); }
  }

  buildCalendar(): void {
    this.monthName = this.selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const year = this.selectedDate.getFullYear();
    const month = this.selectedDate.getMonth();
    const first = new Date(year, month, 1);
    const start = new Date(year, month, 1 - first.getDay());
    this.calendarDays = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start); date.setDate(start.getDate() + index);
      return { date, currentMonth: date.getMonth() === month };
    });
  }

  previousMonth(): void { this.selectedDate = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth() - 1, 1); this.buildCalendar(); }
  nextMonth(): void { this.selectedDate = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth() + 1, 1); this.buildCalendar(); }
  today(): void { this.selectedDate = new Date(); this.buildCalendar(); }

  dateKey(date: Date): string { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
  eventsForDate(date: Date): CalendarEvent[] { return this.events.filter((event) => this.dateKey(new Date(event.date)) === this.dateKey(date)); }
  isToday(date: Date): boolean { return this.dateKey(date) === this.dateKey(new Date()); }

  openAddModal(date?: Date): void {
    this.isEditMode = false;
    this.selectedEvent = null;
    const chosen = date || new Date();
    this.eventData = { title: '', description: '', date: this.dateKey(chosen), time: '', color: '#526fe8' };
    this.openModal('eventModal');
  }

  openEditModal(event: CalendarEvent): void {
    this.isEditMode = true;
    this.selectedEvent = event;
    this.eventData = { title: event.title, description: event.description, date: this.dateKey(new Date(event.date)), time: event.time, color: event.color };
    this.openModal('eventModal');
  }

  openDeleteModal(event: CalendarEvent): void { this.selectedEvent = event; this.openModal('deleteEventModal'); }

  async saveEvent(): Promise<void> {
    if (this.isSaving || !this.eventData.title.trim() || !this.eventData.date) return;
    this.isSaving = true;
    try {
      if (this.isEditMode && this.selectedEvent?._id) {
        const response = await firstValueFrom(this.service.updateEvent(this.selectedEvent._id, this.eventData));
        if (response.data) this.events = this.events.map((event) => event._id === response.data._id ? response.data : event);
      } else {
        const response = await firstValueFrom(this.service.createEvent(this.eventData));
        if (response.data) this.events = [...this.events, response.data];
      }
      this.closeModal('eventModal');
      this.cdr.detectChanges();
    } catch (error) { console.error('Failed to save event:', error); }
    finally { this.isSaving = false; }
  }

  async confirmDeleteEvent(): Promise<void> {
    if (!this.selectedEvent?._id) return;
    try {
      await firstValueFrom(this.service.deleteEvent(this.selectedEvent._id));
      this.events = this.events.filter((event) => event._id !== this.selectedEvent?._id);
      this.selectedEvent = null;
      this.closeModal('deleteEventModal');
      this.cdr.detectChanges();
    } catch (error) { console.error('Failed to delete event:', error); }
  }

  openModal(id: string): void { const element = document.getElementById(id); if (!element) return; if (!this.modalInstances[id]) this.modalInstances[id] = new Modal(element, { backdrop: 'static' }); this.modalInstances[id].show(); }
  closeModal(id: string): void { this.modalInstances[id]?.hide(); }
}
