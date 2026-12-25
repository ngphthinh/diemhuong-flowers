import "server-only";
import { connection, type NextRequest } from "next/server";
import { jsonError, serverError } from "@/lib/api";
import { requireAdminApi, type AdminPermission } from "@/lib/auth/guard";
import type { SessionPayload } from "@/lib/auth/token";
import { ConflictError } from "@/lib/errors";
import { recordAuditLog, requestAuditMetadata } from "@/features/audit-logs/service";

/**
 * Bọc mọi Route Handler /api/admin/*:
 *  1) kiểm tra session ADMIN ở server (+ Origin cho method ghi),
 *  2) chuẩn hóa lỗi (409 cho xung đột, 500 chung — không lộ stack).
 */
export async function adminRoute(req: NextRequest, scope: string, fn: (session: SessionPayload) => Promise<Response>, permission?: AdminPermission | readonly AdminPermission[]): Promise<Response> {
  await connection();
  const auth = await requireAdminApi(req, permission);
  if (!auth.ok) return auth.response;
  const audit = async (response: Response) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return;
    await recordAuditLog({
      actorType: auth.session.role,
      actorId: auth.session.sub,
      actorName: auth.session.fullName,
      actorEmail: auth.session.email,
      action: `${req.method} ${req.nextUrl.pathname}`,
      method: req.method,
      path: req.nextUrl.pathname,
      status: response.status,
      success: response.status < 400,
      ...requestAuditMetadata(req),
    });
  };
  try {
    const response = await fn(auth.session);
    await audit(response);
    return response;
  } catch (err) {
    const response = err instanceof ConflictError
      ? jsonError(err.message, 409, err.field ? { fields: { [err.field]: err.message } } : undefined)
      : serverError(scope, err);
    await audit(response);
    return response;
  }
}
