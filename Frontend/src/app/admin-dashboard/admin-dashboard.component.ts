import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { inject } from '@angular/core';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  templateUrl: './admin-dashboard.component.html',
  imports: [CommonModule, FormsModule, RouterModule],
  styleUrls: ['./admin-dashboard.component.css'],
})
export class AdminDashboardComponent implements OnInit {
  users: any[] = [];
  loading: boolean = false;
  error: string = '';
  private router = inject(Router);
  showLogoutConfirm = false;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    // this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = '';
    this.noViewUser = true;

    const token = localStorage.getItem('token');

    this.http
      .get<any[]>('http://localhost:8081/api/admin/users', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .subscribe({
        next: (data) => {
          this.users = data;
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Failed to load users';
          this.loading = false;
        },
      });
  }

  showAddUser = false;
  formError = '';

  newUser: any = {
    fullName: '',
    email: '',
    password: '',
  };

  openAddUser() {
    this.showAddUser = true;
  }

  closeAddUser() {
    this.showAddUser = false;
    this.formError = '';
  }

  noViewUser: boolean = false;

  createUser() {
    const token = localStorage.getItem('token');

    this.http
      .post('http://localhost:8081/api/admin/create-user', this.newUser, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: 'text', // expecting plain text response
      })
      .subscribe({
        next: (res: any) => {
          console.log('User created successfully:', res);
          this.closeAddUser();
          this.loadUsers(); // refresh table

          // reset form
          this.newUser = {
            fullName: '',
            email: '',
            password: '',
          };
        },
        error: (err) => {
          console.error('Error creating user:', err);
          this.formError = 'Failed to create user';
        },
      });
  }

  showLogoutConfirmSet() {
    this.showLogoutConfirm = true;
  }
  confirmLogout() {
    this.showLogoutConfirm = false;
    this.logout();
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
