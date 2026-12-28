import { describe, expect, it } from 'vitest';
import { calculateOrderPricing, rupeesToPaise } from './pricing.js';

const price = (eligibleRupees: number, itemCount = 1) => calculateOrderPricing({
  lineTotalsPaise: [rupeesToPaise(eligibleRupees)], itemCount,
  discountTwo: 0, discountThree: 0, freeShippingThreshold: 999, shippingFee: 100,
});

describe('standard delivery policy', () => {
  it('charges ₹100 just below the threshold', () => expect(price(998.99).shippingPaise).toBe(10_000));
  it('is free at exactly ₹999', () => expect(price(999).shippingPaise).toBe(0));
  it('is free above ₹999', () => expect(price(999.01).shippingPaise).toBe(0));
  it('never charges an empty cart', () => expect(price(0, 0).shippingPaise).toBe(0));
});

describe('automatic discount', () => {
  const discounted = (rupees: number, itemCount: number) => calculateOrderPricing({
    lineTotalsPaise: [rupeesToPaise(rupees)], itemCount,
    discountTwo: 10, discountThree: 15, freeShippingThreshold: 999, shippingFee: 100,
  });
  it('rounds the discount up to a whole rupee so a cash total has no paise', () => {
    const result = discounted(1277, 3);
    expect(result.discountPaise).toBe(19_200);
    expect(result.totalPaise).toBe(108_500);
  });
  it('leaves an exact discount alone', () => expect(discounted(1000, 2).discountPaise).toBe(10_000));
  it('gives no discount on a single item', () => expect(discounted(1277, 1).discountPaise).toBe(0));
});
