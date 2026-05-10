import { Component } from '@angular/core';
import { StoreData } from '../../Models/store-data';

@Component({
  selector: 'app-slider-component',
  imports: [],
  templateUrl: './slider-component.html',
  styleUrl: './slider-component.css',
})
export class SliderComponent {
  storeData:StoreData;
  coursename:string;
  isAppear:boolean;
    currentIndex: number;
      intervalId: any;


constructor( ) {
this.coursename="ITI";
this.storeData=new StoreData(
  [
    'https://picsum.photos/id/1015/600/300',
    'https://picsum.photos/id/1016/600/300',
    'https://picsum.photos/id/1018/600/300',
    'https://picsum.photos/id/1020/600/300'
  ]
  );
  this.isAppear=false;
this.currentIndex=0;
}

  start() {
    this.intervalId = setInterval(() => {
      this.next();
    }, 2000);
  }

  stop() {
    clearInterval(this.intervalId);
  }
 next() {
    this.currentIndex = (this.currentIndex + 1) % this.storeData.images.length;
  }
    prev() {
    this.currentIndex =
      (this.currentIndex - 1 + this.storeData.images.length) % this.storeData.images.length;
  }
toggleimg(){
  this.isAppear=!this.isAppear
}


}
