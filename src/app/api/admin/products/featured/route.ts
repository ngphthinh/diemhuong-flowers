import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { adminSetProductsFeatured } from "@/features/products/admin-service";
import { adminRoute } from "@/lib/api-admin";
import { jsonError, readJson } from "@/lib/api";

const schema = z.object({ ids: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(500) });

export function PATCH(req: NextRequest) {
  return adminRoute(req, "PATCH /api/admin/products/featured", async () => {
    const body = await readJson(req);
    if (!body.ok) return body.response;
    const parsed = schema.safeParse(body.data);
    if (!parsed.success) return jsonError("Vui lòng chọn ít nhất một sản phẩm hợp lệ", 400);
    const count = await adminSetProductsFeatured(parsed.data.ids);
    return NextResponse.json({ ok: true, data: { count } });
  });
}
