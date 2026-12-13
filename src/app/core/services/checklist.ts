import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface ChecklistTask {
  _id?: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  dueDate: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistResponse {
  success: boolean;
  message?: string;
  data?: ChecklistTask | ChecklistTask[];
}

@Injectable({ providedIn: 'root' })
export class ChecklistService {
  private apiUrl = 'https://diary-backend-ddzf.onrender.com/api/checklists';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    });
  }

  getChecklists(): Observable<ChecklistResponse> {
    return this.http.get<ChecklistResponse>(`${this.apiUrl}/list`, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }

  createChecklist(task: Partial<ChecklistTask>): Observable<ChecklistResponse> {
    return this.http.post<ChecklistResponse>(`${this.apiUrl}/create`, task, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }

  updateChecklist(id: string, task: Partial<ChecklistTask>): Observable<ChecklistResponse> {
    return this.http.put<ChecklistResponse>(`${this.apiUrl}/update/${id}`, task, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }

  toggleChecklist(id: string): Observable<ChecklistResponse> {
    return this.http.patch<ChecklistResponse>(`${this.apiUrl}/toggle/${id}`, {}, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }

  deleteChecklist(id: string): Observable<ChecklistResponse> {
    return this.http.delete<ChecklistResponse>(`${this.apiUrl}/delete/${id}`, {
      headers: this.getHeaders(),
      withCredentials: true,
    });
  }
}
