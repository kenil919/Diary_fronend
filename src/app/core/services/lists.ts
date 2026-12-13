import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

export interface ListItem {
  _id?: string;
  text: string;
  completed: boolean;
}

export interface PersonalList {
  _id?: string;
  title: string;
  color: string;
  items: ListItem[];
  createdAt: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class ListsService {
  private apiUrl = 'https://diary-backend-ddzf.onrender.com/api/lists';
  constructor(private http: HttpClient) {}

  private headers() {
    return new HttpHeaders({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` });
  }

  getLists() { return this.http.get<{ success: boolean; data: PersonalList[] }>(`${this.apiUrl}/list`, { headers: this.headers() }); }
  createList(data: any) { return this.http.post<{ success: boolean; data: PersonalList }>(`${this.apiUrl}/create`, data, { headers: this.headers() }); }
  updateList(id: string, data: any) { return this.http.put<{ success: boolean; data: PersonalList }>(`${this.apiUrl}/update/${id}`, data, { headers: this.headers() }); }
  deleteList(id: string) { return this.http.delete(`${this.apiUrl}/delete/${id}`, { headers: this.headers() }); }
}
