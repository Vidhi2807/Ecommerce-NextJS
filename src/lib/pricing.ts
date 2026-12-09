export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export function calculateOrderTotals(subtotal: number) {
  const roundedSubtotal = Math.round(subtotal * 100) / 100;
  const shippingFee = calculateShippingFee(roundedSubtotal);
  const total = Math.round((roundedSubtotal + shippingFee) * 100) / 100;
  return {
    subtotal: roundedSubtotal,
    shippingFee,
    total,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}
