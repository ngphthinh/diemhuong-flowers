import { NextResponse, connection, type NextRequest } from "next/server";
import { destroySession, getSession } from "@/lib/auth/session";
import { recordAuditLog, requestAuditMetadata } from "@/features/audit-logs/service";

export async function POST(req: NextRequest) {
  await connection();
  const session = await getSession();
  if (session) await recordAuditLog({ actorType: session.role, actorId: session.sub, actorName: session.fullName, actorEmail: session.email, action: "Đăng xuất", method: "POST", path: "/api/admin/auth/logout", status: 200, success: true, ...requestAuditMetadata(req) });
  await destroySession();
  return NextResponse.json({ ok: true });
}
