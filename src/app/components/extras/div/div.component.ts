import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormControl, FormGroup} from '@angular/forms';
import { Subscription } from 'rxjs';
import { ApiService } from '../../../services/api.service';
import * as _ from 'lodash';
import { Fool } from '../../../shared/fool';
import { NgxUiLoaderService } from 'ngx-ui-loader';
@Component({
  selector: 'app-div',
  templateUrl: './div.component.html',
  styleUrls: ['./div.component.css']
})
export class DivComponent implements OnInit {

  searchSubscription: Subscription;
  options: FormGroup;
  hideRequiredControl = new FormControl(false);
  floatLabelControl = new FormControl('auto');
  public form: any;
  formattedMessage:string;  
  Fool: Fool[] =[];
  searchParams: any = [];
  gas: any;

  constructor(private fb: FormBuilder,private api: ApiService,private ngxService: NgxUiLoaderService) {
    this.options = fb.group({
      hideRequired: this.hideRequiredControl,
      floatLabel: this.floatLabelControl,
    });
  }

  get Search() { return this.options.get('search').value; }

  ngOnInit(): void {
    this.ngxService.start();
    this.options = this.fb.group({
      search: new FormControl({ value: '', disabled:false })
  });
   
    this.searchSubscription =

      this.options.get('search').valueChanges.subscribe(val => {
        this.formattedMessage = `${val}`;
        //console.log(this.formattedMessage);
      });

      var dipt = JSON.parse(localStorage.getItem('dipt'));
      //console.log(dipt);
      
      
   this.tgas();
      
    }

    tgas()
    {
      this.api.search("").subscribe((res)=>{
        this.gas = res.message;
      })
      this.ngxService.stop();
    }
  fetch()
  {
    this.ngxService.start();
      //let data = this.formattedMessage;
      this.Fool= [];
      var dipt = JSON.parse(localStorage.getItem('dipt'));
      //console.log(dipt);
      this.searchParams = {"ser":this.formattedMessage,"zuban":"en","dipt":dipt,"func":"search"}
      //console.log(this.searchParams);
      this.api.search(this.searchParams).subscribe(res => {
        //console.log(res);
        if(res.message=="Gas Limit Reached")
        {
          alert(res.message)
        }
        else{
        this.tgas();
        const dump = res.message.articles;
        //console.log(dump);
        //console.log(res.message);
        for (const d of (dump as any)) {
          //console.log(d);
          this.Fool.push(
          {
            author: d.author,
            content: d.content,
            description: d.description,
            publishedAt:d.publishedAt,
            source: {
                id: d.source.id,
                name: d.source.name,
            },
            title: d.title,
            url: d.url,
            urlToImage: d.urlToImage
        }
        );
        }
      }
          //console.log(this.Fool);
          this.ngxService.stop();    
   })
     
    }
//    makeSearchSnapShot(){
//       this.api.search(this.formattedMessage).subscribe(res => {
//       const dump = res.message.articles;
//       //console.log(d);
//       for (const d of (dump as any)) {
//         //console.log(d);
//         this.Fool.push(
//         {
//           author: d.author,
//           content: d.content,
//           description: d.description,
//           publishedAt:d.publishedAt,
//           source: {
//               id: d.source.id,
//               name: d.source.name,
//           },
//           title: d.title,
//           url: d.url,
//           urlToImage: d.urlToImage
//       }
//       );
//       }
//       var dipt = JSON.parse(localStorage.getItem('dipt'));
//       console.log(dipt);
//       this.searchParams = {"keyword":this.formattedMessage,"dipt":dipt,"timestamp":Date.now(),"search-results":this.Fool}
//       this.api.createSearchObj(this.searchParams)
//          {

//           console.log(res);
//           if(res.message.totalResults!=0)
//           {
//             this.api.updateGasVal();
//           }
          
            
//          };
     
//          console.log(this.Fool);
      
//  })
        
//   }

}
