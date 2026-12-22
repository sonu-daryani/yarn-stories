"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Banknote, CreditCard, ExternalLink, QrCode } from "lucide-react";
import type { CartItem } from "@/stores/cart-store";
import { brand, formatPrice, UPI_ID, whatsappUrl } from "@/lib/brand";

type Shipping = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
};

type Props = {
  total: number;
  orderNumber: string;
  shipping: Shipping;
  items: CartItem[];
  onBack: () => void;
};

const card =
  "flex w-full items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition-colors hover:border-brand-primary dark:border-[#3b2a24]";
const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-dark";

function upiLink(total: number, orderNumber: string) {
  const query = [
    `pa=${UPI_ID}`,
    `pn=${encodeURIComponent(brand.name)}`,
    `am=${total.toFixed(2)}`,
    "cu=INR",
    `tn=${encodeURIComponent(`Order ${orderNumber}`)}`,
  ].join("&");
  return `upi://pay?${query}`;
}

export function PaymentOptions({ total, orderNumber, shipping, items, onBack }: Props) {
  const [qr, setQr] = useState("");
  const [reference, setReference] = useState("");
  const link = upiLink(total, orderNumber);

  useEffect(() => {
    if (!UPI_ID) return;
    let current = true;
    QRCode.toDataURL(link, { width: 480, margin: 2 })
      .then((url) => current && setQr(url))
      .catch(() => current && setQr(""));
    return () => {
      current = false;
    };
  }, [link]);

  const orderSummary = (method: string) =>
    [
      `Order ${orderNumber} (${method})`,
      ...items.map((i) => `- ${i.name} x ${i.quantity}`),
      `Total: ${formatPrice(total)}`,
      ...(reference.trim() ? [`UPI reference: ${reference.trim()}`] : []),
      "",
      `${shipping.firstName} ${shipping.lastName}`.trim(),
      shipping.phone,
      `${shipping.address}, ${shipping.city}, ${shipping.state} ${shipping.zip}`,
      shipping.email,
    ].join("\n");

  const chatOption = (method: string, hint: string, Icon: typeof Banknote) => (
    <a
      href={whatsappUrl(orderSummary(method))}
      target="_blank"
      rel="noopener noreferrer"
      className={card}
    >
      <Icon className="h-5 w-5 shrink-0 text-brand-primary" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-brand-ink dark:text-slate-100">{method}</span>
        <span className="block text-xs text-brand-muted">{hint}</span>
      </span>
      <ExternalLink className="h-4 w-4 shrink-0 text-brand-muted" />
    </a>
  );

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold text-brand-ink dark:text-slate-100">Payment</h2>

      {UPI_ID && (
        <div className="rounded-xl border-2 border-brand-primary bg-white p-5 text-center dark:bg-[#231815]">
          <p className="flex items-center justify-center gap-2 text-sm font-semibold text-brand-ink dark:text-slate-100">
            <QrCode className="h-4 w-4 text-brand-primary" />
            Pay {formatPrice(total)} by UPI
          </p>
          {qr && (
            <Image
              src={qr}
              alt={`UPI QR code to pay ${formatPrice(total)}`}
              width={240}
              height={240}
              unoptimized
              className="mx-auto mt-3 rounded-lg bg-white"
            />
          )}
          <p className="mt-2 text-xs text-brand-muted">
            Scan with any UPI app. UPI ID: <span className="font-semibold select-all">{UPI_ID}</span>
          </p>
          <p className="text-xs text-brand-muted">Order {orderNumber}</p>
          <a href={link} className={`${primaryButton} mt-3 sm:hidden`}>
            Open UPI app
          </a>

          <div className="mt-4 border-t border-slate-200 pt-4 text-left dark:border-[#3b2a24]">
            <label htmlFor="upi-reference" className="text-xs font-medium text-brand-ink dark:text-slate-100">
              After paying, enter the UPI reference number (optional)
            </label>
            <input
              id="upi-reference"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-primary dark:border-[#3b2a24] dark:bg-[#1a110e]"
            />
            <a
              href={whatsappUrl(orderSummary("Paid by UPI"))}
              target="_blank"
              rel="noopener noreferrer"
              className={`${primaryButton} mt-3 w-full`}
            >
              I have paid, send details on WhatsApp
            </a>
            <p className="mt-2 text-xs text-brand-muted">
              Your order is confirmed once the shop checks the payment. Attach your payment screenshot.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {chatOption("Cash on delivery", "Confirm with us on WhatsApp", Banknote)}
        {chatOption(
          UPI_ID ? "Card, net banking or other" : "UPI, card or other",
          "Arrange payment with us on WhatsApp",
          CreditCard
        )}
      </div>

      <button
        type="button"
        onClick={onBack}
        className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-medium text-brand-ink dark:border-[#3b2a24] dark:text-slate-100"
      >
        Back
      </button>
    </div>
  );
}
