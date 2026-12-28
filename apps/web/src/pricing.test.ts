import { describe, expect, it } from 'vitest';
import { calculateCart } from './pricing';
import type { CartLine } from './types';

const settings={discountTwo:0,discountThree:0,freeShippingThreshold:999,shippingFee:100};
const cart=(price:number):CartLine[]=>[{quantity:1,variantTitle:'400 g',product:{_id:'1',title:'Aam ka Achaar',slug:'aam',subtitle:'',description:'',price,image:'',images:[],category:'Achaar',collections:[],flavors:[],features:[],rating:4.8,reviewsCount:300,available:true,compareAt:price,options:[],variants:[{_id:'v1',title:'400 g',price,compareAt:price,stock:10,sku:'GKS-1',netQuantity:'400 g',weightGrams:400}]}}];

describe('cart delivery policy',()=>{
  it('charges below ₹999',()=>expect(calculateCart(cart(998.99),settings).shipping).toBe(100));
  it('is free at ₹999',()=>expect(calculateCart(cart(999),settings).shipping).toBe(0));
  it('is free above ₹999',()=>expect(calculateCart(cart(999.01),settings).shipping).toBe(0));
  it('does not charge an empty bag',()=>expect(calculateCart([],settings).shipping).toBe(0));
});

describe('automatic discount',()=>{
  const offer={discountTwo:10,discountThree:15,freeShippingThreshold:999,shippingFee:100};
  it('matches the server: rounded up to a whole rupee',()=>{
    const lines=cart(1277).map(line=>({...line,quantity:3}));
    const result=calculateCart(lines,offer);
    expect(result.discount).toBe(575);
    expect(result.total).toBe(3256);
  });
});
