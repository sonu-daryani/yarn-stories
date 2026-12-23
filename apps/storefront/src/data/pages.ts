import { brand, FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "@/lib/brand";

export type SitePage = { slug: string; title: string; body: string; metaDescription: string };

const email = brand.email;
const whatsapp = `+${brand.whatsappNumber.slice(0, 2)} ${brand.whatsappNumber.slice(2)}`;
const updated = "December 2026";

// The pages the shop ships with. Once a page with the same URL name exists in the
// admin portal, that one is shown instead and these are ignored.
export const sitePages: SitePage[] = [
  {
    slug: "privacy-policy",
    title: "Privacy policy",
    metaDescription: "What KS Yarn Tales collects when you shop, why, and how it is kept safe.",
    body: `Last updated: ${updated}

KS Yarn Tales is a small handmade crochet shop in India. This page explains what we collect when you use ksyarntales.com, what we do with it and what your choices are.

## What we collect

- Account details: your name, email address and a password. The password is stored only as a salted hash, so we cannot read it.
- Delivery details: name, phone number, address, city, state and PIN code that you type at checkout or save in your account.
- Order details: what you ordered, the amounts, the status and the date.
- Wishlist: the products you save while signed in.
- Newsletter: your email address, if you subscribe.
- Messages: what you send us on WhatsApp, Instagram or email.

## What we do not collect

We do not see or store your card number, UPI PIN or bank details. Payments are handled by the payment provider you choose at checkout (PayPal, Stripe or UPI), under their own privacy policies.

## How we use it

- To take, pack, ship and support your order.
- To keep you signed in and show your past orders and addresses.
- To reply when you contact us.
- To send the newsletter, only if you subscribed. Every email has an unsubscribe link.
- To prevent fraud and abuse, for example by limiting repeated sign-in attempts.

We do not sell your information and we do not show ads based on it. We do not run advertising or analytics trackers on the site.

## Cookies and local storage

- A sign-in cookie keeps you logged in. It is needed for your account to work.
- Your cart and theme choice are saved in your browser, on your device only.

## Who sees your data

- Our hosting and database providers, who store it for us (Vercel and Neon).
- The courier, who receives your name, phone number and address so the parcel can be delivered.
- Your payment provider, for the payment itself.
- Authorities, when the law requires it.

## How long we keep it

Account and order records are kept while your account is open and for as long as tax and accounting rules require. You can ask us to delete your account at any time. Order records we must keep by law are kept, with the rest removed.

## Your choices

You can see and edit your name, email and addresses in your account. You can ask us for a copy of your data, a correction, or deletion by writing to ${email}. We reply within 30 days.

## Children

The shop is not meant for children under 13, and we do not knowingly collect their data.

## Changes

If this policy changes in a way that matters, we will update the date at the top and, for big changes, tell account holders by email.

## Contact

${email} or WhatsApp ${whatsapp}.`,
  },
  {
    slug: "terms-and-conditions",
    title: "Terms and conditions",
    metaDescription: "The rules for buying from KS Yarn Tales: orders, prices, payment, handmade variation and more.",
    body: `Last updated: ${updated}

By placing an order on ksyarntales.com you agree to these terms. Please read them with our [shipping policy](/shipping-policy) and [refund and return policy](/refund-and-return-policy).

## About us

KS Yarn Tales is a handmade crochet shop in India. You can reach us at ${email} or on WhatsApp at ${whatsapp}.

## Orders

- An order is confirmed when payment is received or, for UPI, when we have matched your payment to the order.
- We may cancel an order and refund you in full if an item is out of stock, a price is wrong, or we cannot deliver to your address. We will tell you by email or WhatsApp.
- Please check your delivery details before paying. We cannot change an address once the parcel has been handed to the courier.

## Prices and payment

- Prices are in Indian rupees (INR) and include applicable taxes unless stated otherwise.
- Delivery is ${SHIPPING_COST} rupees, and free on orders of ${FREE_SHIPPING_THRESHOLD} rupees or more.
- We take PayPal, card payments through Stripe, and UPI. The price you pay is the price we work out on our server when you place the order.
- Discount codes work only as described with the code, cannot be combined unless we say so, and can be withdrawn at any time.

## Handmade products

Every piece is crocheted by hand. Small differences in size, shape, stitch and colour between pieces and the photos are normal and are part of what handmade means. Screens also show colours differently.

## Custom orders

Custom pieces are made for you after we agree the design, colours, size and price on WhatsApp. Because they are made to order, they cannot be returned unless they arrive damaged or are not what we agreed.

## Using the site

- Keep your password private. You are responsible for what happens under your account.
- Do not try to break, overload or scrape the site, or use it to do anything unlawful.

## Our content

The photos, text, logo and designs on this site belong to KS Yarn Tales. Please ask before using them.

## Care and safety

Crochet items are not toys for children under 3 because of small parts such as eyes and charms. Follow the [care instructions](/care-instructions) to keep your piece looking good.

## Limits of liability

We take care to make and describe things accurately. To the extent the law allows, our responsibility for any order is limited to the amount you paid for it. Nothing here limits rights you have under Indian consumer law.

## Disputes

These terms follow the laws of India. If something goes wrong, write to us first at ${email}. We will try to sort it out quickly and fairly.

## Changes

We may update these terms. The version on this page when you place an order is the one that applies to it.`,
  },
  {
    slug: "shipping-policy",
    title: "Shipping policy",
    metaDescription: "Delivery charges, packing, dispatch and tracking for KS Yarn Tales orders.",
    body: `Last updated: ${updated}

## Where we deliver

We ship across India.

## Delivery charges

- Orders of ${FREE_SHIPPING_THRESHOLD} rupees or more: free delivery.
- Orders under ${FREE_SHIPPING_THRESHOLD} rupees: a flat ${SHIPPING_COST} rupees.

The charge is shown in your cart and at checkout before you pay.

## Dispatch time

Ready items are packed and handed to the courier within 2 to 3 working days of your payment. Custom orders take longer because each one is made for you. We give you the date when we agree the order.

## Delivery time

Once dispatched, delivery usually takes 4 to 8 working days, depending on your city and PIN code. Remote areas, festivals and bad weather can add days.

## Tracking

When your parcel ships we send the courier name and tracking number by email or WhatsApp. You can also see your order status in your account.

## Packing

Pieces are packed in a clean bag inside a protective mailer or box. Gift boxes are packed so they arrive ready to give.

## If something goes wrong

- Wrong or incomplete address: tell us as early as you can. If the courier cannot deliver, the parcel may return to us and we will ask you for a new address and re-shipping charge.
- Parcel is late: message us with your order number and we will chase the courier.
- Parcel arrives damaged: see the [refund and return policy](/refund-and-return-policy).

## Contact

${email} or WhatsApp ${whatsapp}.`,
  },
  {
    slug: "refund-and-return-policy",
    title: "Refund and return policy",
    metaDescription: "Returns, exchanges, cancellations and refunds at KS Yarn Tales.",
    body: `Last updated: ${updated}

We want you to be happy with your order. Because everything is handmade in small batches, here is how returns and refunds work.

## Damaged, wrong or faulty items

If your order arrives damaged, has a fault or is not what you ordered:

1. Write to ${email} or message us on WhatsApp (${whatsapp}) within 3 days of delivery.
2. Send your order number and clear photos of the item and the parcel. A short unboxing video helps for damaged parcels.
3. We will offer a replacement or a refund, whichever you prefer. If the item is out of stock we refund you.

We cover the return shipping for these cases.

## Change of mind

Ready-made items in new, unused condition, with the packing intact, can be returned within 7 days of delivery. You pay the return shipping. Write to us first so we can tell you where to send it. Once we receive and check the item, we refund you.

## What cannot be returned

- Custom and made-to-order pieces, unless they arrive damaged or differ from what we agreed.
- Items that have been used, washed or altered.
- Items bought on a final-sale or clearance listing, if the listing says so.

## Cancelling an order

You can cancel for a full refund before the order is packed. Message us as soon as you can with your order number. Once a custom piece is started, we may keep a fair part of the payment for the work and materials already used.

## How refunds are paid

Refunds go back to the payment method you used: PayPal, card or UPI. We start the refund within 3 working days of approving it. Your bank or provider may take another 5 to 7 working days to show it.

## Exchanges

Tell us what you would like instead. If the other item costs more, you pay the difference. If it costs less, we refund the difference.

## Contact

${email} or WhatsApp ${whatsapp}.`,
  },
  {
    slug: "care-instructions",
    title: "Care instructions",
    metaDescription: "How to wash and look after crochet keychains, plushies, mufflers and decor.",
    body: `Crochet lasts for years when it is looked after. These tips work for most of our pieces.

## Washing

- Spot clean with a damp cloth and a little mild soap first.
- If it needs a full wash, hand wash in cool water with a gentle detergent. Do not wring or twist.
- Press the water out with a towel and dry flat in the shade. Direct sun fades colours, and hanging a wet piece stretches it.
- Do not tumble dry, bleach or iron.

## Plushies

Keep them away from pets and small children who may chew the eyes or nose. Plushies are for display and cuddles, not for children under 3.

## Mufflers and accessories

Store folded in a dry place. Shake out lint with a gentle brush. If a loose thread appears, snip it, do not pull it.

## Keychains and hanging decor

Keep away from heat and from the car dashboard in summer. Do not hang heavy keys on a small charm.

## Loose threads or small repairs

Write to us on WhatsApp (${whatsapp}) with a photo. We are happy to tell you how to fix it.`,
  },
  {
    slug: "faq",
    title: "Frequently asked questions",
    metaDescription: "Answers about orders, custom pieces, delivery, payment and care at KS Yarn Tales.",
    body: `## Are your products really handmade?

Yes. Every piece is crocheted by hand, so no two are exactly the same.

## Can I order something custom?

Yes. Tell us the colours, size or character you want on [WhatsApp](https://wa.me/${brand.whatsappNumber}). We will agree the design, price and date with you before we start.

## How long does delivery take?

Ready items leave in 2 to 3 working days and usually reach you in 4 to 8 working days after that. See the [shipping policy](/shipping-policy).

## How much is delivery?

${SHIPPING_COST} rupees, and free on orders of ${FREE_SHIPPING_THRESHOLD} rupees or more.

## Which payment methods do you take?

PayPal, card payments through Stripe, and UPI.

## Can I return something?

Damaged or wrong items can be replaced or refunded. Ready-made items can be returned within 7 days if unused. Custom pieces cannot be returned unless damaged. Details are in the [refund and return policy](/refund-and-return-policy).

## How do I wash my crochet piece?

Spot clean or hand wash in cool water and dry flat. See the [care instructions](/care-instructions).

## Is it safe for small children?

Our pieces have small parts and are not toys for children under 3.

## Can I send a gift directly to someone?

Yes. Enter their address at checkout and tell us on WhatsApp if you want a gift note.

## How do I track my order?

We send the tracking number when it ships, and your order status is in your account.

## I have another question

Write to ${email} or message us on WhatsApp at ${whatsapp}.`,
  },
  {
    slug: "about-us",
    title: "About us",
    metaDescription: "The story behind KS Yarn Tales: handmade crochet, made with love, one stitch at a time.",
    body: `KS Yarn Tales is a small crochet shop in India. Everything we sell, from keychains and plushies to mufflers and hanging plants, is made by hand, one stitch at a time.

## What we make

- Keychains: daisies, evil eyes, strawberries, mushrooms and more.
- Plushies: soft crochet friends.
- Accessories: scrunchies, pouches and mufflers, some packed in gift boxes.
- Home and car decor: leaves and plants that never need watering.

## Made to order

Many pieces can be made in your colours and size. If you have an idea, tell us on [WhatsApp](https://wa.me/${brand.whatsappNumber}) and we will say what is possible.

## Say hello

We share new pieces and work in progress on [Instagram](${brand.instagramUrl}) (${brand.instagramHandle}). You can also write to ${email}.`,
  },
  {
    slug: "contact-us",
    title: "Contact us",
    metaDescription: "Reach KS Yarn Tales by WhatsApp, email or Instagram.",
    body: `We reply to most messages within a day.

## WhatsApp

${whatsapp}. The quickest way to ask about an order or a custom piece. [Open WhatsApp](https://wa.me/${brand.whatsappNumber}).

## Email

${email}

## Instagram

[${brand.instagramHandle}](${brand.instagramUrl})

## When you write about an order

Please include your order number and the name you ordered under. For a damaged item, add photos.

See also: [FAQ](/faq), [shipping policy](/shipping-policy), [refund and return policy](/refund-and-return-policy).`,
  },
];

export const footerPages = sitePages.map((p) => ({ slug: p.slug, title: p.title.replace("Frequently asked questions", "FAQ") }));
