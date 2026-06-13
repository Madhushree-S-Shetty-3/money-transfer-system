import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule],
  standalone: true,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  password = '';
  error = '';

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  login() {
    const payload = {
      email: this.email,
      password: this.password,
    };

    this.http
      .post<any>('http://localhost:8081/api/auth/login', payload)
      .subscribe({
        next: (res: any) => {
          localStorage.setItem('token', res.token);
          localStorage.setItem('role', res.role);

          const token = localStorage.getItem('token');
          console.log('Token:', token);

          if (res.role === 'ADMIN') {
            this.router.navigateByUrl('/admin', { replaceUrl: true });
          } else {
            this.router.navigateByUrl('/dashboard', {
              replaceUrl: true,
            });
          }
        },
        error: () => {
          this.error = '* Invalid email or password';
        },
      });
  }
}
