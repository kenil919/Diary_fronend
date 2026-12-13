import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth';
import { Router } from '@angular/router';
import { EncryptionService } from '../../../core/services/encryption';

@Component({
  selector: 'app-login',
  standalone: false,
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  loading = false;
  errorMessage = '';
  loginForm!: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
    private encryptionService: EncryptionService,
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const password = this.loginForm.value.password;

    this.authService.login(this.loginForm.value).subscribe({
      next: async (res: any) => {
        try {
          console.log(res);
          
          const password = this.loginForm.value.password;
          const salt = res.user.encryptionSalt;

          if (!salt) {
            throw new Error('Encryption salt missing from login response');
          }

          // Initialize encryption key
          await this.encryptionService.initialize(password, salt);
          console.log('Encryption ready:', this.encryptionService.isInitialized());

          // Store JWT token
          localStorage.setItem('token', res.token);

          await this.encryptionService.saveKeyForDevice(
            res.user.id
          );
          // Navigate after initialization
          this.router.navigate(['/dashboard']);
        } catch (error) {
          console.error('Encryption initialization failed:', error);
        }
      },
      error: (err) => {
        console.error(err);
      },
    });
  }
}
