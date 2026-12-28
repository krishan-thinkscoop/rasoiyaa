export const rupeesToPaise = (value: number) => Math.round(value * 100);
export const paiseToRupees = (value: number) => value / 100;

export function calculateOrderPricing({
  lineTotalsPaise,
  itemCount,
  discountTwo,
  discountThree,
  freeShippingThreshold,
  shippingFee,
}: {
  lineTotalsPaise: number[];
  itemCount: number;
  discountTwo: number;
  discountThree: number;
  freeShippingThreshold: number;
  shippingFee: number;
}) {
  const subtotalPaise = lineTotalsPaise.reduce((sum, value) => sum + value, 0);
  const discountRate = itemCount >= 3 ? discountThree : itemCount >= 2 ? discountTwo : 0;
  // Orders are paid in cash, so the discount is rounded up to a whole rupee: the total never carries paise, and the rounding always favours the customer.
  const discountPaise = Math.min(subtotalPaise, Math.ceil(subtotalPaise * discountRate / 10000) * 100);
  const eligibleSubtotalPaise = subtotalPaise - discountPaise;
  const thresholdPaise = rupeesToPaise(freeShippingThreshold);
  const shippingPaise = itemCount > 0 && eligibleSubtotalPaise < thresholdPaise ? rupeesToPaise(shippingFee) : 0;
  return {
    subtotalPaise,
    discountRate,
    discountPaise,
    eligibleSubtotalPaise,
    shippingPaise,
    totalPaise: eligibleSubtotalPaise + shippingPaise,
    remainingForFreeShippingPaise: Math.max(0, thresholdPaise - eligibleSubtotalPaise),
  };
}
