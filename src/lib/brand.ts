/** Single place for Yarn Stories brand details and store settings. */
export const brand = {
  name: "Yarn Stories",
  tagline: "Handmade with love",
  instagramHandle: "@yarn_.stories",
  instagramUrl: "https://www.instagram.com/yarn_.stories",
  email: "yarn.stories19@gmail.com",
};

// PLACEHOLDER store policy: confirm these with the shop owner.
export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_COST = 79;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function formatPrice(amount: number): string {
  return inr.format(amount);
}
