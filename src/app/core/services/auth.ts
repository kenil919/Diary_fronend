import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";


export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5000/api/auth';

  constructor(private http: HttpClient) {}

  register(data:{
    name:  string;
    email: string;
    password: string;
  }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`,
      data,
      { withCredentials: true }
    );
  }

  login(data:{
    email: string;
    password: string;
  }):Observable<AuthResponse>{

    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      data,
      { withCredentials: true }
    );
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/current-user`,
      { withCredentials: true }
    )
  }

  logout(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/logout`,
      {},
      { withCredentials: true }
    );
  }
}
