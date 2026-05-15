import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import * as _ from 'lodash';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ApiService } from '../../../services/api.service';
import { MediaMatcher } from '@angular/cdk/layout';
import { AuthService } from '../../../services/auth.service';
import dateFormat from 'dateformat';

@Component({
  selector: 'app-sidehead',
  templateUrl: './sidehead.component.html',
  styleUrls: ['./sidehead.component.css']
})
export class SideheadComponent implements OnInit {
  show0: boolean = false;
  datetime: any = {};
  errors: any;
  nav: any = [];
  mobileQuery: MediaQueryList;
  landingroom: boolean = true;
  private _mobileQueryListener: () => void;

  constructor(
    private api: ApiService,
    private ngxService: NgxUiLoaderService,
    changeDetectorRef: ChangeDetectorRef,
    media: MediaMatcher,
    public authService: AuthService
  ) {
    this.mobileQuery = media.matchMedia('(max-width: 600px)');
    this._mobileQueryListener = () => changeDetectorRef.detectChanges();
    this.mobileQuery.addListener(this._mobileQueryListener);
  }

  ngOnInit(): void {
    const timedifference = new Date().toString();
    const parts = _.split(timedifference, 'GMT');
    const region = 'GMT ' + parts[1];
    this.getDateTime(region);
    this.nav = [{ item: 'Home', link: '/_' }, { item: 'Story Finder', link: '/fooler' }];
  }

  getDateTime(zone: string): void {
    this.api.getIPAddress().subscribe(
      (res: any) => {
        const now1 = new Date();
        const datastamp = dateFormat(now1, 'dddd, mmmm dS, yyyy, h:MM:ss TT');
        this.datetime = { now: datastamp, ip: res.ip, reg: zone, timesstamp: Date.now() };
        localStorage.setItem('dipt', JSON.stringify(this.datetime));
      },
      (error) => {
        this.errors = error;
        this.getDateTime(zone);
      }
    );
  }

  toggle(id: number): void {
    if (id === 0) { this.show0 = !this.show0; }
    this.landingroom = !this.landingroom;
  }
}
