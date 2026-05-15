import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, from, interval, Observable, throwError } from 'rxjs';
import { switchMap, take, filter } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  name: string;
  email: string;
}

export interface DeviceCodeResponse {
  device_code: string;
  user_code: string;
  verification_uri: string;
  expires_in: number;
  interval: number;
}

const STORAGE_TOKEN_KEY = 'gh_token';
const STORAGE_USER_KEY  = 'gh_user';

@Injectable({ providedIn: 'root' })
export class GithubAuthService {

  private userSubject = new BehaviorSubject<GitHubUser | null>(this.loadUser());
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {}

  get isLoggedIn(): boolean {
    return !!localStorage.getItem(STORAGE_TOKEN_KEY);
  }

  get currentUser(): GitHubUser | null {
    return this.userSubject.value;
  }

  get token(): string | null {
    return localStorage.getItem(STORAGE_TOKEN_KEY);
  }

  // Step 1 — request device + user codes from GitHub
  requestDeviceCode(): Observable<DeviceCodeResponse> {
    return this.http.post<DeviceCodeResponse>(
      'https://github.com/login/device/code',
      { client_id: environment.githubClientId, scope: 'read:user gist' },
      { headers: new HttpHeaders({ Accept: 'application/json' }) }
    );
  }

  // Step 2 — poll until user authorises on github.com/login/device
  pollForToken(deviceCode: string, pollInterval: number): Observable<string> {
    return new Observable(observer => {
      const timer = setInterval(async () => {
        try {
          const res = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              client_id: environment.githubClientId,
              device_code: deviceCode,
              grant_type: 'urn:ietf:params:oauth:grant-type:device_code'
            })
          });
          const data = await res.json();

          if (data.access_token) {
            clearInterval(timer);
            observer.next(data.access_token);
            observer.complete();
          } else if (data.error === 'access_denied' || data.error === 'expired_token') {
            clearInterval(timer);
            observer.error(new Error(data.error_description || data.error));
          }
          // authorization_pending and slow_down — keep polling
        } catch (err) {
          clearInterval(timer);
          observer.error(err);
        }
      }, pollInterval * 1000);

      return () => clearInterval(timer);
    });
  }

  // Step 3 — fetch user profile and store credentials
  fetchAndStoreUser(token: string): Observable<GitHubUser> {
    return this.http.get<GitHubUser>('https://api.github.com/user', {
      headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
    });
  }

  completeSignIn(token: string, user: GitHubUser): void {
    localStorage.setItem(STORAGE_TOKEN_KEY, token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    this.userSubject.next(user);
  }

  signOut(): void {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    this.userSubject.next(null);
  }

  private loadUser(): GitHubUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
