import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { CheckoutFlow } from "@/components/stays/checkout-flow";
import { StaysBand } from "@/components/stays/ui";
import { one } from "@/lib/stays/db";
import { isYmd } from "@/lib/stays/money";
import { getSettings } from "@/lib/stays/settings";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function CheckoutPage({ searchParams }: Props) {
  await connection();
  const sp = await searchParams;
  const n = (v: string | undefined, min: number, max: number, d: number) => {
    const x = Number(v);
    return Number.isInteger(x) && x >= min && x <= max ? x : d;
  };
  const plan = sp.plan && /^[0-9a-f-]{36}$/i.test(sp.plan) ? sp.plan : null;
  const valid = plan && isYmd(sp.checkIn) && isYmd(sp.checkOut) && sp.city && /^[a-z0-9-]+$/.test(sp.city);
  const property = valid
    ? await one<{ name: string; city_slug: string }>(
        `SELECT p.name, c.slug city_slug FROM rate_plans rp JOIN room_types rt ON rt.id = rp.room_type_id JOIN properties p ON p.id = rt.property_id
           JOIN cities c ON c.id = p.city_id WHERE rp.id = $1 AND c.slug = $2`,
        [plan, sp.city],
      )
    : undefined;

  if (!property) {
    return (
      <StaysBand label="Checkout" title="Let's start again">
        <p className="mt-6 text-bone/80">
          This checkout link is incomplete. <Link href="/stays" className="ul">Find a stay</Link>
        </p>
      </StaysBand>
    );
  }
  const adults = n(sp.adults, 1, 16, 2);
  const children = n(sp.children, 0, 12, 0);
  const pkg = sp.package && /^[a-z0-9-]+$/.test(sp.package) ? sp.package : undefined;
  const settings = await getSettings();
  const c = settings.currency;

  return (
    <>
      <StaysBand label="Secure checkout" title={<>Almost <em>there.</em></>} intro="Check the details, add anything you'd like, and pay. It takes about two minutes." />
      <div className="wrap py-12 md:py-16">
        <CheckoutFlow
          propertyName={property.name}
          guests={{ adults, children }}
          rates={c.show ? { USD: c.USD, GBP: c.GBP, EUR: c.EUR, asOf: c.asOf } : null}
          base={{
            checkIn: sp.checkIn!,
            checkOut: sp.checkOut!,
            citySlug: property.city_slug,
            packageSlug: pkg,
            tierId: !pkg && sp.tier && /^[0-9a-f-]{36}$/i.test(sp.tier) ? sp.tier : undefined,
            rooms: [{ ratePlanId: plan!, rooms: n(sp.rooms, 1, 4, 1), adults, children }],
          }}
        />
      </div>
    </>
  );
}
