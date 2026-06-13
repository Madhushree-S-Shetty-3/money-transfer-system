import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {User} from '../interfaces/user';

@Injectable({
  providedIn: 'root',
})
export class ApiService {

  private apiUrl = 'http://localhost:8081/api/users';

  constructor(private http: HttpClient) {
  }

  getCurrentUser(): Observable<User> {
    const token = localStorage.getItem('token');

    return this.http.get<User>(`${this.apiUrl}/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }


}
