export const FREE_SHIPPING_THRESHOLD = 2999;
export const STANDARD_SHIPPING_FEE = 149;
export const TAX_RATE = 0.18;

/**
 * Round monetary amount to 2 decimal places.
 * @param {number} value
 * @returns {number}
 */
export function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Compute authoritative order pricing in INR from server-verified items.
 * @param {Array<{price: number, quantity: number}>} items
 */
export function calculateOrderTotals(items) {
  const itemsPrice = roundMoney(
    items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0)
  );
  const shippingPrice =
    itemsPrice === 0 || itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const taxPrice = roundMoney(itemsPrice * TAX_RATE);
  const totalPrice = roundMoney(itemsPrice + shippingPrice + taxPrice);

  return {
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice
  };
}
