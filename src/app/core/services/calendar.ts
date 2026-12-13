import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

export interface CalendarEvent {
  _id?: string;
  title: string;
  description: string;
  date: string;
  time: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class CalendarService {
  private apiUrl = 'https://diary-backend-ddzf.onrender.com/api/calendar';
  constructor(private http: HttpClient) {}

  private headers() {
    return new HttpHeaders({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` });
  }

  getEvents() { return this.http.get<{ success: boolean; data: CalendarEvent[] }>(`${this.apiUrl}/list`, { headers: this.headers() }); }
  createEvent(data: any) { return this.http.post<{ success: boolean; data: CalendarEvent }>(`${this.apiUrl}/create`, data, { headers: this.headers() }); }
  updateEvent(id: string, data: any) { return this.http.put<{ success: boolean; data: CalendarEvent }>(`${this.apiUrl}/update/${id}`, data, { headers: this.headers() }); }
  deleteEvent(id: string) { return this.http.delete(`${this.apiUrl}/delete/${id}`, { headers: this.headers() }); }
}
