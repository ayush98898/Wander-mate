import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { PrintButton } from "@/components/stays/print-button";
import { one } from "@/lib/stays/db";
import { checkManageKey } from "@/lib/stays/http";
import { formatINRExact, pct } from "@/lib/stays/money";

export const metadata: Metadata = { title: "Tax invoice", robots: { index: false, follow: false } };

type Party = { legal_name?: string; name?: string; address?: string; gstin?: string | null; state_code?: string; email?: string; note?: string };
type Line = { description: string; hsn_sac: string; quantity: number; taxable: number; gst_bps: number; cgst: number; sgst: number; igst: number };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };

/** GST tax invoice or credit note, printable to PDF. */
export default async function TaxDocument({ params, searchParams }: Props) {
  await connection();
  const { id } = await params;
  const { code, k } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const d = await one<{
    kind: string;
    number: string;
    booking_id: string;
    booking_code: string;
    supplier: Party;
    recipient: Party;
    place_of_supply: string;
    lines: Line[];
    taxable: number;
    cgst: number;
    sgst: number;
    igst: number;
    total: number;
    reason: string | null;
    issued_at: string;
    refers_number: string | null;
  }>(
    `SELECT t.*, b.code booking_code, r.number refers_number FROM tax_documents t JOIN bookings b ON b.id = t.booking_id
       LEFT JOIN tax_documents r ON r.id = t.refers_to WHERE t.id = $1 AND t.kind <> 'commission_invoice'`,
    [id],
  );
  if (!d || d.booking_code !== code || !checkManageKey(d.booking_id, k)) notFound();
  const credit = d.kind === "credit_note";
  const issued = new Date(d.issued_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" });
  return (
    <>
    <div aria-hidden className="h-16 bg-ink md:h-20 print:hidden" />
    <article className="mx-auto max-w-4xl bg-white px-6 pt-10 pb-16 text-sm text-ink print:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h1 className="display text-4xl">{credit ? "Credit note" : "Tax invoice"}</h1>
          <p className="mt-2">No. {d.number} · {issued}</p>
          {d.refers_number ? <p>Against invoice {d.refers_number}</p> : null}
          <p>Booking {d.booking_code} · Place of supply: state code {d.place_of_supply}</p>
          {d.reason ? <p>Reason: {d.reason}</p> : null}
        </div>
        <div className="max-w-xs text-right">
          <p className="font-medium">{d.supplier.legal_name ?? d.supplier.name}</p>
          <p>{d.supplier.address}</p>
          <p>GSTIN {d.supplier.gstin}</p>
        </div>
      </div>
      <div className="mt-6">
        <p className="label">Billed to</p>
        <p className="mt-1">{d.recipient.name}</p>
        {d.recipient.gstin ? <p>GSTIN {d.recipient.gstin}</p> : null}
        {d.recipient.email ? <p>{d.recipient.email}</p> : null}
      </div>
      {d.supplier.note ? <p className="mt-4 italic">{d.supplier.note}</p> : null}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-y border-ink/30">
              <th className="py-2 pr-2 font-medium">Description</th>
              <th className="px-2 font-medium">HSN/SAC</th>
              <th className="px-2 text-right font-medium">Qty</th>
              <th className="px-2 text-right font-medium">Taxable value</th>
              <th className="px-2 text-right font-medium">Rate</th>
              <th className="px-2 text-right font-medium">CGST</th>
              <th className="px-2 text-right font-medium">SGST</th>
              <th className="pl-2 text-right font-medium">IGST</th>
            </tr>
          </thead>
          <tbody>
            {d.lines.map((l, i) => (
              <tr key={i} className="border-b border-ink/10 align-top">
                <td className="py-2 pr-2">{l.description}</td>
                <td className="px-2">{l.hsn_sac}</td>
                <td className="px-2 text-right">{l.quantity}</td>
                <td className="px-2 text-right">{formatINRExact(l.taxable)}</td>
                <td className="px-2 text-right">{pct(l.gst_bps)}</td>
                <td className="px-2 text-right">{formatINRExact(l.cgst)}</td>
                <td className="px-2 text-right">{formatINRExact(l.sgst)}</td>
                <td className="pl-2 text-right">{formatINRExact(l.igst)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-medium">
              <td className="py-2" colSpan={3}>Total</td>
              <td className="px-2 text-right">{formatINRExact(d.taxable)}</td>
              <td />
              <td className="px-2 text-right">{formatINRExact(d.cgst)}</td>
              <td className="px-2 text-right">{formatINRExact(d.sgst)}</td>
              <td className="pl-2 text-right">{formatINRExact(d.igst)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-4 text-base">
        {credit ? "Credit" : "Invoice"} total: <strong className="font-medium">{formatINRExact(d.total)}</strong>
      </p>
      <p className="mt-6 text-xs text-smoke">Computer-generated document; no signature required.</p>
      <div className="mt-8">
        <PrintButton />
      </div>
    </article>
    </>
  );
}
