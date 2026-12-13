import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'https://diary-backend-ddzf.onrender.com/api/auth';
  private readonly USER_CACHE_KEY = 'digital-diary-user';
  private readonly currentUserSubject = new BehaviorSubject<User | null>(this.readCachedUser());

  readonly currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  private readCachedUser(): User | null {
    try {
      const saved = localStorage.getItem(this.USER_CACHE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }

  private setCurrentUser(user: User | null): void {
    this.currentUserSubject.next(user);
    if (user) {
      localStorage.setItem(this.USER_CACHE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(this.USER_CACHE_KEY);
    }
  }

  getCachedUser(): User | null {
    return this.currentUserSubject.value;
  }

  register(data: { name: string; email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data, { withCredentials: true }).pipe(
      tap((response) => {
        if (response.token) localStorage.setItem('token', response.token);
        if (response.user) this.setCurrentUser(response.user);
      }),
    );
  }

  login(data: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data, { withCredentials: true }).pipe(
      tap((response) => {
        if (response.token) localStorage.setItem('token', response.token);
        if (response.user) this.setCurrentUser(response.user);
      }),
    );
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/current-user`, { withCredentials: true }).pipe(
      tap((response: any) => {
        if (response?.success && response.user) {
          this.setCurrentUser(response.user);
        }
      }),
    );
  }

  logout(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/logout`, {}, { withCredentials: true }).pipe(
      tap(() => {
        localStorage.removeItem('token');
        this.setCurrentUser(null);
      }),
    );
  }
}
