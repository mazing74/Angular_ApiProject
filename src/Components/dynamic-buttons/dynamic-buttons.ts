import { Component, Input, Output,EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dynamic-buttons',
  imports: [],
  templateUrl: './dynamic-buttons.html',
  styleUrl: './dynamic-buttons.css',
})
export class DynamicButtons {
@Input()stock:number;
@Input()title:string;
@Output() btnClick = new EventEmitter<void>();
constructor(){
this.stock=0;
this.title='';
}
  handleClick() {
    this.btnClick.emit();
  }

}
