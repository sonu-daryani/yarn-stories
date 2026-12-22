const currency = process.env.ADMIN_CURRENCY || "INR";
const money = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency, maximumFractionDigits: 2 });

export const formatMoney = (value: string | number | null | undefined) => money.format(Number(value ?? 0));

export const formatDate = (value: Date | string | null | undefined) =>
  value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—";
