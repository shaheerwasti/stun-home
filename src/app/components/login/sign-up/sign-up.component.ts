import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({ selector: 'app-sign-up', template: '' })
export class SignUpComponent {
  constructor(private router: Router) { this.router.navigate(['sign-in']); }
}
