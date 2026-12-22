/*
 * Policy pages for Curated Stays. DRAFT wording written to the brief's
 * checklist: WanderMate's lawyer must review and replace it before launch.
 * The legal entity is fixed in code; contacts, the grievance officer and the
 * booking rules come from the admin Settings page.
 */

import { legalEntity } from "@/lib/content";

import { standardPolicy } from "./quote";
import type { StaysSettings } from "./settings";

export const company = (s: StaysSettings) => ({
  legalName: legalEntity.name,
  address: legalEntity.address,
  gstin: legalEntity.gstin,
  email: s.contacts.supportEmail,
  phone: s.contacts.supportPhone,
  grievance: {
    name: s.grievance.name || "[Grievance officer to be appointed]",
    designation: s.grievance.designation || "Grievance Officer",
    email: s.grievance.email || s.contacts.supportEmail,
    phone: s.grievance.phone || s.contacts.supportPhone,
  },
  privacyEmail: process.env.STAYS_PRIVACY_EMAIL ?? s.contacts.supportEmail,
  darkPatternCertificate: process.env.STAYS_DARK_PATTERN_CERT_URL ?? null,
});

export type LegalPage = { slug: string; title: string; intro: string; sections: { h: string; p: string[] }[] };

export function legalPages(s: StaysSettings): LegalPage[] {
  const c = company(s);
  const pay = s.payment;
  const advance = `${pay.advanceBps / 100}%`;
  const standard = standardPolicy(s.cancellation.standard);
  const changes = s.cancellation.festivalFreeDateChanges;
  return [
    {
      slug: "terms",
      title: "Booking terms",
      intro: "The terms that apply when you book a stay or package through WanderMate Curated Stays.",
      sections: [
        {
          h: "Who you are booking with",
          p: [
            `Curated Stays is run by ${c.legalName}, ${c.address} (GSTIN ${c.gstin}). For each stay, the hotel named on your booking provides the room and its services; WanderMate sells the stay and arranges the experiences you add.`,
            "For some hotels WanderMate buys the room and sells it to you at its own price; for others WanderMate acts for the hotel and earns a commission. Your invoice says who the supplier is.",
          ],
        },
        {
          h: "Price and payment",
          p: [
            "The price you see includes all taxes. There are no booking or convenience fees. The total on the checkout page is the amount charged.",
            `You choose how to pay at checkout: in full; ${advance} now and the rest online by ${pay.balanceDaysBefore} days before check-in${pay.payOnArrival ? `; or ${advance} now and the rest on arrival` : ""}. Bookings made within ${pay.balanceDaysBefore} days of arrival, and stays on festival dates, are paid in full.`,
            `For an online balance we send a payment link before it is due; if it is not paid by the date shown, we may cancel the booking under its cancellation policy after reminding you.${pay.payOnArrival ? " A balance due on arrival is paid to WanderMate at check-in, through our concierge's payment link or QR code, or online from Manage booking at any time before." : ""}`,
          ],
        },
        {
          h: "Confirmation",
          p: [
            "Instant bookings are confirmed when your payment is received. On-request bookings are confirmed only when the hotel accepts; if it declines or does not answer in time, you are refunded in full automatically.",
          ],
        },
        {
          h: "Cancellation and changes",
          p: [
            "The cancellation policy for your booking is shown before you pay, on your voucher and in Manage booking. You can cancel online at any time before check-in and see your refund before you confirm.",
            "If the hotel or WanderMate cancels, you get a full refund, and we will offer an alternative stay where we can (only with your agreement).",
          ],
        },
        {
          h: "At the hotel",
          p: [
            "Every guest needs a government photo ID at check-in. Guests who are not Indian nationals must show a passport and visa; the hotel registers them with the authorities (Form C).",
            "House rules, check-in and check-out times are on the property page and your voucher.",
          ],
        },
        {
          h: "Liability, law and complaints",
          p: [
            "[Liability wording to be supplied by WanderMate's lawyer.]",
            "These terms are governed by the laws of India. Complaints: see our Grievances page. Courts at Varanasi have jurisdiction, without affecting your rights under consumer protection law.",
          ],
        },
      ],
    },
    {
      slug: "cancellation",
      title: "Cancellation and refund policy",
      intro: "How cancellations and refunds work. The policy for your exact booking is shown before you pay and in Manage booking.",
      sections: [
        {
          h: "Our policies",
          p: [
            `Standard: ${standard.summary}`,
            `Festival dates (such as Dev Deepawali): non-refundable once booked.${changes > 0 ? ` You can change your dates ${changes === 1 ? "once" : `up to ${changes} times`} free of charge if the hotel has rooms on the new dates.` : ""}`,
            "Days are counted to the hotel's check-in time on your arrival date, India time.",
          ],
        },
        {
          h: "Advance bookings",
          p: ["If you paid an advance, we never keep more than you have paid, and never ask for more money because you cancelled."],
        },
        {
          h: "Refunds",
          p: [
            "Refunds go back to the original payment method through our payment gateway. We start them the same day; banks usually take 5–7 working days. You can follow the status in Manage booking.",
            "A GST credit note is issued for every refund on an invoiced booking.",
          ],
        },
        {
          h: "When we or the hotel cancel",
          p: ["You get a full refund. If the hotel cannot honour your booking, we offer a comparable stay if you want one."],
        },
      ],
    },
    {
      slug: "payments",
      title: "Payments and pricing",
      intro: "How prices, taxes and payments work on Curated Stays.",
      sections: [
        {
          h: "Prices",
          p: [
            "All prices are in Indian rupees and include GST. Any amounts shown in other currencies are for reference only; you are always charged in rupees.",
            "Hotel rooms carry GST of 5% where the room costs ₹7,500 or less a night, and 18% above that, worked out per room per night. Experiences and transfers carry the GST rate shown at checkout.",
            "We show one price: the price you pay. We don't show struck-through prices or percentage discounts.",
          ],
        },
        {
          h: "Paying",
          p: [
            "Payments are processed by Razorpay, an RBI-authorised payment aggregator: UPI, cards, net banking, wallets and EMI where available, and international cards.",
            "You enter your card or bank details in Razorpay's secure window. WanderMate never sees or stores your card number, CVV or expiry.",
            `If you pay an advance, the balance is due online ${pay.balanceDaysBefore} days before check-in (we send you a link)${pay.payOnArrival ? ", or on arrival if you chose that at checkout" : ""}.`,
          ],
        },
      ],
    },
    {
      slug: "privacy",
      title: "Privacy notice for bookings",
      intro: "What we collect when you book a stay, why, how long we keep it, who we share it with, and your rights under the Digital Personal Data Protection Act, 2023.",
      sections: [
        {
          h: "What we collect, and why",
          p: [
            "To make your booking: the lead guest's name, mobile, email and nationality, the number of adults and children, and anything you choose to add (arrival time, special requests, a business GSTIN for the invoice).",
            "We do not ask for ID or passport scans. The hotel checks ID at check-in.",
            "Payments are handled by Razorpay; we receive the payment status and method, never card details.",
          ],
        },
        {
          h: "Who we share it with",
          p: [
            "The hotel you booked (what it needs for your stay, including nationality for foreign-guest registration), the people running any experiences you add, and the services that run this website and send your messages (hosting, email, SMS and WhatsApp providers, the payment gateway), each under a data processing agreement.",
            "We never sell your data.",
          ],
        },
        {
          h: "Marketing",
          p: ["We send offers only if you tick the separate, unticked box at checkout. You can withdraw that consent at any time by replying STOP or emailing us, as easily as you gave it."],
        },
        {
          h: "How long we keep it",
          p: ["Booking and invoice records are kept for 8 years as tax law requires. Other personal data is deleted or anonymised when no longer needed. [Retention schedule to be confirmed by WanderMate's lawyer.]"],
        },
        {
          h: "Your rights",
          p: [
            `You can ask to see, correct or erase your data, withdraw consent, or nominate someone to act for you. Write to ${c.privacyEmail}. We reply within 30 days.`,
            "If something goes wrong with your data, we will tell you and the Data Protection Board of India as the law requires.",
            "If you are not satisfied with our answer, you can complain to the Data Protection Board of India.",
          ],
        },
      ],
    },
    {
      slug: "cookies",
      title: "Cookies",
      intro: "Curated Stays uses only what it needs to work.",
      sections: [
        {
          h: "What we use",
          p: [
            "No advertising or analytics cookies are set on these pages. Your browser's session storage remembers which link brought you here (for example an Instagram campaign) until you close the tab, so we can record it with your booking.",
            "Razorpay's payment window may set its own cookies to process and secure your payment.",
            "If we add analytics or advertising tags in future, they will load only after you accept them in a banner offering Accept, Reject and Customise with equal prominence.",
          ],
        },
      ],
    },
    {
      slug: "grievance",
      title: "Grievance redressal",
      intro: "How to complain, who handles it, and how fast we act.",
      sections: [
        {
          h: "Grievance officer",
          p: [`${c.grievance.name}, ${c.grievance.designation}`, `Email: ${c.grievance.email}`, `Phone: ${c.grievance.phone}`, `Address: ${c.legalName}, ${c.address}`],
        },
        {
          h: "Timelines",
          p: [
            "Every complaint gets a ticket number at once, with a copy of your complaint as we recorded it.",
            "We acknowledge it within 48 hours and resolve it within one month.",
          ],
        },
        {
          h: "If you are not satisfied",
          p: ["You can contact the National Consumer Helpline: call 1915 or visit consumerhelpline.gov.in."],
        },
      ],
    },
    {
      slug: "contact",
      title: "Contact and company details",
      intro: "Who runs Curated Stays and how to reach us.",
      sections: [
        { h: "Company", p: [c.legalName, c.address, `GSTIN: ${c.gstin}`] },
        { h: "Reach us", p: [`Phone and WhatsApp: ${c.phone}`, `Email: ${c.email}`] },
      ],
    },
    {
      slug: "reviews",
      title: "Review policy",
      intro: "How guest reviews are collected, checked and published (following IS 19000:2022).",
      sections: [
        {
          h: "Who can review",
          p: ["Only guests who completed a stay booked through us. We invite you by email after check-out."],
        },
        {
          h: "What we publish",
          p: [
            "We publish negative reviews as well as positive ones. We remove only reviews that are abusive, unlawful, about something else, or contain personal data, and we keep a record of why.",
            "We never write, buy or pay for reviews. If a guest received anything in return for a review, the review says so.",
          ],
        },
      ],
    },
    {
      slug: "accessibility",
      title: "Accessibility statement",
      intro: "We want everyone to be able to find and book a stay.",
      sections: [
        {
          h: "Our target",
          p: [
            "Curated Stays aims to meet WCAG 2.1 level AA: keyboard navigation, text alternatives for images, sufficient colour contrast, labelled form fields, and a date picker and checkout that work with screen readers.",
            "Every property page lists access details: stairs, lifts, and whether cars and autos reach the door.",
          ],
        },
        { h: "Tell us", p: [`If something doesn't work for you, write to ${c.email} or call ${c.phone} and we'll help you book.`] },
      ],
    },
    {
      slug: "fair-practices",
      title: "Fair practices",
      intro: "Our commitments under the Guidelines for Prevention and Regulation of Dark Patterns, 2023.",
      sections: [
        {
          h: "What you won't find here",
          p: [
            "No false urgency or invented scarcity: \"rooms left\" notes come from live inventory. No countdowns except the real time your room is held while you pay.",
            "Nothing pre-selected: add-ons and marketing consent start unticked. No fees that appear late: the total is shown before payment. No forced accounts, confirm-shaming, disguised ads, nagging pop-ups, trick questions or hard-to-cancel bookings.",
            "Sponsored or promoted stays are labelled \"Sponsored\". Search results are not ranked for payment unless labelled.",
          ],
        },
        {
          h: "Annual self-audit",
          p: [
            c.darkPatternCertificate
              ? `Our latest self-audit certificate: ${c.darkPatternCertificate}`
              : "[Self-audit certificate to be published here from 1 January 2027.]",
          ],
        },
      ],
    },
  ];
}
