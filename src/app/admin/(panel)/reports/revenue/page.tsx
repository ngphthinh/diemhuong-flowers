import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Download, Receipt } from "lucide-react";
import { RevenueReportFilters } from "@/components/admin/revenue-report-filters";
import { Card, PageHeader, formatDateTime } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "@/features/invoices/constants";
import { revenueReportQuerySchema } from "@/features/invoices/revenue-schema";
import { getRevenueReport } from "@/features/invoices/revenue-service";
import { formatVND } from "@/lib/format";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Báo cáo doanh thu" };
type SP = Promise<Record<string, string | string[] | undefined>>;

export default function RevenueReportPage({ searchParams }: { searchParams: SP }) {
  return <Suspense fallback={<Skeleton className="h-[34rem]" />}><Report searchParams={searchParams} /></Suspense>;
}

async function Report({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  await connection();
  const raw = await searchParams;
  const flat = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
  const now = new Date();
  const localParts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "numeric" }).formatToParts(now);
  const currentYear = Number(localParts.find((part) => part.type === "year")?.value);
  const currentMonth = Number(localParts.find((part) => part.type === "month")?.value);
  const parsed = revenueReportQuerySchema.safeParse({ type: "month", year: currentYear, period: currentMonth, ...flat });
  const query = parsed.success ? parsed.data : { type: "month" as const, year: currentYear, period: currentMonth };
  const report = await getRevenueReport(query);
  const exportParams = new URLSearchParams({ type: query.type, year: String(query.year), period: String(query.period) });

  return <>
    <PageHeader title="Báo cáo doanh thu" description="Thống kê theo tháng hoặc quý, kèm danh sách hóa đơn." crumbs={[{ label: "Báo cáo doanh thu" }]} />
    <RevenueReportFilters type={query.type} year={query.year} period={query.period} />
    <div className="mb-5 grid gap-4 sm:grid-cols-3">
      <Card><p className="text-sm text-muted-foreground">Doanh thu đã thanh toán</p><p className="mt-2 text-2xl font-semibold text-rose-dark">{formatVND(report.paidRevenue)}</p></Card>
      <Card><p className="text-sm text-muted-foreground">Chưa thanh toán</p><p className="mt-2 text-2xl font-semibold">{formatVND(report.unpaidTotal)}</p></Card>
      <Card><p className="text-sm text-muted-foreground">Số hóa đơn · {report.label}</p><p className="mt-2 text-2xl font-semibold">{report.invoiceCount}</p></Card>
    </div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-semibold">Hóa đơn trong kỳ</h2>
      <Link href={`/api/admin/invoices/revenue-report?${exportParams}`} className={buttonVariants({ variant: "outline", size: "sm" })}><Download /> Tải Excel</Link>
    </div>
    {report.invoices.length === 0 ? <EmptyState icon={<Receipt />} title="Chưa có hóa đơn trong kỳ này" description="Chọn kỳ khác để xem doanh thu và danh sách hóa đơn." /> : (
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[58rem] text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground"><tr>
            <th className="px-4 py-3 font-medium">Mã hóa đơn</th><th className="px-4 py-3 font-medium">Ngày tạo</th><th className="px-4 py-3 font-medium">Khách hàng</th><th className="px-4 py-3 font-medium">Thanh toán</th><th className="px-4 py-3 text-right font-medium">Tổng tiền</th>
          </tr></thead>
          <tbody className="divide-y divide-border">{report.invoices.map((invoice) => <tr key={invoice.id} className="hover:bg-rose-soft/30">
            <td className="px-4 py-3 font-medium"><Link href={`/admin/invoices/${invoice.id}`} className="text-rose-dark hover:underline">{invoice.code}</Link>{invoice.isShort && <Badge variant="muted" className="ml-2">Ngắn gọn</Badge>}</td>
            <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{formatDateTime(invoice.createdAt)}</td>
            <td className="px-4 py-3">{invoice.customerName}{invoice.customerPhone && <span className="block text-xs text-muted-foreground">{invoice.customerPhone}</span>}</td>
            <td className="px-4 py-3"><Badge variant={invoice.paymentStatus === "PAID" ? "sage" : "muted"}>{PAYMENT_STATUS_LABEL[invoice.paymentStatus]}</Badge><span className="ml-1 text-xs text-muted-foreground">{PAYMENT_METHOD_LABEL[invoice.paymentMethod]}</span></td>
            <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">{formatVND(invoice.total)}</td>
          </tr>)}</tbody>
        </table>
      </Card>
    )}
  </>;
}
