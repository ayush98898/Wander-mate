"use server";

/*
 * Every admin change goes through here. Each action checks the session and
 * role itself (a server action can be called by a direct POST, so the page
 * that shows the button is not a guard), and each change is audited.
 */

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  AdminError,
  addNote,
  bulkInventory,
  bulkRates,
  eraseGuest,
  manualRefund,
  recordFreeDateChange,
  resendGuestMessage,
  retryRefunds,
  setListingStatus,
  setStayStatus,
  updateGrievance,
  updatePropertyContacts,
  type InventoryChange,
  type RateChange,
} from "@/lib/stays/admin";
import {
  type Admin,
  currentSession,
  decrypt,
  endSession,
  hashPassword,
  requireAdmin,
  type Role,
  startSession,
  verifyPassword,
  verifyTotp,
} from "@/lib/stays/admin-auth";
import { type Actor, audit } from "@/lib/stays/audit";
import { cancelBooking, type CancelBy, respondOnRequest } from "@/lib/stays/booking";
import { one, pool, q } from "@/lib/stays/db";
import { rateLimit } from "@/lib/stays/http";
import { addFestival, parseGroup, removeFestival, saveGroup, SettingsError, type SettingsGroup } from "@/lib/stays/settings";
import { removeTierItem, saveComponent, saveSignatureMoment, saveSupplier, saveTier, setTierItem } from "@/lib/stays/tiers-admin";
import { saveAddOn, setSlots, stopSellSlots } from "@/lib/stays/addons-admin";
import { parseVehicleOptions } from "@/lib/stays/vehicles-admin";

// ---------------------------------------------------------------- helpers

async function requestInfo() {
  const h = await headers();
  const raw = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
  const ip = /^[0-9a-f:.]{3,45}$/i.test(raw) ? raw : null;
  return { ip, ua: h.get("user-agent")?.slice(0, 300) ?? null };
}

function backTo(fd: FormData, fallback = "/admin") {
  const b = String(fd.get("back") ?? "");
  return b.startsWith("/admin") && !b.startsWith("//") && !b.includes("\\") ? b : fallback;
}

function go(path: string, kind: "ok" | "err", msg: string): never {
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set(kind, msg);
  redirect(`${u.pathname}${u.search}`);
}

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const uuid = (v: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(v)) throw new AdminError("Invalid reference.");
  return v;
};
const optInt = (v: string, label: string) => {
  if (v === "") return undefined;
  const n = Number(v);
  if (!Number.isInteger(n)) throw new AdminError(`${label} must be a whole number.`);
  return n;
};
const optPaise = (v: string, label: string) => {
  if (v === "") return undefined;
  const n = Number(v.replace(/[₹,\s]/g, ""));
  if (!Number.isFinite(n) || n < 0) throw new AdminError(`Check the ${label}.`);
  return Math.round(n * 100);
};
const optBool = (v: string) => (v === "on" ? true : v === "off" ? false : undefined);

/** Run a change for an admin with one of `roles`, then return to the page with a message. */
async function act(fd: FormData, roles: Role[], fn: (a: Admin, actor: Actor) => Promise<string>) {
  const admin = await requireAdmin(roles);
  const { ip } = await requestInfo();
  const path = backTo(fd);
  let kind: "ok" | "err" = "ok";
  let msg: string;
  try {
    msg = await fn(admin, { type: "admin", id: admin.id, ip });
  } catch (e) {
    kind = "err";
    if (e instanceof AdminError || e instanceof SettingsError) msg = e.message;
    else {
      console.error("[stays admin]", e);
      msg = "Something went wrong. Nothing was changed.";
    }
  }
  go(path, kind, msg);
}

// ---------------------------------------------------------------- sign in

const LOCK_AFTER = 5;
const LOCK_MINUTES = 15;
// Compared against when the email is unknown, so a wrong email takes as long as a wrong password.
const DUMMY_HASH = hashPassword("not-a-real-password-just-for-timing");

async function failedAttempt(userId: string, ip: string | null, action: string) {
  await q(
    `UPDATE admin_users SET failed_logins = failed_logins + 1,
            locked_until = CASE WHEN failed_logins + 1 >= $2 THEN now() + make_interval(mins => $3) ELSE locked_until END
      WHERE id = $1`,
    [userId, LOCK_AFTER, LOCK_MINUTES],
  );
  await audit(pool(), { type: "admin", id: userId, ip }, action, "admin_user", userId);
}

export async function login(fd: FormData) {
  const email = s(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const { ip, ua } = await requestInfo();
  try {
    await rateLimit(`admin-login-ip:${ip ?? "unknown"}`, 20, 900);
    await rateLimit(`admin-login:${email}`, 10, 900);
  } catch {
    go("/admin/login", "err", "Too many attempts. Wait 15 minutes and try again.");
  }
  const u = await one<{ id: string; password_hash: string; active: boolean; locked: boolean }>(
    `SELECT id, password_hash, active, coalesce(locked_until > now(), false) locked FROM admin_users WHERE lower(email) = $1`,
    [email],
  );
  if (!u || !u.active) {
    verifyPassword(password, DUMMY_HASH);
    go("/admin/login", "err", "That email and password don't match.");
  }
  if (u.locked) go("/admin/login", "err", `Too many wrong attempts. The account is locked for ${LOCK_MINUTES} minutes.`);
  if (!verifyPassword(password, u.password_hash)) {
    await failedAttempt(u.id, ip, "login_failed");
    go("/admin/login", "err", "That email and password don't match.");
  }
  await startSession(u.id, false, ip, ua);
  redirect("/admin/2fa");
}

export async function verifySecondFactor(fd: FormData) {
  const sess = await currentSession();
  if (!sess) redirect("/admin/login");
  const { ip, ua } = await requestInfo();
  try {
    await rateLimit(`admin-2fa:${sess.id}`, 8, 900);
  } catch {
    go("/admin/2fa", "err", "Too many attempts. Wait 15 minutes and try again.");
  }
  const u = await one<{ totp_secret_enc: string | null; totp_enabled: boolean; locked: boolean }>(
    `SELECT totp_secret_enc, totp_enabled, coalesce(locked_until > now(), false) locked FROM admin_users WHERE id = $1`,
    [sess.id],
  );
  if (!u?.totp_secret_enc) go("/admin/2fa", "err", "Set up your authenticator app first.");
  if (u.locked) go("/admin/login", "err", `Too many wrong attempts. The account is locked for ${LOCK_MINUTES} minutes.`);
  if (!verifyTotp(decrypt(u.totp_secret_enc), s(fd, "code"))) {
    await failedAttempt(sess.id, ip, "login_2fa_failed");
    go("/admin/2fa", "err", "That code didn't work. Check the time on your phone and try the newest code.");
  }
  if (!u.totp_enabled) {
    await q(`UPDATE admin_users SET totp_enabled = true WHERE id = $1`, [sess.id]);
    await audit(pool(), { type: "admin", id: sess.id, ip }, "2fa_enrolled", "admin_user", sess.id);
  }
  // A fresh token once both factors pass, so the half-signed-in token is worthless.
  await q(`DELETE FROM admin_sessions WHERE token_hash = $1`, [sess.token_hash]);
  await startSession(sess.id, true, ip, ua);
  await q(`UPDATE admin_users SET failed_logins = 0, locked_until = NULL, last_login_at = now() WHERE id = $1`, [sess.id]);
  await audit(pool(), { type: "admin", id: sess.id, ip }, "login", "admin_user", sess.id);
  redirect("/admin");
}

export async function logout() {
  const sess = await currentSession();
  if (sess) await audit(pool(), { type: "admin", id: sess.id, ip: (await requestInfo()).ip }, "logout", "admin_user", sess.id);
  await endSession();
  redirect("/admin/login");
}

export async function changeOwnPassword(fd: FormData) {
  await act(fd, [], async (a, actor) => {
    const u = await one<{ password_hash: string }>(`SELECT password_hash FROM admin_users WHERE id = $1`, [a.id]);
    if (!u || !verifyPassword(String(fd.get("current") ?? ""), u.password_hash)) throw new AdminError("Your current password is wrong.");
    const next = String(fd.get("next") ?? "");
    if (next.length < 12) throw new AdminError("Use at least 12 characters.");
    await q(`UPDATE admin_users SET password_hash = $2 WHERE id = $1`, [a.id, hashPassword(next)]);
    await audit(pool(), actor, "password_changed", "admin_user", a.id);
    return "Password changed.";
  });
}

// ---------------------------------------------------------------- users (owner)

export async function createUser(fd: FormData) {
  await act(fd, ["owner"], async (_a, actor) => {
    const email = s(fd, "email").toLowerCase();
    const name = s(fd, "name");
    const role = s(fd, "role");
    const password = String(fd.get("password") ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new AdminError("Check the email.");
    if (!name) throw new AdminError("Add a name.");
    if (!["owner", "operations", "finance", "content"].includes(role)) throw new AdminError("Choose a role.");
    if (password.length < 12) throw new AdminError("The first password needs at least 12 characters.");
    const row = await one<{ id: string }>(
      `INSERT INTO admin_users (email, name, role, password_hash) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO NOTHING RETURNING id`,
      [email, name, role, hashPassword(password)],
    );
    if (!row) throw new AdminError("Someone already has that email.");
    await audit(pool(), actor, "admin_created", "admin_user", row.id, undefined, { email, name, role });
    return `${name} can now sign in and set up their authenticator app.`;
  });
}

export async function updateUser(fd: FormData) {
  await act(fd, ["owner"], async (a, actor) => {
    const id = uuid(s(fd, "id"));
    const op = s(fd, "op");
    if (id === a.id && op !== "reset_2fa") throw new AdminError("You can't change your own access. Ask another owner.");
    const before = await one(`SELECT role, active, totp_enabled FROM admin_users WHERE id = $1`, [id]);
    if (!before) throw new AdminError("User not found.");
    if (op === "deactivate") await q(`UPDATE admin_users SET active = false WHERE id = $1`, [id]);
    else if (op === "activate") await q(`UPDATE admin_users SET active = true, failed_logins = 0, locked_until = NULL WHERE id = $1`, [id]);
    else if (op === "reset_2fa") await q(`UPDATE admin_users SET totp_enabled = false, totp_secret_enc = NULL WHERE id = $1`, [id]);
    else if (op === "role") {
      const role = s(fd, "role");
      if (!["owner", "operations", "finance", "content"].includes(role)) throw new AdminError("Choose a role.");
      await q(`UPDATE admin_users SET role = $2 WHERE id = $1`, [id, role]);
    } else throw new AdminError("Unknown change.");
    // Any change to access signs the person out everywhere.
    await q(`DELETE FROM admin_sessions WHERE user_id = $1`, [id]);
    await audit(pool(), actor, `admin_${op}`, "admin_user", id, before, { op, role: s(fd, "role") || undefined });
    return op === "reset_2fa" ? "Two-step sign-in reset. They set it up again at next sign-in." : "Saved.";
  });
}

// ---------------------------------------------------------------- bookings

export async function respondAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const accept = s(fd, "decision") === "accept";
    const r = await respondOnRequest(uuid(s(fd, "id")), accept, actor);
    if (r.outcome === "not_pending") throw new AdminError("This booking is no longer waiting for an answer.");
    return r.outcome === "confirmed" ? "Confirmed. The guest and hotel have been told." : "Declined. A full refund is on its way to the guest.";
  });
}

export async function cancelAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const by = s(fd, "by") as CancelBy;
    if (!["guest", "wandermate", "hotel"].includes(by)) throw new AdminError("Say who is cancelling.");
    const reason = s(fd, "reason");
    if (reason.length < 3) throw new AdminError("Give a reason.");
    if (s(fd, "confirm") !== "yes") throw new AdminError("Tick the box to confirm the cancellation.");
    const r = await cancelBooking(uuid(s(fd, "id")), by, reason, actor);
    if (r.outcome === "not_found") throw new AdminError("Booking not found.");
    if (r.outcome === "not_cancellable") throw new AdminError(`This booking can't be cancelled (${r.status.replace(/_/g, " ")}).`);
    return `Cancelled. Refund: ₹${(r.refund / 100).toLocaleString("en-IN")}.`;
  });
}

export async function stayStatusAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const status = s(fd, "status") as "checked_in" | "no_show" | "completed";
    await setStayStatus(uuid(s(fd, "id")), status, actor);
    return "Status updated.";
  });
}

export async function noteAction(fd: FormData) {
  await act(fd, ["operations", "finance"], async (a, actor) => {
    await addNote(uuid(s(fd, "id")), s(fd, "note"), a.name, actor);
    return "Note added.";
  });
}

export async function resendAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const template = s(fd, "template");
    if (!["booking_confirmed", "on_request_pending", "booking_cancelled", "booking_declined", "balance_due"].includes(template)) throw new AdminError("Choose a message.");
    const n = await resendGuestMessage(uuid(s(fd, "id")), template, actor);
    return `Queued ${n} message${n === 1 ? "" : "s"} again.`;
  });
}

export async function retryRefundsAction(fd: FormData) {
  await act(fd, ["finance"], async (_a, actor) => {
    const n = await retryRefunds(uuid(s(fd, "id")), actor);
    return n ? `${n} refund${n === 1 ? "" : "s"} will be tried again within five minutes.` : "No failed refunds to retry.";
  });
}

export async function manualRefundAction(fd: FormData) {
  await act(fd, ["finance"], async (_a, actor) => {
    const amount = optPaise(s(fd, "amount"), "amount");
    if (s(fd, "confirm") !== "yes") throw new AdminError("Tick the box to confirm the refund.");
    await manualRefund(uuid(s(fd, "id")), amount ?? 0, s(fd, "reason"), actor);
    return "Refund queued, with a credit note where an invoice exists.";
  });
}

// ---------------------------------------------------------------- inventory and rates

function dateFilter(fd: FormData) {
  return { from: s(fd, "from"), to: s(fd, "to"), weekdays: fd.getAll("weekday").map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6) };
}

export async function inventoryAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const mode = s(fd, "mode");
    const c: InventoryChange = {
      allotment: optInt(s(fd, "allotment"), "Allotment"),
      minStay: optInt(s(fd, "min_stay"), "Minimum stay"),
      stopSell: optBool(s(fd, "stop_sell")),
      closedToArrival: optBool(s(fd, "cta")),
      closedToDeparture: optBool(s(fd, "ctd")),
      mode: mode === "auto" || mode === "on_request" || mode === "closed" ? mode : undefined,
    };
    const r = await bulkInventory(uuid(s(fd, "room_type_id")), dateFilter(fd), c, actor);
    return `Updated ${r.updated} night${r.updated === 1 ? "" : "s"}.${r.clamped.length ? ` ${r.clamped.length} kept higher to cover rooms already sold.` : ""}`;
  });
}

export async function ratesAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const c: RateChange = {
      sellingPrice: optPaise(s(fd, "selling"), "selling price"),
      netRate: optPaise(s(fd, "net"), "net rate"),
      extraAdult: optPaise(s(fd, "extra_adult"), "extra adult charge"),
      extraChild: optPaise(s(fd, "extra_child"), "extra child charge"),
    };
    const r = await bulkRates(uuid(s(fd, "rate_plan_id")), dateFilter(fd), c, actor);
    return `Updated ${r.updated} night${r.updated === 1 ? "" : "s"}.${r.missing.length ? ` ${r.missing.length} skipped: enter a net rate for nights with no rate yet.` : ""}`;
  });
}

// ---------------------------------------------------------------- listings

export async function listingStatusAction(fd: FormData) {
  await act(fd, ["content", "operations"], async (_a, actor) => {
    const kind = s(fd, "kind") === "package" ? "package" : "property";
    await setListingStatus(kind, uuid(s(fd, "id")), s(fd, "status"), actor);
    return "Status saved.";
  });
}

export async function propertyContactsAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    await updatePropertyContacts(uuid(s(fd, "id")), { hotelEmail: s(fd, "hotel_email"), hotelWhatsapp: s(fd, "hotel_whatsapp"), sponsored: fd.get("sponsored") === "on" }, actor);
    return "Saved.";
  });
}

// ---------------------------------------------------------------- guests and grievances

export async function eraseGuestAction(fd: FormData) {
  await act(fd, ["owner"], async (_a, actor) => {
    if (s(fd, "confirm") !== "ERASE") throw new AdminError("Type ERASE to confirm.");
    await eraseGuest(uuid(s(fd, "id")), actor);
    return "Personal data erased. Tax invoices are kept, as GST law requires.";
  });
}

export async function grievanceAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const op = s(fd, "op");
    if (op !== "acknowledge" && op !== "resolve" && op !== "close") throw new AdminError("Unknown change.");
    await updateGrievance(uuid(s(fd, "id")), op, s(fd, "outcome"), actor);
    return "Saved.";
  });
}

// ---------------------------------------------------------------- festival date changes and settings

export async function freeDateChangeAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    await recordFreeDateChange(uuid(s(fd, "id")), actor);
    return "Free date change recorded.";
  });
}

const GROUPS: SettingsGroup[] = ["booking", "payment", "cancellation", "gst", "currency", "contacts", "grievance"];

/** Settings are the owner's: they change prices, payment terms and refunds for every booking that follows. */
export async function settingsAction(fd: FormData) {
  await act(fd, ["owner"], async (_a, actor) => {
    const group = s(fd, "group") as SettingsGroup;
    if (!GROUPS.includes(group)) throw new AdminError("Unknown settings group.");
    const fields: Record<string, string> = {};
    for (const [k, v] of fd.entries()) if (typeof v === "string") fields[k] = v;
    await saveGroup(group, parseGroup(group, fields), actor);
    return "Settings saved. New bookings use them from now; bookings already made keep the terms they were sold with.";
  });
}

export async function festivalAction(fd: FormData) {
  await act(fd, ["owner", "operations"], async (_a, actor) => {
    if (s(fd, "remove")) {
      await removeFestival(uuid(s(fd, "remove")), actor);
      return "Festival dates removed.";
    }
    await addFestival({ cityId: uuid(s(fd, "city_id")), name: s(fd, "name"), startsOn: s(fd, "starts_on"), endsOn: s(fd, "ends_on") }, actor);
    return "Festival dates added. Stays touching them are paid in full under the festival policy.";
  });
}

// ---------------------------------------------------------------- tiers

const optUuid = (v: string) => (v ? uuid(v) : null);

export async function supplierAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    await saveSupplier(
      {
        id: optUuid(s(fd, "id")) ?? undefined,
        cityId: uuid(s(fd, "city_id")),
        name: s(fd, "name"),
        kind: s(fd, "kind"),
        contactName: s(fd, "contact_name"),
        phone: s(fd, "phone"),
        whatsapp: s(fd, "whatsapp"),
        email: s(fd, "email"),
        gstin: s(fd, "gstin"),
        notes: s(fd, "notes"),
        active: s(fd, "active") === "on",
      },
      actor,
    );
    return "Supplier saved.";
  });
}

export async function componentAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const gst = s(fd, "gst_percent");
    const gstPct = gst === "" ? undefined : Number(gst);
    if (gstPct !== undefined && !Number.isFinite(gstPct)) throw new AdminError("Check the GST rate.");
    await saveComponent(
      {
        id: optUuid(s(fd, "id")) ?? undefined,
        cityId: uuid(s(fd, "city_id")),
        slug: s(fd, "slug"),
        name: s(fd, "name"),
        description: s(fd, "description"),
        kind: s(fd, "kind"),
        priceUnit: s(fd, "price_unit"),
        price: optPaise(s(fd, "price"), "price") ?? (s(fd, "price_unit") === "vehicle" ? 0 : -1),
        netCost: optPaise(s(fd, "net_cost"), "cost") ?? 0,
        gstBps: gstPct === undefined ? undefined : Math.round(gstPct * 100),
        hsnSac: s(fd, "hsn_sac") || "998555",
        capacityPerDay: optInt(s(fd, "capacity"), "Capacity"),
        supplierId: optUuid(s(fd, "supplier_id")),
        active: s(fd, "active") === "on",
        vehicles: parseVehicleOptions(s(fd, "vehicles")),
      },
      actor,
    );
    return "Component saved. New bookings use it from now on.";
  });
}

export async function tierAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const op = s(fd, "op");
    if (op === "tier") {
      await saveTier({ propertyId: uuid(s(fd, "property_id")), level: s(fd, "level"), name: s(fd, "name"), tagline: s(fd, "tagline"), active: s(fd, "active") === "on" }, actor);
      return "Tier saved.";
    }
    if (op === "item") {
      await setTierItem(
        { tierId: uuid(s(fd, "tier_id")), componentId: uuid(s(fd, "component_id")), quantity: optInt(s(fd, "quantity"), "Quantity") ?? 1, dayOffset: optInt(s(fd, "day_offset"), "Day") ?? 0 },
        actor,
      );
      return "Tier updated.";
    }
    if (op === "remove_item") {
      await removeTierItem(uuid(s(fd, "tier_id")), uuid(s(fd, "component_id")), actor);
      return "Removed from the tier.";
    }
    if (op === "signature") {
      await saveSignatureMoment({ propertyId: uuid(s(fd, "property_id")), name: s(fd, "name"), description: s(fd, "description"), componentId: optUuid(s(fd, "component_id")) }, actor);
      return "Signature moment saved.";
    }
    throw new AdminError("Unknown change.");
  });
}

export async function addOnAction(fd: FormData) {
  await act(fd, ["operations"], async (_a, actor) => {
    const op = s(fd, "op");
    if (op === "slots") {
      const n = await setSlots(
        {
          experienceId: uuid(s(fd, "experience_id")),
          from: s(fd, "from"),
          to: s(fd, "to"),
          times: s(fd, "times").split(","),
          capacity: optInt(s(fd, "capacity"), "Places") ?? -1,
        },
        actor,
      );
      return `${n} slot${n === 1 ? "" : "s"} set.`;
    }
    if (op === "stop" || op === "resume") {
      const n = await stopSellSlots({ experienceId: uuid(s(fd, "experience_id")), from: s(fd, "from"), to: s(fd, "to"), stop: op === "stop" }, actor);
      return `${op === "stop" ? "Stopped" : "Reopened"} ${n} slot${n === 1 ? "" : "s"}.`;
    }
    const gst = Number(s(fd, "gst_percent"));
    if (!Number.isFinite(gst)) throw new AdminError("Check the GST rate.");
    await saveAddOn(
      {
        id: optUuid(s(fd, "id")) ?? undefined,
        cityId: uuid(s(fd, "city_id")),
        slug: s(fd, "slug"),
        name: s(fd, "name"),
        description: s(fd, "description"),
        group: s(fd, "group"),
        priceUnit: s(fd, "price_unit"),
        price: optPaise(s(fd, "price"), "price") ?? (s(fd, "price_unit") === "vehicle" ? 0 : -1),
        netCost: optPaise(s(fd, "net_cost"), "cost") ?? 0,
        gstBps: Math.round(gst * 100),
        hsnSac: s(fd, "hsn_sac") || "998555",
        durationMinutes: optInt(s(fd, "duration"), "Duration"),
        cutoffHours: optInt(s(fd, "cutoff_hours"), "Cut-off") ?? 24,
        duringStay: s(fd, "during_stay") === "on",
        freeCancelHours: optInt(s(fd, "free_cancel_hours"), "Free cancellation") ?? 24,
        nonRefundable: s(fd, "non_refundable") === "on",
        supplierId: optUuid(s(fd, "supplier_id")),
        sameAsComponentId: optUuid(s(fd, "same_as_component_id")),
        active: s(fd, "active") === "on",
        vehicles: parseVehicleOptions(s(fd, "vehicles")),
      },
      actor,
    );
    return "Add-on saved. New bookings use it from now on.";
  });
}
