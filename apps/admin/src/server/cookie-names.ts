// Shared by proxy.ts and the server code. The __Host- prefix needs Secure, so it
// is only used in production; plain http://localhost cannot set it.
const prod = process.env.NODE_ENV === "production";

export const SESSION_COOKIE = prod ? "__Host-ks_admin" : "ks_admin";
export const PENDING_COOKIE = prod ? "__Host-ks_admin_pre" : "ks_admin_pre";
export const SETUP_COOKIE = prod ? "__Host-ks_admin_setup" : "ks_admin_setup";
