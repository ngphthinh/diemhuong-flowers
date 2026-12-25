import { NextResponse, type NextRequest } from "next/server";
import { adminCreateEmployee, adminListEmployees } from "@/features/admins/service";
import { employeeCreateSchema } from "@/features/admins/schema";
import { adminRoute } from "@/lib/api-admin";
import { jsonError, readJson, zodFieldErrors } from "@/lib/api";

export function GET(req: NextRequest) {
  return adminRoute(req, "GET /api/admin/staff", async () =>
    NextResponse.json({ ok: true, data: await adminListEmployees() }),
  );
}

export function POST(req: NextRequest) {
  return adminRoute(req, "POST /api/admin/staff", async () => {
    const body = await readJson(req, 10_000);
    if (!body.ok) return body.response;
    const parsed = employeeCreateSchema.safeParse(body.data);
    if (!parsed.success) return jsonError("Thông tin nhân viên chưa hợp lệ", 400, { fields: zodFieldErrors(parsed.error) });
    return NextResponse.json({ ok: true, data: await adminCreateEmployee(parsed.data) }, { status: 201 });
  });
}
