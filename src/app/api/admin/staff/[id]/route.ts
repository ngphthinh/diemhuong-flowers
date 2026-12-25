import { NextResponse, type NextRequest } from "next/server";
import { adminUpdateEmployeePermissions } from "@/features/admins/service";
import { employeePermissionsSchema } from "@/features/admins/schema";
import { adminRoute } from "@/lib/api-admin";
import { isObjectId, jsonError, readJson, zodFieldErrors } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export function PATCH(req: NextRequest, { params }: Ctx) {
  return adminRoute(req, "PATCH /api/admin/staff/[id]", async () => {
    const { id } = await params;
    if (!isObjectId(id)) return jsonError("Không tìm thấy nhân viên", 404);
    const body = await readJson(req, 5_000);
    if (!body.ok) return body.response;
    const parsed = employeePermissionsSchema.safeParse(body.data);
    if (!parsed.success) return jsonError("Quyền nhân viên chưa hợp lệ", 400, { fields: zodFieldErrors(parsed.error) });
    const employee = await adminUpdateEmployeePermissions(id, parsed.data);
    return employee ? NextResponse.json({ ok: true, data: employee }) : jsonError("Không tìm thấy nhân viên", 404);
  });
}
