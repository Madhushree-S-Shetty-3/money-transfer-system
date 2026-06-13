import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Account } from '../interfaces/account';
import { TransactionLog } from '../interfaces/transaction-log';

@Injectable({ providedIn: 'root' })
export class AccountService {

  private baseUrl = 'http://localhost:8081/api/v1/accounts';

  constructor(private http: HttpClient) {}

  getAccount(id: number): Observable<Account> {
    return this.http.get<Account>(`${this.baseUrl}/${id}`);
  }

  getBalance(id: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/${id}/balance`);
  }

  getTransactions(id: number): Observable<TransactionLog[]> {
    return this.http.get<TransactionLog[]>(`${this.baseUrl}/${id}/transactions`);
  }
}
