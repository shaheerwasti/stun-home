import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GithubAuthService, GitHubUser } from './github-auth.service';

@Injectable({ providedIn: 'root' })
export class AuthService {

  constructor(
    private githubAuth: GithubAuthService,
    private router: Router
  ) {}

  get isLoggedIn(): boolean {
    return this.githubAuth.isLoggedIn;
  }

  get currentUser(): GitHubUser | null {
    return this.githubAuth.currentUser;
  }

  SignOut(): void {
    this.githubAuth.signOut();
    this.router.navigate(['_']);
  }
}
