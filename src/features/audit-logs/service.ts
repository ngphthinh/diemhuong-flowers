import "server-only";
import { connectDB } from "@/lib/db/mongoose";
import { getServerEnv } from "@/lib/env";
import { getClientIp } from "@/lib/rate-limit";
import { AuditLog, type AuditActorType } from "./model";

export interface AuditLogInput {
  actorType: AuditActorType;
  actorId?: string;
  actorName?: string;
  actorEmail?: string;
  action: string;
  method: string;
  path: string;
  status: number;
  success: boolean;
  ip: string;
  userAgent: string;
}

const globalAuditState = globalThis as typeof globalThis & { __auditRetentionSetup?: Promise<void> };

async function ensureRetentionIndex(expiresAfterMs: number) {
  globalAuditState.__auditRetentionSetup ??= (async () => {
    await AuditLog.collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "audit_log_expiry_ttl" });
    await AuditLog.updateMany(
      {},
      [{ $set: { expiresAt: { $add: ["$createdAt", expiresAfterMs] } } }],
    );
  })().catch((error) => {
    globalAuditState.__auditRetentionSetup = undefined;
    throw error;
  });
  return globalAuditState.__auditRetentionSetup;
}

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    await connectDB();
    const retentionMs = getServerEnv().AUDIT_LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000;
    await ensureRetentionIndex(retentionMs);
    await AuditLog.create({
      ...input,
      userAgent: input.userAgent.slice(0, 512),
      path: input.path.slice(0, 300),
      expiresAt: new Date(Date.now() + retentionMs),
    });
  } catch (error) {
    console.error("[audit-log] Could not persist audit record", error);
  }
}

export function requestAuditMetadata(req: Request) {
  return {
    ip: getClientIp(req.headers).slice(0, 80),
    userAgent: (req.headers.get("user-agent") ?? "unknown").slice(0, 512),
  };
}

export async function adminListAuditLogs(query: { page: number; pageSize: number; q?: string; actorType?: AuditActorType }) {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (query.actorType) filter.actorType = query.actorType;
  if (query.q) {
    const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(escaped, "i");
    filter.$or = [{ actorName: re }, { actorEmail: re }, { action: re }, { path: re }, { ip: re }];
  }
  const [rows, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1, _id: -1 }).skip((query.page - 1) * query.pageSize).limit(query.pageSize).lean(),
    AuditLog.countDocuments(filter),
  ]);
  return {
    items: rows.map((row) => ({
      id: String(row._id), actorType: row.actorType, actorId: row.actorId,
      actorName: row.actorName, actorEmail: row.actorEmail, action: row.action,
      method: row.method, path: row.path, status: row.status, success: row.success,
      ip: row.ip, userAgent: row.userAgent, createdAt: row.createdAt.toISOString(),
    })),
    total,
    page: query.page,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  };
}

export function browserName(userAgent: string): string {
  if (/Edg\//i.test(userAgent)) return "Microsoft Edge";
  if (/OPR\//i.test(userAgent)) return "Opera";
  if (/Firefox\//i.test(userAgent)) return "Mozilla Firefox";
  if (/Chrome\//i.test(userAgent) && !/Chromium/i.test(userAgent)) return "Google Chrome";
  if (/Safari\//i.test(userAgent)) return "Safari";
  if (/curl\//i.test(userAgent)) return "curl";
  if (/PostmanRuntime\//i.test(userAgent)) return "Postman";
  return userAgent === "unknown" ? "Không rõ" : "Trình duyệt/ứng dụng khác";
}
