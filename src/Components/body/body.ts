import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Iproducts } from '../../Models/iproducts';
import { CurrencyPipe, DatePipe, JsonPipe, KeyValuePipe, LowerCasePipe, NgClass, NgStyle, PercentPipe, SlicePipe, TitleCasePipe, UpperCasePipe } from '@angular/common';
import { ZoomAndDarkMode } from '../../Directives/zoom-and-dark-mode';
import { FormsModule } from '@angular/forms';
import { DynamicButtons } from '../dynamic-buttons/dynamic-buttons';

@Component({
  selector: 'app-body',
  imports:
  [NgStyle,
   NgClass,
UpperCasePipe,
LowerCasePipe,
TitleCasePipe,
PercentPipe,
DatePipe,
SlicePipe,
JsonPipe,
KeyValuePipe,
CurrencyPipe,
FormsModule,
DynamicButtons
  ],
  templateUrl: './body.html',
  styleUrl: './body.css',
})
export class Body {
prdList:Iproducts[] ;
totalPrice:number;
titleOfButton:string=" Add To Cart";
@Input()reciveCatName:string;
@Output() total = new EventEmitter<number>();
constructor(){
this.reciveCatName='';
  this.totalPrice=0;
this.prdList =[
   {
      "id": 1,
      "title": "Essence Mascara Lash Princess",
      "description": "The Essence Mascara Lash Princess is a popular mascara known for its volumizing and lengthening effects.",
      "price": 9.99,
      "category": "beauty",
      "thumbnail": "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
      "rating": 2.56,
      "stock": 1
    },
    {
      "id": 2,
      "title": "Eyeshadow Palette with Mirror",
      "description": "Versatile eyeshadow palette with built-in mirror for easy use.",
      "price": 19.99,
      "category": "beauty",
      "thumbnail": "https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp",
      "rating": 2.86,
      "stock": 0
    },
    {
      "id": 3,
      "title": "Powder Canister",
      "description": "Lightweight setting powder that provides a smooth matte finish.",
      "price": 14.99,
      "category": "beauty",
      "thumbnail": "https://cdn.dummyjson.com/product-images/beauty/powder-canister/thumbnail.webp",
      "rating": 4.64,
      "stock": 89
    },
    {
      "id": 4,
      "title": "Red Lipstick",
      "description": "Bold and creamy lipstick with long-lasting vibrant color.",
      "price": 12.99,
      "category": "beauty",
      "thumbnail": "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/thumbnail.webp",
      "rating": 4.36,
      "stock": 91
    },
    {
      "id": 5,
      "title": "Red Nail Polish",
      "description": "Glossy red nail polish with quick-drying formula.",
      "price": 8.99,
      "category": "beauty",
      "thumbnail": "https://cdn.dummyjson.com/product-images/beauty/red-nail-polish/thumbnail.webp",
      "rating": 4.32,
      "stock": 79
    },
    {
      "id": 6,
      "title": "Calvin Klein CK One",
      "description": "Fresh unisex fragrance suitable for everyday use.",
      "price": 49.99,
      "category": "fragrances",
      "thumbnail": "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp",
      "rating": 4.37,
      "stock": 29
    },
    {
      "id": 7,
      "title": "Chanel Coco Noir Eau De",
      "description": "Elegant fragrance with notes of rose and sandalwood.",
      "price": 129.99,
      "category": "fragrances",
      "thumbnail": "https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/thumbnail.webp",
      "rating": 4.26,
      "stock": 58
    },
    {
      "id": 8,
      "title": "Dior J'adore",
      "description": "Luxurious floral perfume with a feminine touch.",
      "price": 89.99,
      "category": "fragrances",
      "thumbnail": "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/thumbnail.webp",
      "rating": 3.8,
      "stock": 98
    },
    {
      "id": 9,
      "title": "Dolce Shine Eau de",
      "description": "Fruity fragrance with a youthful and vibrant feel.",
      "price": 69.99,
      "category": "fragrances",
      "thumbnail": "https://cdn.dummyjson.com/product-images/fragrances/dolce-shine-eau-de/thumbnail.webp",
      "rating": 3.96,
      "stock": 4
    },
    {
      "id": 10,
      "title": "Gucci Bloom Eau de",
      "description": "Romantic floral scent with jasmine and tuberose notes.",
      "price": 79.99,
      "category": "fragrances",
      "thumbnail": "https://cdn.dummyjson.com/product-images/fragrances/gucci-bloom-eau-de/thumbnail.webp",
      "rating": 2.74,
      "stock": 91
    },

    {
      "id": 11,
      "title": "Annibale Colombo Bed",
      "description": "Luxury bed frame with elegant design.",
      "price": 1899.99,
      "category": "furniture",
      "thumbnail": "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/thumbnail.webp",
      "rating": 4.77,
      "stock": 88
    },
    {
      "id": 12,
      "title": "Annibale Colombo Sofa",
      "description": "Comfortable premium sofa for modern living rooms.",
      "price": 2499.99,
      "category": "furniture",
      "thumbnail": "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/thumbnail.webp",
      "rating": 3.92,
      "stock": 60
    },
    {
      "id": 13,
      "title": "Bedside Table African Cherry",
      "description": "Stylish bedside table with storage space.",
      "price": 299.99,
      "category": "furniture",
      "thumbnail": "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/thumbnail.webp",
      "rating": 2.87,
      "stock": 64
    },
    {
      "id": 14,
      "title": "Conference Chair",
      "description": "Ergonomic office chair with modern design.",
      "price": 499.99,
      "category": "furniture",
      "thumbnail": "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/thumbnail.webp",
      "rating": 4.88,
      "stock": 26
    },
    {
      "id": 15,
      "title": "Bathroom Sink With Mirror",
      "description": "Unique wooden sink with matching mirror.",
      "price": 799.99,
      "category": "furniture",
      "thumbnail": "https://cdn.dummyjson.com/product-images/furniture/wooden-bathroom-sink-with-mirror/thumbnail.webp",
      "rating": 3.59,
      "stock": 7
    },

    {
      "id": 16,
      "title": "Apple",
      "description": "Fresh apples perfect for snacking.",
      "price": 1.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/apple/thumbnail.webp",
      "rating": 4.19,
      "stock": 8
    },
    {
      "id": 17,
      "title": "Beef Steak",
      "description": "High-quality beef steak for grilling.",
      "price": 12.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/beef-steak/thumbnail.webp",
      "rating": 4.47,
      "stock": 86
    },
    {
      "id": 18,
      "title": "Cat Food",
      "description": "Nutritious food for cats.",
      "price": 8.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/cat-food/thumbnail.webp",
      "rating": 3.13,
      "stock": 46
    },
    {
      "id": 19,
      "title": "Chicken Meat",
      "description": "Fresh chicken meat for cooking.",
      "price": 9.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/chicken-meat/thumbnail.webp",
      "rating": 3.19,
      "stock": 97
    },
    {
      "id": 20,
      "title": "Cooking Oil",
      "description": "Multi-purpose cooking oil.",
      "price": 4.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/thumbnail.webp",
      "rating": 4.8,
      "stock": 10
    },

    {
      "id": 21,
      "title": "Cucumber",
      "description": "Fresh cucumbers ideal for salads.",
      "price": 1.49,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/cucumber/thumbnail.webp",
      "rating": 4.07,
      "stock": 84
    },
    {
      "id": 22,
      "title": "Dog Food",
      "description": "Healthy dog food rich in nutrients.",
      "price": 10.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/dog-food/thumbnail.webp",
      "rating": 4.55,
      "stock": 71
    },
    {
      "id": 23,
      "title": "Eggs",
      "description": "Fresh eggs for daily meals.",
      "price": 2.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/eggs/thumbnail.webp",
      "rating": 2.53,
      "stock": 9
    },
    {
      "id": 24,
      "title": "Fish Steak",
      "description": "Premium fish steak for healthy meals.",
      "price": 14.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/fish-steak/thumbnail.webp",
      "rating": 3.78,
      "stock": 74
    },
    {
      "id": 25,
      "title": "Green Bell Pepper",
      "description": "Fresh bell peppers full of flavor.",
      "price": 1.29,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/green-bell-pepper/thumbnail.webp",
      "rating": 3.25,
      "stock": 33
    },
    {
      "id": 26,
      "title": "Green Chili Pepper",
      "description": "Spicy chili peppers for hot dishes.",
      "price": 0.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/green-chili-pepper/thumbnail.webp",
      "rating": 3.66,
      "stock": 3
    },
    {
      "id": 27,
      "title": "Honey Jar",
      "description": "Natural honey for sweetening.",
      "price": 6.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/honey-jar/thumbnail.webp",
      "rating": 3.97,
      "stock": 34
    },
    {
      "id": 28,
      "title": "Ice Cream",
      "description": "Delicious ice cream in various flavors.",
      "price": 5.49,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/ice-cream/thumbnail.webp",
      "rating": 3.39,
      "stock": 27
    },
    {
      "id": 29,
      "title": "Juice",
      "description": "Refreshing fruit juice full of vitamins.",
      "price": 3.99,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/juice/thumbnail.webp",
      "rating": 3.94,
      "stock": 50
    },
    {
      "id": 30,
      "title": "Kiwi",
      "description": "Healthy kiwi fruit rich in nutrients.",
      "price": 2.49,
      "category": "groceries",
      "thumbnail": "https://cdn.dummyjson.com/product-images/groceries/kiwi/thumbnail.webp",
      "rating": 4.93,
      "stock": 99
    }
]

}
buyProduct(count:any,price :number)
{
this.totalPrice+=count*price;
this.total.emit(this.totalPrice);
}
decreaseQuantity(i:number){
  this.filteredProducts[i].stock = this.filteredProducts[i].stock-1;
}

 get filteredProducts() {
  if (this.reciveCatName === 'all') {
    return this.prdList;
  }
  return this.prdList.filter(
    p => p.category === this.reciveCatName
  )
}
}
