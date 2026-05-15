import { Component, OnInit,ChangeDetectorRef,OnDestroy,HostListener } from '@angular/core';
import * as moment from 'moment'; 
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import * as _ from 'lodash';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { Meta } from '@angular/platform-browser';
import { NavigationEnd, Router ,ActivatedRoute} from '@angular/router';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ModalComponent } from '../../components/modal/modal.component';
import {MediaMatcher} from '@angular/cdk/layout';
import {newsroom} from '../../shared/nr';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css']
})
export class MainComponent implements OnInit {
  story: any=[];
  newsrooms: newsroom[] =[];
  constructor(private api: ApiService) { }

  ngOnInit(): void {
    // this.api.getNRs().subscribe(data => {

    //   this.story =
    //    data.map(e => {
    //     //console.log(e.payload.doc.data())
    //      return {
    //        id: e.payload.doc.id,
    //        baseUrl: e.payload.doc.data()['baseUrl'],
    //        logoUrl: e.payload.doc.data()['logoUrl'],
    //        nrName: e.payload.doc.data()['nrName'],
    //        storyCount: e.payload.doc.data()['storyCount'],
    //      };
    //   })
    //   //console.log(this.story);
    //   this.newsrooms.push(this.story)
    // });
    // console.log(this.newsrooms);
      
    }
  }


