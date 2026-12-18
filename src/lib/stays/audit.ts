import { type Db, q } from "./db";

export type Actor = { type: "admin" | "system" | "guest" | "hotel" | "gateway"; id?: string | null; ip?: string | null };

export const system: Actor = { type: "system" };

/** Record who did what to which entity, with the state before and after. */
export async function audit(
  db: Db,
  actor: Actor,
  action: string,
  entity: string,
  entityId: string | null,
  before?: unknown,
  after?: unknown,
) {
  await q(
    `INSERT INTO audit_log (actor_type, actor_id, action, entity, entity_id, before, after, ip)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      actor.type,
      actor.id ?? null,
      action,
      entity,
      entityId,
      before === undefined ? null : JSON.stringify(before),
      after === undefined ? null : JSON.stringify(after),
      actor.ip ?? null,
    ],
    db,
  );
}
