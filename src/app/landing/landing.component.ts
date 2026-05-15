import { Component, OnInit,ChangeDetectorRef,OnDestroy,HostListener, AfterViewInit} from '@angular/core';
import * as moment from 'moment'; 
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import { DataService } from "../services/data.service";
import { TrendsSnackbarComponent } from '../components/extras/trends-snackbar/trends-snackbar.component';
import * as _ from 'lodash';
import * as R from 'ramda';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { Meta } from '@angular/platform-browser';
import { NavigationEnd, Router ,ActivatedRoute} from '@angular/router';
import { GoogleTagManagerService } from 'angular-google-tag-manager';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ModalComponent } from '../components/modal/modal.component';

import {MediaMatcher} from '@angular/cdk/layout';
import {newsroom} from '../shared/nr';
import {whereOnEarthid} from '../shared/woeid';
import { Story } from '../shared/story';
import { forbiddenNamesValidator as RequireMatch } from '../shared/requireMatch';
//const googleTrends = require('google-trends-api');
import {FormGroup,FormControl,Validators,ValidatorFn,AbstractControl} from '@angular/forms';
import {MatSnackBar} from '@angular/material/snack-bar';
import {Observable,BehaviorSubject} from 'rxjs';
import {map, startWith} from 'rxjs/operators';
import * as woeidfl from '../../assets/json/woeid.json';

import {
  state,
  style,
  transition,
  animate,
  trigger
} from "@angular/animations";
import { from,of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { ConnectionService } from 'ngx-connection-service';

export interface User {
  name: string;
}

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css'],
  animations: [
    trigger('slideInOutAnimation', [


      // route 'enter' transition
      transition(':enter', [

          // styles at start of transition
          style({
              // start with the content positioned off the right of the screen, 
              // -400% is required instead of -100% because the negative position adds to the width of the element
              right: '-400%',

              // start with background opacity set to 0 (invisible)
              backgroundColor: 'rgba(0, 0, 0, 0)'
          }),

          // animation and styles at end of transition
          animate('.5s ease-in-out', style({
              // transition the right position to 0 which slides the content into view
              right: 0,

              // transition the background opacity to 0.8 to fade it in
              backgroundColor: 'rgba(0, 0, 0, 0.8)'
          }))
      ]),

      // route 'leave' transition
      transition(':leave', [
          // animation and styles at end of transition
          animate('.5s ease-in-out', style({
              // transition the right position to -400% which slides the content out of view
              right: '-400%',

              // transition the background opacity to 0 to fade it out
              backgroundColor: 'rgba(0, 0, 0, 0)'
          }))
      ])
  ])
  ]
})

export class LandingComponent implements OnInit {

  status = '';
  isloadshow: boolean = true;
  isdivshow: boolean = false;
  isConnected = true;
  show0: boolean = false;
  show16: boolean = false;

  lightroom: boolean = true;
  errorMessage: string = '';
  datetime: any =[];
  trends: any=[];
  errors: any=[];
  nav: any=[];
  as_of: any=[];
  breakpoint: number;
  story: Story[]=[];
  newsrooms: newsroom[] =[];
  woeid:  any  = (woeidfl  as  any).default[0].data;
  wehereOnEarthId;
  sorter: newsroom[]=[];
  finalObj: any=[];
  newsroomsfake: any =[1,2,3,4,5,6,7,8,9,1,1,1,1,1,1];
  //side Navigation code//
  mobileQuery: MediaQueryList;
  private _mobileQueryListener: () => void;
  //isShow is for fetching on scroll stories
  isShow: boolean = false;
  topPosToStartShowing = 100;
  //message is part of shared data service and gets the stories for a called newsroom (child component in main/body get the message from shared data service)
  message:any;
  durationInSeconds = 5;
  myForm:FormGroup;
  myControl = new FormControl();
  options: User[] = [];
  filteredOptions: Observable<User[]>;
  @HostListener('window:scroll', [])
    checkScroll() {
    let pos = (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop) + document.documentElement.offsetHeight;
    let max = document.documentElement.scrollHeight;
    console.log(max);
    if(pos >= max-1200 && this.isShow == false)
    {
      this.getMoreNews();
    }
  }
  
  constructor(private api: ApiService,private ngxService: NgxUiLoaderService,private meta: Meta, private route: ActivatedRoute, private gtmService: GoogleTagManagerService, public matDialog: MatDialog,changeDetectorRef: ChangeDetectorRef, media: MediaMatcher,public authService: AuthService,private data: DataService,private connectionService:ConnectionService,private _snackBar: MatSnackBar) {
    //SEO TAGS
    this.meta.addTag({ name: 'description', content: 'Register your newsroom with our network to increase 10% viewership in just first month for free' });
    this.meta.addTag({ name: 'author', content: 'Storytellers Union' });
    this.meta.addTag({ name: 'keywords', content: 'storytelling, International Storytellers Union of Pakistan (ISUOP), (ISUOP) ,online stories, marketing, storyteller, Storytellersunion Pakistan, SEO, Chitraltoday.net, dailytimes.com.pk, dailygwadartimes.com, dailykarachitimes.com, Digital, Project, Management, News, International, Brading, news.com.pk, eutimes.net, thefrontierpost.com, Integration, islamabadpost.com.pk, lhrtimes.com, khaber.pk, Reimagining, dreams, latest, Understanding, advertising, Sustainability, trenting, Trust, leadership, tech , news, blogs, honesty, technical , Google, analytics, narratives, independent ,Idea, generation,  productivity, Keywords, in search' });
    //Analytics Log Event
    // analytics removed (Firebase eliminated)
    
    //Side Navigation
    this.mobileQuery = media.matchMedia('(max-width: 600px)');
    this._mobileQueryListener = () => changeDetectorRef.detectChanges();
    this.mobileQuery.addListener(this._mobileQueryListener);

    this.connectionService.monitor().subscribe((state: any) => {
      this.isConnected = state?.hasNetworkConnection ?? state ?? true;
      if (this.isConnected) {
        this.status = "ONLINE";
        this.getNrs();
      }
      else {
        this.status = "OFFLINE";
        this.isloadshow = this.isloadshow ? false : true;
        this.isdivshow = this.isdivshow ? false : true;
      }
    })
  
    //sharing post link model code
    if (this.route.snapshot.queryParams['id'] && this.route.snapshot.queryParams['tag']) {
      //console.log(this.route.snapshot.queryParams['id'],this.route.snapshot.queryParams['tag']);

      this.api.getSharelinkData(this.route.snapshot.queryParams['id'],this.route.snapshot.queryParams['tag']).subscribe(
        result => {
          // Handle result
          //console.log(result)
          this.openModal(result);
        },
        error => {
          console.log("open model error")
          this.errors = error;
          this.openModal(this.errors)
        },
        () => {
          // 'onCompleted' callback.
          // No errors, route to new page here
        }
      );

    }  
    // Side Navigation code
    
  
  }
  //this lister function is called when img is loaded currently not using for anything
  @HostListener("load") imageLoaded() {
    console.log("img loaded");
    
  }

  //Model for displaying the shared the story
  openModal(result) {
    const dialogConfig = new MatDialogConfig();
    // The user can't close the dialog by clicking outside its body
    dialogConfig.disableClose = true;
    dialogConfig.id = "modal-component";
    dialogConfig.height = "550px";
    dialogConfig.width = "600px";
    dialogConfig.data = {
      data: result,
    }
    // https://material.angular.io/components/dialog/overview
    const modalDialog = this.matDialog.open(ModalComponent, dialogConfig);
  }
  
  openSnackBar() {
    this._snackBar.openFromComponent(TrendsSnackbarComponent, {
      duration: this.durationInSeconds * 1000,
    });
  }
  ngOnInit(): void {
    this.getWoeid();
    //console.log(this.options);
    
    this.myForm = new FormGroup({          
      'name':new FormControl('') //note, can have up to 3 Constructor Params: default value, validators, AsyncValidators
  })

  this.myControl = new FormControl(null, [
    Validators.required,
    RequireMatch(this.woeid)
  ]);
  
    // this.ngxService.start();
    this.breakpoint = (window.innerWidth <= 1286) ? 3 : 4;
    this.getTrends(null)
    //Get all the newsrooms from the soruce
    this.getNrs();
        
    // this.filteredOptions = this.myControl.valueChanges
    // .pipe(
    //   startWith(''),
    //   map(value => typeof value === 'string' ? value : value.name),
    //   map(name => name ? this._filter(name) : this.options.slice())
    // );
    
    this.filteredOptions = this.myControl.valueChanges.pipe(
      startWith<string | User>(""),
      map(value => (typeof value === "string" ? value : value.name)),
      map(name => (name ? this._filter(name) : this.woeid.slice()))
    );
  

   
  }

  displayFn(user: User): string {
    return user && user.name ? user.name : '';
  }

  private _filter(name: string): User[] {
    const filterValue = name.toLowerCase();
    return this.woeid.filter(option => option.name.toLowerCase().indexOf(filterValue) === 0);
  }

  getWoeid(){

    //geting woeid from firestore, abbandoned due to too many read/ wirite operations
    // this.api.getWOEID().subscribe( data => {
    //   this.woeid = data.map(e =>{
    //     return{
    //       id: e.payload.doc.id,
    //       country: e.payload.doc.data()['country'],
    //       countryCode: e.payload.doc.data()['countryCode'],
    //       name: e.payload.doc.data()['name'],
    //       woeid: e.payload.doc.data()['woeid'],
    //     }
    //   })
    // })

     this.api.getwoeidFeed().subscribe( (res)=>{
      this.options = res[0].data.map(e=>{
        return{
          name: e.name
        }
      })
      //   this.woeid = res[0].data.map(e =>{
      //   return{
      //     country: e.country,
      //     countryCode: e.countryCode,
      //     name: e.name,
      //     woeid: e.woeid,
      //   }
      // })
     })
     
  
}

  //getting newsrooms data from firestore
  getNrs()
  {
    this.api.getNRs().subscribe(data => {
      this.newsrooms = data;
      const makeSort = R.sortBy(R.prop('priority'));
      this.sorter = makeSort(this.newsrooms);
    });
    
    setTimeout(() => {
      this.isloadshow = this.isloadshow ? false : true;
      this.isdivshow = this.isdivshow ? false : true; }, 3000);

  }

  //this function show be called the scroll is near end or at half of the screen to fetch more stories so the user gets a seamless exprience while scrolling
  getMoreNews(){
    //this.isShow = true;
    console.log("I am near end and I was called from getMoreNews function perform a fetch operation and toggle isShow");
  }
  //this function is invoked when a newsroom is clicked
  getNews(id,url,count,index)
  {
    this.ngxService.start();
    this.api.getnrFeed(url,count).subscribe(data=>{
      var dump =  data.message;
      //console.log(dump);
      //if the return response is not a valid json
      //in case of dunya Pakistan Firebase function api doesn't return valid json 
      //so for sanitize the response we first check if the response is ! json [A.1]
      if (this.isJson(dump[0].id)==false) {
        //there is a <center> tag at the end of the response making the entire response into ! json
        //so using ramda we split the response into pre and post <center> strings
        const dataComponents = R.split('<center>',dump);
        //console.log(dataComponents);
        //check again if the resulting split pre string is a json [B.1]
        if(this.isJson(dataComponents[0])){ 
          //if yes pase this string as json and assign to dump
          dump = JSON.parse(dataComponents[0]);//console.log(dump);
          //dumping the response into story interface
          this.story = dump.map( e =>{
          return{
           id: e.id,
           title: e.title.rendered,
           content: new DOMParser().parseFromString(e.content.rendered, 'text/html'),
           publishedAt: new Date(e.date),
           urlToImage: e._embedded['wp:featuredmedia'][0].source_url,
           url: e.link,
           slug: e.slug,
           tag: e.tag,
           author: e._embedded.author[0].name
         }
         })
        }//[B.2] if the resulting split pre string is ! a json, alert with error code "3Q45" (if case occours implement behavior)
        else{alert("We are sorry but we can't serve you the data for this page. Error Code: 3Q45")}
        this.ngxService.stop();
      }
      //[A.2] if the response is json
      else{
          this.story = dump.map( e =>{
            //Apparently when a newsroom has jetpack installed it removes 'e._embedded['wp:featuredmedia']'
            //from response and 'featured_media' is set to zero so I am checking if featured media is 0
            //I am assume ject pack is installed, so grab the image from 'e.jetpack_featured_media_url'
            if(e.featured_media==0)
            {
              return{
                id: e.id,
                title: e.title.rendered,
                content: new DOMParser().parseFromString(e.content.rendered, 'text/html'),
                publishedAt: new Date(e.date),
                urlToImage: e.jetpack_featured_media_url,
                url: e.link,
                slug: e.slug,
                tag: e.tag,
                author: e._embedded.author[0].name
              }
            }
            else if(e.featured_media> 0){
              return{
                id: e.id,
                title: e.title.rendered,
                content: new DOMParser().parseFromString(e.content.rendered, 'text/html'),
                publishedAt: new Date(e.date),
                urlToImage: e._embedded['wp:featuredmedia'][0].source_url,
                url: e.link,
                slug: e.slug,
                tag: e.tag,
                author: e._embedded.author[0].name
              }
            }
              
         })
         this.ngxService.stop();
      }
      
    },error => {
      this.errors = error;
      alert("We are unable to serve this request, please try again later");
      console.log("errors",this.errors);
      this.ngxService.stop();
    },()=>{
      //console.log(this.story);
      //console.log(this.sorter[index]);
      this.finalObj[0] = this.story;
      this.finalObj[1] = this.sorter[index];
      const tag = R.split('://',this.sorter[index].baseUrl);
      tag[0] = R.split('/',tag[1]);
      //console.log(tag[0][0]);
      this.finalObj[2] = tag[0][0];
      //console.log(this.finalObj);
      //sending the stories to the data server as share resource
      this.data.changeMessage(this.finalObj);
      this.toggle(16);
      //console.log(this.story[0].content.body.innerText);
    })
  }
  //Below functions checks if the arrgument is a valid json. if yes, it can be pass to .map()
   isJson(s) { 
     try { JSON.parse(s); return true; } catch (e) { return false; }
    };

  onResize(event) {
    this.breakpoint = (event.target.innerWidth <= 973) ? 1 : 3;
    }
  gotoTop() {
    window.scroll({ 
      top: 0, 
      left: 0, 
      behavior: 'smooth' 
    });
  }

  
  //getting twitter trends
  getTrends(vali)
  { 
    
    
    if(vali==null){
      this.wehereOnEarthId = {woeid:23424922,countryCode:"PK"};
        this.api.trendsfeedfeed(null).subscribe((res:any)=>{
        this.trends=[];  
        var dump = res[0].trends;
          this.as_of= new Date(res[0].as_of);
          for (const d of (dump as any)) {
             this.trends.push(
              { name: d.name,
                url: d.url,
                tweet_volume: d.tweet_volume
              }
             )
             //console.log(d);
          }
          //console.log(this.trends);
          //trends
        })
    }
    else
    {
      
      const woeidobj = this.woeid.filter(e => Object.values(e).some(v => String(v).includes(vali)));
      //console.log(woeidobj[0])
      this.wehereOnEarthId = woeidobj[0];
      this.api.trendsfeedfeed(woeidobj[0].woeid).subscribe((res:any)=>{
        this.trends=[];  
        var dump = res[0].trends;
          this.as_of= new Date(res[0].as_of);
          for (const d of (dump as any)) {
             this.trends.push(
              { name: d.name,
                url: d.url,
                tweet_volume: d.tweet_volume
              }
             )
             //console.log(d);
          }
          //console.log(this.trends);
          //trends
        })
    }
    
  }

  toggle(id){

   if(id==16){this.show16 = this.show16 ? false : true;}
   // console.log(id)
    this.lightroom = this.lightroom ? false : true;
    //console.log(this.show)
    this.gotoTop();
  }

  //model code extension for displaying the shared stories on landing page
  signReader()
  {
    const dialogConfig = new MatDialogConfig();
    // The user can't close the dialog by clicking outside its body
    dialogConfig.disableClose = true;
    dialogConfig.id = "modal-component";
    dialogConfig.height = "550px";
    dialogConfig.width = "600px";
    dialogConfig.data = {
     // data: result,
    }
    // https://material.angular.io/components/dialog/overview
    const modalDialog = this.matDialog.open(ModalComponent, dialogConfig);
  }

  //  ngOnDestroy(): void {
  //    this.mobileQuery.removeListener(this._mobileQueryListener);
  //    console.log('test');
  //  }

  
  
}


