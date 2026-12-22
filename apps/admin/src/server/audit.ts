import "server-only";
import { randomUUID } from "node:crypto";
import { exec } from "./db";

type Entry = {
  action: string;
  actorId?: string | null;
  targetType?: string;
  targetId?: string;
  ip?: string | null;
  // Never put passwords, codes, tokens or raw emails of strangers in here.
  diff?: Record<string, unknown>;
};

export async function audit(e: Entry): Promise<void> {
  await exec(
    `insert into audit_log (id, actor_id, action, target_type, target_id, ip, diff)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [randomUUID(), e.actorId ?? null, e.action, e.targetType ?? null, e.targetId ?? null, e.ip ?? null, e.diff ? JSON.stringify(e.diff) : null],
  );
}
