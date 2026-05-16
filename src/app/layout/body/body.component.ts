import { Component, OnInit, EventEmitter,Output, Input } from '@angular/core';
import * as _ from 'lodash';
import { Observable, throwError } from 'rxjs';
import { DataService } from "../../services/data.service";
import { Story } from '../../shared/story';
import {newsroom} from '../../shared/nr';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { faShare } from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp,faTwitter, faTelegram } from '@fortawesome/free-brands-svg-icons';

@Component({
  selector: 'app-body',
  templateUrl: './body.component.html',
  styleUrls: ['./body.component.css']
})
export class BodyComponent implements OnInit {

  message: any;
  @Output() toggle: EventEmitter<any> = new EventEmitter();
  faShare = faShare;
  faWhatsapp = faWhatsapp;
  faTelegram = faTelegram;
  faTwitter = faTwitter;
  stories: Story[]=[];
  newsroom: newsroom[] =[];
  tag: any;
  panelOpenState: boolean = false;
  shareBase = typeof window !== 'undefined' ? window.location.origin : '';
  constructor(private data: DataService) { }

  ngOnInit(): void {
    
    this.data.currentMessage.subscribe( (message) => {
      this.stories = message[0];
      this.newsroom[0] = message[1];
      this.tag = message[2]
      //console.log(this.newsroom);
      
    })
    //console.log("this messeage was prinited by body");
    this.newsroom[0]={    
      id: null,
      baseUrl: null,
      logoUrl: null,
      nrName: null,
      storyCount: null,
      priority: null
    }
      this.tag= "";
    }

  

}
