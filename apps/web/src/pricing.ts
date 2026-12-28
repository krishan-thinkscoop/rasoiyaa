import type { CartLine, Product } from './types';

export const selectedVariant = (product: Product, title: string) =>
  product.variants?.find(variant => variant.title === title) || product.variants?.[0];

export const lineUnitPrice = (line: CartLine) => selectedVariant(line.product, line.variantTitle)?.price ?? line.product.price;
export const lineCompareAt = (product: Product, title: string) => selectedVariant(product, title)?.compareAt ?? product.compareAt;

export function calculateCart(cart: CartLine[], settings: {discountTwo:number;discountThree:number;freeShippingThreshold:number;shippingFee:number}) {
  const subtotalPaise = cart.reduce((sum, line) => sum + Math.round(lineUnitPrice(line) * 100) * line.quantity, 0);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const rate = count >= 3 ? settings.discountThree : count >= 2 ? settings.discountTwo : 0;
  // Must match the server (apps/api/src/pricing.ts): the discount is rounded up to a whole rupee so a cash total never carries paise.
  const discountPaise = Math.min(subtotalPaise, Math.ceil(subtotalPaise * rate / 10000) * 100);
  const eligiblePaise = subtotalPaise - discountPaise;
  const thresholdPaise = Math.round(settings.freeShippingThreshold * 100);
  const shippingPaise = count > 0 && eligiblePaise < thresholdPaise ? Math.round(settings.shippingFee * 100) : 0;
  return {count,rate,subtotal:subtotalPaise/100,discount:discountPaise/100,afterDiscount:eligiblePaise/100,shipping:shippingPaise/100,total:(eligiblePaise+shippingPaise)/100,remaining:Math.max(0,thresholdPaise-eligiblePaise)/100};
}
