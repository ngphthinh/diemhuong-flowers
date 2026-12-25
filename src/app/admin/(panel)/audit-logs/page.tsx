import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Card, PageHeader, formatDateTime } from "@/components/admin/ui";
import { Pagination } from "@/components/products/pagination";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { adminListAuditLogs, browserName } from "@/features/audit-logs/service";
import { auditLogQuerySchema } from "@/features/audit-logs/schema";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Nhật ký thao tác" };
type SP = Promise<Record<string, string | string[] | undefined>>;

export default function AuditLogsPage({ searchParams }: { searchParams: SP }) {
  return <Suspense fallback={<Skeleton className="h-96" />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: SP }) {
  await connection();
  await requireAdminPage();
  const raw = await searchParams;
  const flat = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
  const parsed = auditLogQuerySchema.safeParse(flat);
  const query = parsed.success ? parsed.data : auditLogQuerySchema.parse({});
  const result = await adminListAuditLogs(query);
  const params = { q: query.q, actorType: query.actorType };

  return <>
    <PageHeader title="Nhật ký thao tác" description="Lịch sử thao tác của admin, nhân viên và khách gửi yêu cầu liên hệ." />
    <form action="/admin/audit-logs" className="mb-4 grid gap-3 rounded-2xl border border-border bg-white p-4 sm:grid-cols-[1fr_14rem_auto]">
      <Input type="search" name="q" defaultValue={query.q} placeholder="Tìm người, thao tác hoặc IP..." aria-label="Tìm nhật ký" />
      <select name="actorType" defaultValue={query.actorType ?? ""} aria-label="Lọc loại người dùng" className="h-11 rounded-xl border border-input bg-white px-3 text-sm">
        <option value="">Mọi người</option><option value="ADMIN">Admin</option><option value="EMPLOYEE">Nhân viên</option><option value="CUSTOMER">Khách hàng</option><option value="ANONYMOUS">Chưa đăng nhập</option>
      </select>
      <button className="h-11 rounded-full bg-rose px-5 text-sm font-medium text-white hover:bg-rose-dark">Lọc nhật ký</button>
    </form>
    <p className="mb-3 text-sm text-muted-foreground">{result.total} lượt thao tác</p>
    {result.items.length === 0 ? <Card><p className="text-sm text-muted-foreground">Chưa có nhật ký phù hợp.</p></Card> : <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-[66rem] text-left text-sm">
        <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground"><tr>
          <th className="px-4 py-3 font-medium">Thời gian</th><th className="px-4 py-3 font-medium">Người thực hiện</th><th className="px-4 py-3 font-medium">Thao tác</th><th className="px-4 py-3 font-medium">Kết quả</th><th className="px-4 py-3 font-medium">IP</th><th className="px-4 py-3 font-medium">Trình duyệt</th>
        </tr></thead>
        <tbody className="divide-y divide-border">{result.items.map((log) => <tr key={log.id} className="align-top">
          <td className="whitespace-nowrap px-4 py-3">{formatDateTime(log.createdAt)}</td>
          <td className="px-4 py-3"><p className="font-medium">{log.actorName ?? log.actorEmail ?? "Không rõ"}</p><p className="text-xs text-muted-foreground">{log.actorEmail ?? log.actorType}</p></td>
          <td className="px-4 py-3"><p>{log.action}</p><p className="text-xs text-muted-foreground">{log.method} {log.path}</p></td>
          <td className="px-4 py-3"><Badge variant={log.success ? "sage" : "muted"}>{log.status} · {log.success ? "Thành công" : "Thất bại"}</Badge></td>
          <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">{log.ip}</td>
          <td className="max-w-64 px-4 py-3" title={log.userAgent}><span>{browserName(log.userAgent)}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{log.userAgent}</span></td>
        </tr>)}</tbody>
      </table>
    </Card>}
    <Pagination page={result.page} totalPages={result.totalPages} basePath="/admin/audit-logs" params={params} />
  </>;
}
