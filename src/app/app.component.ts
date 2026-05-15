import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { GoogleTagManagerService } from 'angular-google-tag-manager';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'storytellers-union';

  constructor(private router: Router, private gtmService: GoogleTagManagerService) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.gtmService.pushTag({ event: 'page', pageName: event.url });
      }
    });
  }
}
