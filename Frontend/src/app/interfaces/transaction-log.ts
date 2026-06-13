export interface TransactionLog {
  id: number;
  fromAccountId: number;
  toAccountId: number;
  amount: number;
  timestamp: string;
  status: 'SUCCESS' | 'FAILED';
  createdOn: string;
}
