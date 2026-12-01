/** Single place for Yarn Stories brand details and store settings. */
export const brand = {
  name: "Yarn Stories",
  tagline: "Handmade with love",
  instagramHandle: "@yarn_.stories",
  instagramUrl: "https://www.instagram.com/yarn_.stories",
  email: "yarn.stories19@gmail.com",
  /** Shop WhatsApp number with country code, digits only. */
  whatsappNumber: "918400375029",
};

/** Opens a WhatsApp chat with the shop, with the message already typed. */
export function whatsappUrl(message: string): string {
  return `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// The owner's UPI ID, shown inside the checkout QR (public by design).
// NEXT_PUBLIC_UPI_ID overrides it, e.g. to use another account while testing.
export const UPI_ID = (process.env.NEXT_PUBLIC_UPI_ID || "komalsharma19081999-1@okhdfcbank").trim();

// Delivery rule: free from this order value, otherwise a flat fee.
export const FREE_SHIPPING_THRESHOLD = 1599;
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

/** Public address of the site, used for absolute links in share previews and the sitemap. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://yarn-stories.vercel.app").replace(/\/$/, "");

export const SITE_DESCRIPTION =
  "Handmade crochet keychains, plushies, accessories, home and car decor, and custom orders from Yarn Stories.";

/** Link preview image: a screenshot of the home page. Use a new file name when replacing it. */
const shareImagePath = "/og/yarn-stories-home-v2.jpg";

export const SHARE_IMAGE = {
  url: shareImagePath,
  secureUrl: `${SITE_URL}${shareImagePath}`,
  type: "image/jpeg",
  width: 1200,
  height: 630,
  alt: "Yarn Stories home page: handmade crochet, made with love",
};
