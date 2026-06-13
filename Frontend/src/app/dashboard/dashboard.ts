import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from '../services/api.service';
import { HttpClient } from '@angular/common/http';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RewardService } from '../services/reward.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe, RouterModule, CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class Dashboard implements OnInit {
  user: any = null;
  account: any = null;
  loading = true;
  error = '';
  totalPoints = 0;
  showLogoutConfirm = false;

  constructor(
    private rewardService: RewardService,
    private api: ApiService,
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef, // Inject ChangeDetectorRef
  ) {}

  ngOnInit() {
    const token = localStorage.getItem('token');

    if (!token) {
      this.router.navigate(['/login'], { replaceUrl: true });
      return;
    }

    forkJoin({
      user: this.api.getCurrentUser().pipe(
        catchError((err) => {
          console.error('Failed to fetch user:', err);
          return of(null);
        }),
      ),
      account: this.http
        .get<any>('http://localhost:8081/api/v1/accounts/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        .pipe(
          catchError((err) => {
            console.error('Failed to fetch account:', err);
            return of(null);
          }),
        ),
    }).subscribe((res) => {
      this.user = res.user;
      this.account = res.account;
      this.loading = false;

      if (!this.user || !this.account) {
        this.error = 'Failed to load dashboard data.';
      } else {
        this.rewardService.getMyRewards(token)
          .pipe(catchError(() => of(null)))
          .subscribe((r) => {
            if (r && r.totalPoints != null) {
              this.totalPoints = r.totalPoints;
            }
          });
      }

      // ⚡ Force Angular to detect the change
      this.cdr.detectChanges();
    });
  }
  showLogoutConfirmSet() {
    this.showLogoutConfirm = true;
  }
  confirmLogout() {
    this.showLogoutConfirm = false;
    this.logout();
  }

  goToTransfer() {
    this.router.navigate(['/transfer']);
  }
  goToHistory() {
    this.router.navigate(['/history']);
  }
  goToProfile() {
    this.router.navigate(['/profile']);
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
