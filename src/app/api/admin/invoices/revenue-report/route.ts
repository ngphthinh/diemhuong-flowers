import type { NextRequest } from "next/server";
import { buildRevenueWorkbook } from "@/features/invoices/revenue-report";
import { revenueReportQuerySchema } from "@/features/invoices/revenue-schema";
import { getRevenueReport } from "@/features/invoices/revenue-service";
import { datedFileName } from "@/features/products/excel/build";
import { xlsxResponse } from "@/features/products/excel/http";
import { adminRoute } from "@/lib/api-admin";
import { jsonError, zodFieldErrors } from "@/lib/api";

export function GET(req: NextRequest) {
  return adminRoute(req, "GET /api/admin/invoices/revenue-report", async () => {
    const parsed = revenueReportQuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
    if (!parsed.success) return jsonError("Kỳ báo cáo không hợp lệ", 400, { fields: zodFieldErrors(parsed.error) });
    const report = await getRevenueReport(parsed.data);
    const prefix = parsed.data.type === "month" ? `doanh-thu-thang-${parsed.data.period}` : `doanh-thu-quy-${parsed.data.period}`;
    return xlsxResponse(buildRevenueWorkbook(report), datedFileName(`${prefix}-${parsed.data.year}`));
  });
}
