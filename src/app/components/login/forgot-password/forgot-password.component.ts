import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({ selector: 'app-forgot-password', template: '' })
export class ForgotPasswordComponent {
  constructor(private router: Router) { this.router.navigate(['sign-in']); }
}
