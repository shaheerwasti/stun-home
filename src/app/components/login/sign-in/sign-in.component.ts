import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { GithubAuthService, DeviceCodeResponse } from '../../../services/github-auth.service';
import { Subscription } from 'rxjs';
import { faGithub } from '@fortawesome/free-brands-svg-icons';

type AuthStep = 'idle' | 'awaiting_user' | 'polling' | 'done' | 'error';

@Component({
  selector: 'app-sign-in',
  templateUrl: './sign-in.component.html',
  styleUrls: ['./sign-in.component.css']
})
export class SignInComponent implements OnInit, OnDestroy {

  step: AuthStep = 'idle';
  userCode = '';
  verificationUri = '';
  errorMessage = '';
  faGithub = faGithub;

  private pollSub?: Subscription;

  constructor(private auth: GithubAuthService, private router: Router) {}

  ngOnInit(): void {
    if (this.auth.isLoggedIn) {
      this.router.navigate(['_']);
    }
  }

  startDeviceFlow(): void {
    this.step = 'awaiting_user';
    this.errorMessage = '';

    this.auth.requestDeviceCode().subscribe({
      next: (res: DeviceCodeResponse) => {
        this.userCode = res.user_code;
        this.verificationUri = res.verification_uri;

        this.pollSub = this.auth.pollForToken(res.device_code, res.interval).subscribe({
          next: (token: string) => {
            this.step = 'polling';
            this.auth.fetchAndStoreUser(token).subscribe({
              next: (user) => {
                this.auth.completeSignIn(token, user);
                this.step = 'done';
                setTimeout(() => this.router.navigate(['_']), 1200);
              },
              error: () => {
                this.step = 'error';
                this.errorMessage = 'Could not fetch GitHub profile. Please try again.';
              }
            });
          },
          error: (err) => {
            this.step = 'error';
            this.errorMessage = err.message || 'Authorization failed or expired.';
          }
        });
      },
      error: () => {
        this.step = 'error';
        this.errorMessage = 'Could not reach GitHub. Check that githubClientId is set in environment.ts.';
      }
    });
  }

  openVerificationUrl(): void {
    window.open(this.verificationUri, '_blank');
  }

  copyCode(): void {
    navigator.clipboard.writeText(this.userCode).catch(() => {});
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
  }
}
