import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-register',
imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
 userName = '';
  password = '';
  passwordConfirm = '';
  loading = false;
  error: string | null = null;

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  submit() {
    if (!this.userName || !this.password || !this.passwordConfirm) {
      this.error = '모든 필드를 입력하세요.';
      return;
    }

    if (this.password !== this.passwordConfirm) {
      this.error = '비밀번호 확인이 일치하지 않습니다.';
      return;
    }

    this.error = null;
    this.loading = true;

    this.auth.register(this.userName, this.password).subscribe({
      next: () => {
        this.loading = false;
        // 회원가입 후 자동 로그인 처리 -> 홈으로 이동
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error ?? '회원가입에 실패했습니다.';
      }
    });
  }
}
