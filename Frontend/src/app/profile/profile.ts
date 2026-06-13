import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { HttpClient } from '@angular/common/http';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RewardService } from '../services/reward.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.html',
  standalone: true,
  styleUrls: ['./profile.css'],
  imports: [DecimalPipe, CommonModule],
})
export class Profile implements OnInit {
  user: any = null;
  accounts: any[] = [];
  totalBalance: number = 0;
  totalPoints: number = 0;
  loading = true;
  error = '';

  constructor(
    private api: ApiService,
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private rewardService: RewardService,
  ) {}

  ngOnInit() {
    const token = localStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/login'], { replaceUrl: true });
      return;
    }

    forkJoin({
      user: this.api.getCurrentUser().pipe(catchError(() => of(null))),
      account: this.http
        .get<any>('http://localhost:8081/api/v1/accounts/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        .pipe(catchError(() => of(null))),
    }).subscribe((res) => {
      this.user = res.user;
      // Always make accounts an array
      console.log('API Response:', res); // Debug log
      console.log('User:', this.user); // Debug log
      this.accounts = res.account ? [res.account] : [];
      this.totalBalance = this.accounts.reduce(
        (sum, acc) => sum + (acc.balance || 0),
        0,
      );
      this.loading = false;
      this.cdr.detectChanges();

      // Fetch rewards after user/account loaded
      this.rewardService.getMyRewards(token).pipe(catchError(() => of(null))).subscribe((r: any) => {
        if (r && r.totalPoints != null) {
          this.totalPoints = r.totalPoints;
          this.cdr.detectChanges();
        }
      });
    });
  }
}
