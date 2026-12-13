import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Service } from '@angular/core';
import { Observable } from 'rxjs';

export interface DiaryEntry {
  _id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface DiaryResponse {
  success: boolean;
  message: string;
}

export interface Diary {
  _id: string;
  user: string;
  encryptedPayload: string;
  iv: string;
  createdAt: string;
  updatedAt: string;
  content?: string;
}

@Injectable({
  providedIn: 'root'
})

export class DiaryService {
  private apiUrl = 'https://diary-backend-ddzf.onrender.com/api/diary';
  
  constructor(private http: HttpClient){}
  
  not_wokring_obj = {
    success: 205,
    messags: "Not Working"
  }
  
  
  getDiaryList(){
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<Diary[]>(`${this.apiUrl}/list`,{headers});
  }

  addDiary(data: any){
    return this.http.post<DiaryResponse>(`${this.apiUrl}/create`,data);
  }

    createDiary(diaryData: any): Observable<any> {

    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    return this.http.post(
      `${this.apiUrl}/create`,
      diaryData,
      { headers }
    );
  }

  deleteDiary(id: any){
    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    return this.http.delete(`${this.apiUrl}/delete/${id}`,{ headers });
  }


  updateDiary(id: number, Data: any){
    return this.http.put<DiaryResponse>(`${this.apiUrl}/update/${id}`,Data,{ headers: new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    })});
  }

}
