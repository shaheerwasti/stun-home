
import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import * as _ from 'lodash';
import { from } from 'rxjs';
@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css']
})
export class ModalComponent implements OnInit {

  story: any =[];
  show: boolean = true;
  constructor(
    public dialogRef: MatDialogRef<ModalComponent>,
    @Inject(MAT_DIALOG_DATA) private modalData: any,
  ) {
    //console.log(new DOMParser().parseFromString(this.modalData.data.content.rendered, 'text/html').body.innerText)
    //console.log(this.modalData.data);
    if(this.modalData.data.status !=404 && this.modalData.data.ok != false)
    {
      this.show = false;

      var bod = new DOMParser().parseFromString(this.modalData.data.content.rendered, 'text/html').body.innerText;

      this.story = {
        title: this.modalData.data.title.rendered,
        content: bod
      }
    
    }
    else{
      this.show = true;
    }
    

    console.log(this.story);
  }

  ngOnInit() {}

  actionFunction() {
    this.closeModal();
  }

  closeModal() {
    this.dialogRef.close();
  }

}