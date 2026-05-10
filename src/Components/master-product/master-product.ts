import { Component } from '@angular/core';
import { Body } from '../body/body';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-master-product',
  imports: [Body,FormsModule,CurrencyPipe],
  templateUrl: './master-product.html',
  styleUrl: './master-product.css',
})
export class MasterProduct {

  selectedCategory:string;
  totalparent:number=0;

  constructor() {
this.selectedCategory='all';
  }
  recivedTotalPrice(data:any){
this.totalparent=data;
  }
}
