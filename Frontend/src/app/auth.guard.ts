import { Injectable } from '@angular/core';
import { CanActivate, CanActivateChild, Router, UrlTree } from '@angular/router';
import { AuthService } from './services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild {
  constructor(private authService: AuthService, private router: Router) {}

  private redirectToLogin(): UrlTree {
    return this.router.parseUrl('/login');
  }

  canActivate(): boolean | UrlTree {
    return this.authService.isTokenValid() ? true : this.redirectToLogin();
  }

  canActivateChild(): boolean | UrlTree {
    return this.canActivate();
  }
}
