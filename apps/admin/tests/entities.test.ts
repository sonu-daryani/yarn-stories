import assert from "node:assert/strict";
import { test } from "node:test";
import { ENTITIES, formatLocalDate, parseForm, parseLocalDate, parseMoney, slugify } from "../src/server/entities";

const cats = new Set(["keychains"]);
const form = (data: Record<string, string>) => (name: string) => data[name] ?? "";

test("money is read as rupees and stored as paise", () => {
  assert.equal(parseMoney("349"), 34900);
  assert.equal(parseMoney("1,299.50"), 129950);
  assert.equal(parseMoney(""), null);
  assert.equal(parseMoney("12.345"), "bad");
  assert.equal(parseMoney("-5"), "bad");
  assert.equal(parseMoney("abc"), "bad");
});

test("slugs are lowercase ascii with dashes", () => {
  assert.equal(slugify("  Crochet Keychain — Assortment!  "), "crochet-keychain-assortment");
  assert.equal(slugify("Café Bunny"), "cafe-bunny");
  assert.equal(slugify("!!!"), "");
});

test("local dates are read as India time and shown the same way", () => {
  const d = parseLocalDate("2026-12-25T10:30");
  assert.ok(d instanceof Date);
  assert.equal(d.toISOString(), "2026-12-25T05:00:00.000Z");
  assert.equal(formatLocalDate(d), "2026-12-25T10:30");
  assert.equal(parseLocalDate("nonsense"), "bad");
});

test("product form: required fields, price conversion, slug from name", () => {
  const p = ENTITIES.products;
  assert.match(parseForm(p, form({ price: "10", status: "DRAFT" }), cats).error ?? "", /Name is required/);
  const ok = parseForm(p, form({ name: "Daisy Keychain", price: "129", status: "PUBLISHED", category_id: "keychains", image_urls: "https://x.test/a.jpg\nhttps://x.test/b.jpg" }), cats);
  assert.equal(ok.error, undefined);
  assert.equal(ok.values.price, 12900);
  assert.equal(ok.values.slug, "daisy-keychain");
  assert.deepEqual(ok.values.image_urls, ["https://x.test/a.jpg", "https://x.test/b.jpg"]);
  assert.match(parseForm(p, form({ name: "A", price: "1", status: "DRAFT", category_id: "nope" }), cats).error ?? "", /choose one/);
  assert.match(parseForm(p, form({ name: "A", price: "1", status: "BOGUS" }), cats).error ?? "", /choose one/);
  assert.match(parseForm(p, form({ name: "A", price: "1", status: "DRAFT", image_urls: "http://insecure.test/a.jpg" }), cats).error ?? "", /https/);
  assert.match(parseForm(p, form({ name: "A", price: "1", status: "DRAFT", image_urls: "javascript:alert(1)" }), cats).error ?? "", /https/);
});

test("coupon form: code rules and discount checks", () => {
  const c = ENTITIES.coupons;
  const base = { code: "welcome10", discount_type: "PERCENT", discount_value: "10", is_active: "on" };
  const ok = parseForm(c, form(base), cats);
  assert.equal(ok.error, undefined);
  assert.equal(ok.values.code, "WELCOME10");
  assert.match(parseForm(c, form({ ...base, discount_value: "150" }), cats).error ?? "", /1 to 100/);
  assert.match(parseForm(c, form({ ...base, code: "a b" }), cats).error ?? "", /letters, numbers/i);
  const fixed = parseForm(c, form({ ...base, discount_type: "FIXED", discount_value: "75" }), cats);
  assert.equal(fixed.values.discount_value, 7500);
  assert.match(parseForm(c, form({ ...base, starts_at: "2026-12-25T10:00", expires_at: "2026-12-24T10:00" }), cats).error ?? "", /after the start/);
});

test("banner links must be site paths or https", () => {
  const b = ENTITIES.banners;
  const base = { position: "HERO", theme: "CREAM", title: "Winter", status: "DRAFT" };
  assert.equal(parseForm(b, form({ ...base, cta_url: "/shop" }), cats).error, undefined);
  assert.equal(parseForm(b, form({ ...base, cta_url: "https://example.com/x" }), cats).error, undefined);
  assert.match(parseForm(b, form({ ...base, cta_url: "javascript:alert(1)" }), cats).error ?? "", /path like \/shop/);
  assert.match(parseForm(b, form({ ...base, cta_url: "//evil.test" }), cats).error ?? "", /path like \/shop/);
});

test("every entity column the saver uses is declared in its field list", () => {
  for (const e of Object.values(ENTITIES)) {
    const names = new Set(e.fields.map((f) => f.name));
    assert.ok(names.has(e.titleField), `${e.key} title field`);
    for (const f of e.fields) assert.match(f.col ?? f.name, /^[a-z][a-z0-9_]*$/, `${e.key}.${f.name} column name`);
  }
});

test("reel form: video required, empty sort order becomes 0", () => {
  const r = ENTITIES.reels;
  assert.match(parseForm(r, form({ status: "DRAFT" }), cats).error ?? "", /Video is required/);
  const ok = parseForm(r, form({ video_url: "https://x.test/a.mp4", status: "DRAFT", product_ref: "abc123" }), cats);
  assert.equal(ok.error, undefined);
  assert.equal(ok.values.sort_order, 0);
  assert.equal(ok.values.product_ref, "abc123");
  assert.match(parseForm(r, form({ video_url: "http://x.test/a.mp4", status: "DRAFT" }), cats).error ?? "", /https/);
});

test("page URL names cannot take over shop routes", () => {
  const p = ENTITIES.pages;
  const base = { title: "Shop", body: "x", status: "DRAFT" };
  assert.match(parseForm(p, form({ ...base, slug: "shop" }), cats).error ?? "", /used by the shop/);
  assert.match(parseForm(p, form({ ...base, slug: "", title: "Account" }), cats).error ?? "", /used by the shop/);
  assert.equal(parseForm(p, form({ ...base, slug: "privacy-policy" }), cats).error, undefined);
});
