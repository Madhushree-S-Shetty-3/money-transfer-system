import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reward } from '../interfaces/reward';

@Injectable({ providedIn: 'root' })
export class RewardService {
  private baseUrl = 'http://localhost:8081/api/v1/rewards';

  constructor(private http: HttpClient) {}

  getMyRewards(token?: string): Observable<{ totalPoints: number; rewards: Reward[] }> {
    const t = token || localStorage.getItem('token') || '';
    return this.http.get<{ totalPoints: number; rewards: Reward[] }>(`${this.baseUrl}/me`, {
      headers: { Authorization: `Bearer ${t}` },
    });
  }
}
