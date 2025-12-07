import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { environment } from '../../../environments/environment';


interface AuthResponse {
  token: string;
  userName: string;
  roles: string[];
}


@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiBase = environment.apiBase;
  private _authState$ = new BehaviorSubject<AuthResponse | null>(this.loadFromStorage());
  authState$ = this._authState$.asObservable();

  constructor(private http: HttpClient) {}

  private loadFromStorage(): AuthResponse | null {
    const json = localStorage.getItem('auth');
    return json ? JSON.parse(json) as AuthResponse : null;
  }

  private saveToStorage(auth: AuthResponse | null) {
    if (auth) localStorage.setItem('auth', JSON.stringify(auth));
    else localStorage.removeItem('auth');
  }

  get token(): string | null {
    return this._authState$.value?.token ?? null;
  }

  get userName(): string | null {
    return this._authState$.value?.userName ?? null;
  }

  get roles(): string[] {
    return this._authState$.value?.roles ?? [];
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  isAdmin(): boolean {
    return this.roles.includes('Admin');
  }

  login(userName: string, password: string) {
    return this.http.post<AuthResponse>(`${this.apiBase}/auth/login`, { userName, password })
      .pipe(
        tap(res => {
          this._authState$.next(res);
          this.saveToStorage(res);
        })
      );
  }

  register(userName: string, password: string) {
    return this.http.post<AuthResponse>(`${this.apiBase}/auth/register`, { userName, password })
      .pipe(
        tap(res => {
          this._authState$.next(res);
          this.saveToStorage(res);
        })
      );
  }

  logout() {
    this._authState$.next(null);
    this.saveToStorage(null);
  }
}
