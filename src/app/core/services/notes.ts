import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Note {
  _id?: string;
  id?: number;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotesResponse {
  success: boolean;
  message?: string;
  data?: Note | Note[];
  count?: number;
}

@Injectable({ providedIn: 'root' })
export class NotesService {
  private apiUrl = 'https://diary-backend-ddzf.onrender.com/api/notes';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    });
  }

  getNotes(): Observable<NotesResponse> {
    return this.http.get<NotesResponse>(`${this.apiUrl}/list`, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }

  getNoteById(id: string): Observable<NotesResponse> {
    return this.http.get<NotesResponse>(`${this.apiUrl}/findById/${id}`, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }

  createNote(noteData: any): Observable<NotesResponse> {
    return this.http.post<NotesResponse>(`${this.apiUrl}/create`, noteData, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }

  updateNote(id: string, noteData: any): Observable<NotesResponse> {
    return this.http.put<NotesResponse>(`${this.apiUrl}/update/${id}`, noteData, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }

  deleteNote(id: string): Observable<NotesResponse> {
    return this.http.delete<NotesResponse>(`${this.apiUrl}/delete/${id}`, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }
}
