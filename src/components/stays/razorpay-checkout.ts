"use client";

/*
 * Razorpay Standard Checkout: card, UPI and bank details are entered in
 * Razorpay's own window, never on this site.
 */

type RzpSuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

type RzpOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: "INR";
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (r: RzpSuccess) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (o: RzpOptions) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Couldn't load the payment window. Check your connection and try again."));
    document.body.appendChild(s);
  });
}

/** Open the payment window; resolves with the signed result, or null if the guest closed it. */
export async function payWithRazorpay(o: {
  keyId: string;
  orderId: string;
  amount: number;
  description: string;
  prefill: { name: string; email: string; contact: string };
}): Promise<RzpSuccess | null> {
  await loadScript();
  return new Promise((resolve) => {
    const rzp = new window.Razorpay!({
      key: o.keyId,
      order_id: o.orderId,
      amount: o.amount,
      currency: "INR",
      name: "WanderMate Curated Stays",
      description: o.description,
      prefill: o.prefill,
      theme: { color: "#072268" },
      handler: (r) => resolve(r),
      modal: { ondismiss: () => resolve(null) },
    });
    rzp.open();
  });
}
