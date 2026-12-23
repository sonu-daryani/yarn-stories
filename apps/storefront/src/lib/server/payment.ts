import { dbQuery, dbSchema } from "@/lib/server/db";
import { sendOrderEmails, type MailOrder } from "@/lib/server/mailer";

type PaidRow = {
  order_number: string;
  total: string;
  subtotal: string;
  delivery_fee: string;
  customer: MailOrder["customer"] | null;
  lines: { name: string; unitPrice: number; quantity: number }[] | null;
};

/**
 * Call this from the payment provider's verified callback (webhook or capture)
 * after the provider confirms the money arrived.
 *
 * The update only matches a Pending order whose total equals the amount paid, so a
 * repeated callback finds nothing the second time and no second email goes out.
 * Returns false when no order matched; the caller should log that and not retry blindly.
 *
 * The storefront's database role cannot update these columns yet. Before this is wired
 * to a real payment route, grant it narrowly, for example
 *   GRANT UPDATE (status, payment_status, payment_ref, paid_at) ON orders TO ks_storefront;
 * or run the update through a separate trusted service.
 */
export async function confirmPayment(input: {
  orderNumber: string;
  /** Provider's payment id, kept for refunds and support. */
  paymentRef: string;
  /** Amount the provider says it collected, in rupees. */
  amountPaid: number;
}): Promise<boolean> {
  const [row] = await dbQuery<PaidRow>(
    `UPDATE ${dbSchema}.orders
        SET status = 'Processing', payment_status = 'PAID', payment_ref = $2, paid_at = now()
      WHERE order_number = $1 AND status = 'Pending' AND total = $3
  RETURNING order_number, total, subtotal, delivery_fee, customer, lines`,
    [input.orderNumber, input.paymentRef, input.amountPaid]
  );
  if (!row || !row.customer || !row.lines) return false;

  await sendOrderEmails({
    orderNumber: row.order_number,
    total: Number(row.total),
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    customer: row.customer,
    lines: row.lines,
  });
  return true;
}
