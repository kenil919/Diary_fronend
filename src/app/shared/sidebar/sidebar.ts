import { Component } from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { Router, RouterModule } from '@angular/router';
import { EncryptionService } from '../../core/services/encryption';

@Component({
  selector: 'app-sidebar',
  standalone: false,
  styleUrl: './sidebar.scss',
  templateUrl: './sidebar.html',
})
export class Sidebar {

  isMobileMenuOpen = false;

  constructor(private authService: AuthService, private router: Router, private encryptionService: EncryptionService){}

  toggleMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMenu(): void {
    this.isMobileMenuOpen = false;
  }

  logout(): void {
    this.encryptionService.clearKey();
    localStorage.removeItem('token');

    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }

}
