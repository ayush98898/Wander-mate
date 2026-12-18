/*
 * Razorpay, through its REST API and Standard Checkout. Card details are typed
 * into Razorpay's own form; this site never sees or stores card numbers, CVV
 * or expiry (RBI rules). Every payment is confirmed server-side: the browser's
 * success callback is checked against its signature and then re-read from
 * Razorpay before a booking is confirmed.
 */

import { createHmac, timingSafeEqual } from "node:crypto";

const API = "https://api.razorpay.com/v1";

export function razorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

function auth() {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) throw new Error("Razorpay is not configured");
  return "Basic " + Buffer.from(`${id}:${secret}`).toString("base64");
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: auth(), "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: { description?: string } };
  if (!res.ok) throw new Error(`Razorpay ${method} ${path}: ${res.status} ${json.error?.description ?? ""}`.trim());
  return json;
}

export type RzpOrder = { id: string; amount: number; currency: string; receipt: string; status: string };
export type RzpPayment = { id: string; order_id: string; amount: number; currency: string; status: string; method: string; captured: boolean };
export type RzpRefund = { id: string; payment_id: string; amount: number; status: string; notes?: Record<string, string> };

export const razorpay = {
  createOrder: (amount: number, receipt: string, notes: Record<string, string>) =>
    call<RzpOrder>("POST", "/orders", { amount, currency: "INR", receipt, notes, payment_capture: 1 }),
  fetchPayment: (id: string) => call<RzpPayment>("GET", `/payments/${encodeURIComponent(id)}`),
  listRefunds: (paymentId: string) => call<{ items: RzpRefund[] }>("GET", `/payments/${encodeURIComponent(paymentId)}/refunds`),
  refund: (paymentId: string, amount: number, notes: Record<string, string>) =>
    call<RzpRefund>("POST", `/payments/${encodeURIComponent(paymentId)}/refund`, { amount, speed: "normal", notes }),
};

const safeEqualHex = (a: string, b: string) => {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Signature Razorpay Checkout returns to the browser: HMAC-SHA256(order_id|payment_id, key secret). */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string, secret = process.env.RAZORPAY_KEY_SECRET) {
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/** X-Razorpay-Signature on webhooks: HMAC-SHA256(raw body, webhook secret). */
export function verifyWebhookSignature(rawBody: string, signature: string | null, secret = process.env.RAZORPAY_WEBHOOK_SECRET) {
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
