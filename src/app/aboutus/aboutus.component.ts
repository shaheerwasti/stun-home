import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import * as _ from 'lodash';
import { ApiService } from '../services/api.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { Meta } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { GoogleTagManagerService } from 'angular-google-tag-manager';
import dateFormat from 'dateformat';

@Component({
  selector: 'app-aboutus',
  templateUrl: './aboutus.component.html',
  styleUrls: ['./aboutus.component.css']
})
export class AboutusComponent implements OnInit {
  @Output() toggle: EventEmitter<any> = new EventEmitter();
  datetime: any = [];
  breakpoint: number = 3;

  constructor(
    private api: ApiService,
    private ngxService: NgxUiLoaderService,
    private meta: Meta,
    private router: Router,
    private gtmService: GoogleTagManagerService
  ) {
    this.meta.addTag({ name: 'description', content: 'Register your newsroom with our network to increase 10% viewership in just first month for free' });
    this.meta.addTag({ name: 'author', content: 'Storytellers Union' });
  }

  ngOnInit(): void {
    this.ngxService.start();
    const timedifference = new Date().toString();
    const parts = _.split(timedifference, 'GMT');
    const region = 'GMT ' + parts[1];
    this.getDateTime(region);

    this.router.events.forEach(item => {
      if (item instanceof NavigationEnd) {
        this.gtmService.pushTag({ event: 'AboutUs-page', pageName: item.url });
      }
    });
  }

  getDateTime(zone: string): void {
    this.api.getIPAddress().subscribe((res: any) => {
      const now1 = new Date();
      const datastamp = dateFormat(now1, 'dddd, mmmm dS, yyyy, h:MM:ss TT');
      this.datetime = { now: datastamp, ip: res.ip, reg: zone };
      this.ngxService.stop();
    });
  }
}
