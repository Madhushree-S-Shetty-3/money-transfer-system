import { ChangeDetectorRef, Component } from '@angular/core';
import { ApiService } from '../services/api.service';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  forkJoin,
  catchError,
  of,
  debounceTime,
  distinctUntilChanged,
  Subject,
} from 'rxjs';
import { TransactionLog } from '../interfaces/transaction-log';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './transfer.html',
  styleUrl: './transfer.css',
})
export class Transfer {
  transfer: any = null;
  user: any = null;
  account: any = null;
  loading = true;
  error: string | null = null;
  toAccountId: number | string | null = null;
  money: string | null = null;
  maxAmount = 100000;
  verifiedAccountName: string | null = null;
  isVerified = false;
  verifying = false;
  showBalance = false;
  submitted: boolean = false;

  // For dropdown
  accountList: any[] = [];
  showDropdown = false;
  filteredAccounts: any[] = [];
  searchQuery = '';

  // For live search while typing
  searchSubject = new Subject<string>();
  isSearching = false;

  // Toast properties
  showToast = false;
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  // Confirmation / reward popups
  showConfirmDialog = false;
  showRewardPopup = false;
  rewardPointsEarned = 0;
  rewardPopupMessage = '';

  constructor(
    private api: ApiService,
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    // Setup debounced search
    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe((query) => {
        if (query && query.length >= 3) {
          this.searchAccountsLive(query);
        }
      });
  }

  ngOnInit() {
    const token = localStorage.getItem('token');

    if (!token) {
      this.router.navigate(['/login'], { replaceUrl: true });
      return;
    }

    forkJoin({
      user: this.api.getCurrentUser().pipe(
        catchError((err: unknown) => {
          console.error('Failed to fetch user:', err);
          return of(null);
        }),
      ),
      account: this.http
        .get<any>('http://localhost:8081/api/v1/accounts/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        .pipe(
          catchError((err: unknown) => {
            console.error('Failed to fetch account:', err);
            return of(null);
          }),
        ),
    }).subscribe(
      (res: { user: any; account: any; transactionlog: TransactionLog[] }) => {
        this.user = res.user;
        this.account = res.account;
        this.loading = false;

        console.log(this.user, this.account);

        if (!this.user || !this.account) {
          this.error = 'Failed to load transaction log data.';
        } else {
          // Load only debited accounts (sent money to)
          this.loadDebitedAccounts(token);
        }

        this.cdr.detectChanges();
      },
    );
  }

  // Load only accounts user has SENT money to
  loadDebitedAccounts(token: string) {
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
        // Get unique account IDs where current user SENT money (fromAccountId === current user)
        const debitedAccountIds = new Set<number>();
        logs.forEach((tx) => {
          // Only add accounts where this user was the sender
          if (tx.fromAccountId === this.account.id) {
            debitedAccountIds.add(tx.toAccountId);
          }
        });

        // Fetch account details for each unique debited account
        const accountRequests = Array.from(debitedAccountIds).map((id) =>
          this.http
            .get<any>(`http://localhost:8081/api/v1/accounts/${id}`, {
              headers: { Authorization: `Bearer ${token}` },
            })
            .pipe(catchError(() => of(null))),
        );

        if (accountRequests.length > 0) {
          forkJoin(accountRequests).subscribe((accounts) => {
            this.accountList = accounts
              .filter((acc) => acc !== null)
              .map((acc) => ({
                id: acc.id,
                name: acc.user?.fullName || 'User',
                email: acc.user?.email || '',
              }));

            this.filteredAccounts = [...this.accountList];
            console.log('Loaded debited accounts (sent to):', this.accountList);
          });
        }
      });
  }

  // Toggle dropdown
  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
    if (this.showDropdown) {
      this.filteredAccounts = [...this.accountList];
      this.searchQuery = '';
    }
  }

  // Filter accounts based on search in dropdown
  filterAccounts() {
    const query = this.searchQuery.toLowerCase();
    this.filteredAccounts = this.accountList.filter(
      (acc) =>
        acc.name.toLowerCase().includes(query) ||
        acc.id.toString().includes(query) ||
        acc.email.toLowerCase().includes(query),
    );
  }

  // Select account from dropdown
  selectAccount(account: any) {
    this.toAccountId = account.id;
    this.verifiedAccountName = account.name;
    this.isVerified = true;
    this.showDropdown = false;
    this.searchQuery = '';
    this.error = null;
  }

  isTargetAccountValid(account: any): boolean {
    const blockedAccountIds = [681544351761];

    if (!account || account.id == null) {
      this.error = 'Invalid account number';
      return false;
    }

    if (blockedAccountIds.includes(Number(account.id))) {
      this.error = 'Transfers to this account number are not permitted.';
      return false;
    }

    if (String(account.id) === String(this.account?.id)) {
      this.error = 'From account and To account cannot be same';
      return false;
    }

    if (account.status !== 'ACTIVE') {
      this.error = 'Cannot transfer to this account at the moment.';
      return false;
    }

    if (!account.user || !account.user.fullName || account.user.id === 0) {
      this.error = 'Cannot transfer to this account number.';
      return false;
    }

    if (account.user.role?.toUpperCase() === 'ADMIN') {
      this.error = 'Transfers to administrator accounts are not permitted.';
      return false;
    }

    return true;
  }

  // NEW: Handle manual input with live search
  onAccountInputChange() {
    const accountIdStr = String(this.toAccountId || '');

    if (!accountIdStr) {
      this.resetVerification();
      this.showDropdown = false;
      this.filteredAccounts = [];
      return;
    }

    this.resetVerification();
    this.showDropdown = false;

    if (
      accountIdStr.length >= 3 &&
      accountIdStr.length <= 12 &&
      /^\d+$/.test(accountIdStr)
    ) {
      this.searchSubject.next(accountIdStr);
      this.showDropdown = true;
    } else {
      this.showDropdown = false;
      this.filteredAccounts = [];
    }
  }

  // NEW: Live search accounts as user types
  searchAccountsLive(query: string) {
    const token = localStorage.getItem('token');
    this.isSearching = true;

    // Search by partial account number or full account number
    this.http
      .get<any[]>(
        `http://localhost:8081/api/v1/accounts/search?query=${query}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      )
      .pipe(
        catchError((err) => {
          console.error('Search failed:', err);
          // If search endpoint doesn't exist, try to verify the exact account number
          if (query.length === 12) {
            this.verifyAccountById(query);
          }
          return of([]);
        }),
      )
      .subscribe((accounts) => {
        this.isSearching = false;

        if (accounts && accounts.length > 0) {
          // Filter out current user's account
          this.filteredAccounts = accounts
            .filter((acc) => acc.id !== this.account.id)
            .map((acc) => ({
              id: acc.id,
              name: acc.user?.fullName || 'User',
              email: acc.user?.email || '',
            }));

          this.showDropdown = true;
        } else {
          // If no results and query is 12 digits, try direct verification
          if (query.length === 12) {
            this.verifyAccountById(query);
          } else {
            this.filteredAccounts = [];
          }
        }

        this.cdr.detectChanges();
      });
  }

  // NEW: Helper to verify account by ID when search returns nothing
  verifyAccountById(accountId: string) {
    const token = localStorage.getItem('token');

    this.http
      .get<any>(`http://localhost:8081/api/v1/accounts/${accountId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .pipe(catchError(() => of(null)))
      .subscribe((account) => {
        if (account && this.isTargetAccountValid(account)) {
          this.filteredAccounts = [
            {
              id: account.id,
              name: account.user?.fullName || 'User',
              email: account.user?.email || '',
            },
          ];
          this.error = null;
          this.showDropdown = true;
        } else {
          this.filteredAccounts = [];
          this.showDropdown = false;
          this.isVerified = false;
          this.verifiedAccountName = null;
          this.error = account ? this.error : 'Invalid account number';
        }
        this.cdr.detectChanges();
      });
  }

  revealBalance() {
    this.showBalance = true;
  }

  get formattedBalance(): string {
    if (!this.account?.balance) return '0.00';
    return Number(this.account.balance).toFixed(2);
  }

  fetchBalance() {
    const token = localStorage.getItem('token');
    if (!token || !this.account?.id) return;

    this.http
      .get<any>(
        `http://localhost:8081/api/v1/accounts/${this.account.id}/balance`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      )
      .pipe(
        catchError((err) => {
          console.error('Failed to fetch balance:', err);
          return of(null);
        }),
      )
      .subscribe((res) => {
        if (res) {
          this.account.balance = res.balance;
          console.log('Balance updated:', this.account.balance);
        }
      });
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.key;
    if (!/^[0-9]$/.test(charCode)) {
      event.preventDefault();
    }
  }

  allowOnlyDecimal(event: KeyboardEvent) {
    const charCode = event.key;
    const currentValue = this.money || '';
    const currentParts = currentValue.split('.');

    if (!/^[0-9.]$/.test(charCode)) {
      event.preventDefault();
      return;
    }

    if (charCode === '.' && currentValue.includes('.')) {
      event.preventDefault();
      return;
    }

    if (currentParts.length === 2 && currentParts[1].length >= 2 && /^[0-9]$/.test(charCode)) {
      event.preventDefault();
      return;
    }
  }

  preventNonNumericPaste(event: ClipboardEvent) {
    const pastedData = event.clipboardData?.getData('text') || '';
    if (!/^[0-9]+$/.test(pastedData)) {
      event.preventDefault();
    }
  }

  preventInvalidDecimalPaste(event: ClipboardEvent) {
    const pastedData = event.clipboardData?.getData('text') || '';
    if (!/^((\d+(\.\d{0,2})?)|(\.\d{1,2}))$/.test(pastedData)) {
      event.preventDefault();
    }
  }

  verifyAccount() {
    if (!this.toAccountId) return;

    const token = localStorage.getItem('token');
    this.verifying = true;

    this.http
      .get<any>(`http://localhost:8081/api/v1/accounts/${this.toAccountId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .subscribe({
        next: (res) => {
          console.log('Account verified:', res);

          if (!this.isTargetAccountValid(res)) {
            this.isVerified = false;
            this.verifiedAccountName = null;
            this.verifying = false;
            this.showDropdown = false;
            return;
          }

          this.verifiedAccountName = res.user.fullName;
          this.isVerified = true;
          this.verifying = false;
          this.error = null;
          this.showDropdown = false;
        },
        error: (err) => {
          this.isVerified = false;
          this.verifiedAccountName = null;
          this.error = 'Invalid account number';
          this.verifying = false;
          this.showDropdown = false;
        },
      });
  }

  resetVerification() {
    this.isVerified = false;
    this.verifiedAccountName = null;
    this.error = null;
  }

  formatAmount() {
    if (!this.money) return;

    this.money = this.money.replace(/[^0-9.]/g, '');

    const parts = this.money.split('.');
    if (parts.length > 2) {
      this.money = parts[0] + '.' + parts[1];
    }

    if (parts[1]?.length > 2) {
      this.money = parts[0] + '.' + parts[1].substring(0, 2);
    }

    const numericValue = parseFloat(this.money);
    if (!isNaN(numericValue) && numericValue > this.maxAmount) {
      this.money = this.maxAmount.toFixed(2);
    }
  }

  applyCurrencyFormat() {
    if (!this.money) return;

    const value = parseFloat(this.money);

    if (isNaN(value) || value <= 0) {
      this.money = '';
      return;
    }

    if (value > this.maxAmount) {
      this.money = this.maxAmount.toFixed(2);
      return;
    }

    this.money = value.toFixed(2);
  }

  get numericAmount(): number {
    return parseFloat(this.money || '0');
  }

  displayToast(message: string, type: 'success' | 'error') {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;

    setTimeout(() => {
      this.showToast = false;
    }, 4000);
  }

  hideToast() {
    this.showToast = false;
    if (this.toastType === 'error') {
      window.location.reload();
    }
  }

  calculateRewardPoints(): number {
    if (
      !this.numericAmount ||
      this.numericAmount < 100 ||
      !this.account ||
      String(this.account.id) === String(this.toAccountId)
    ) {
      return 0;
    }
    return Math.floor(this.numericAmount / 100);
  }

  openConfirmDialog() {
    this.submitted = true;
    this.error = null;

    if (!this.isVerified) {
      this.error = 'Please verify the recipient account before transferring.';
      return;
    }

    if (
      !this.toAccountId ||
      !this.money ||
      this.numericAmount <= 0 ||
      this.numericAmount > this.maxAmount
    ) {
      return;
    }

    if (String(this.account?.id) === String(this.toAccountId)) {
      this.displayToast('From account and To account cannot be same', 'error');
      return;
    }

    if (this.numericAmount > Number(this.account?.balance || 0)) {
      this.displayToast('Insufficient balance for this transfer.', 'error');
      return;
    }

    this.showConfirmDialog = true;
  }

  confirmTransfer() {
    this.showConfirmDialog = false;
    this.executeTransfer();
  }

  closeConfirmDialog() {
    this.showConfirmDialog = false;
  }

  closeRewardPopup() {
    this.showRewardPopup = false;
    this.router.navigate(['/history'], { replaceUrl: true });
  }

  executeTransfer() {
    const token = localStorage.getItem('token');

    if (!token) {
      this.router.navigate(['/login'], { replaceUrl: true });
      return;
    }

    const rewardPoints = this.calculateRewardPoints();
    this.rewardPointsEarned = rewardPoints;

    this.http
      .post<any>(
        'http://localhost:8081/api/v1/transfers',
        {
          fromAccountId: this.account.id,
          toAccountId: this.toAccountId,
          amount: this.money,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      )
      .subscribe({
        next: (res) => {
          console.log('Transaction created:', res);

          this.rewardPopupMessage =
            rewardPoints > 0
              ? `Congratulations! You have won ${rewardPoints} reward points in your recent transaction.`
              : 'Your transfer completed successfully.';
          this.showRewardPopup = true;
          this.displayToast(
            `₹${this.money} transferred successfully to ${this.verifiedAccountName}!`,
            'success',
          );
        },
        error: (err) => {
          console.error('Failed to create transaction:', err);

          const errorMessage =
            err.error?.message || 'Transfer failed. Please try again.';
          this.displayToast(errorMessage, 'error');
        },
      });
  }

  cancelTransfer() {
    this.router.navigate(['/dashboard']);
  }
}
