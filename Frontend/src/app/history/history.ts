import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { TransactionLog } from '../interfaces/transaction-log';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './history.html',
  styleUrls: ['./history.css'],
})
export class History implements OnInit {
  transactionlog: TransactionLog[] = [];
  filteredTransactions: TransactionLog[] = [];
  user: any = null;
  account: any = null;
  loading = true;
  error: string | null = null;
  activeFilter: 'all' | 'sent' | 'received' = 'all';

  // NEW: map to store accountId -> name
  accountNameMap: { [key: number]: string } = {};

  constructor(
    private api: ApiService,
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    const token = localStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/login'], { replaceUrl: true });
      return;
    }

    this.api
      .getCurrentUser()
      .pipe(
        catchError((err) => {
          console.error('Failed to fetch user:', err);
          return of(null);
        }),
      )
      .subscribe((user) => {
        this.user = user;

        this.http
          .get<any>('http://localhost:8081/api/v1/accounts/me', {
            headers: { Authorization: `Bearer ${token}` },
          })
          .pipe(
            catchError((err) => {
              console.error('Failed to fetch account:', err);
              return of(null);
            }),
          )
          .subscribe((account) => {
            this.account = account;

            if (this.account) {
              this.http
                .get<TransactionLog[]>(
                  `http://localhost:8081/api/v1/accounts/${this.account.id}/transactions`,
                  { headers: { Authorization: `Bearer ${token}` } },
                )
                .pipe(
                  catchError((err) => {
                    console.error('Failed to fetch transactions:', err);
                    return of([]);
                  }),
                )
                .subscribe((logs) => {
                  this.transactionlog = logs;
                  this.filteredTransactions = logs;
                  this.loading = false;

                  // NEW: load account names
                  this.loadAccountNames(logs, token);

                  this.cdr.detectChanges();
                });
            } else {
              this.error = 'Failed to load account.';
              this.loading = false;
            }
          });
      });
  }

  // NEW FUNCTION
  loadAccountNames(logs: TransactionLog[], token: string) {
    const accountIds = new Set<number>();

    logs.forEach((tx) => {
      accountIds.add(tx.fromAccountId);
      accountIds.add(tx.toAccountId);
    });

    accountIds.forEach((id) => {
      this.http
        .get<any>(`http://localhost:8081/api/v1/accounts/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .pipe(catchError(() => of(null)))
        .subscribe((acc) => {
          if (acc) {
            this.accountNameMap[id] = acc.user?.fullName || 'User';
          }
        });
    });
  }

  // HELPER FUNCTION FOR TEMPLATE
  getAccountDisplay(id: number): string {
    const name = this.accountNameMap[id] || 'User';
    //return `${name} - ${id}`;
    return `${name}`;
  }

  filterTransactions(filter: 'all' | 'sent' | 'received') {
    this.activeFilter = filter;

    if (filter === 'all') {
      this.filteredTransactions = this.transactionlog;
    } else if (filter === 'sent') {
      this.filteredTransactions = this.transactionlog.filter(
        (tx) => tx.fromAccountId === this.account.id,
      );
    } else if (filter === 'received') {
      this.filteredTransactions = this.transactionlog.filter(
        (tx) => tx.fromAccountId !== this.account.id,
      );
    }
  }

  getRewardPoints(tx: TransactionLog): number {
    if (!this.account || tx.status !== 'SUCCESS') {
      return 0;
    }

    if (tx.fromAccountId !== this.account.id) {
      return 0;
    }

    if (tx.amount < 100 || tx.fromAccountId === tx.toAccountId) {
      return 0;
    }

    return Math.floor(tx.amount / 100);
  }
}
