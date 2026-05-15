import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({ selector: 'app-verify-email', template: '' })
export class VerifyEmailComponent {
  constructor(private router: Router) { this.router.navigate(['sign-in']); }
}
