import "server-only";
import { connectDB } from "@/lib/db/mongoose";
import type { AdminInvoiceDTO, RevenueReport } from "./admin-types";
import { Invoice, type IInvoice } from "./model";
import type { RevenueReportQuery } from "./revenue-schema";

function toInvoiceDTO(invoice: IInvoice): AdminInvoiceDTO {
  return {
    id: String(invoice._id),
    code: invoice.code,
    customerName: invoice.customerName,
    customerPhone: invoice.customerPhone ?? undefined,
    customerAddress: invoice.customerAddress ?? undefined,
    note: invoice.note ?? undefined,
    items: invoice.items.map((item) => ({
      productId: item.productId ? String(item.productId) : undefined,
      code: item.code,
      name: item.name,
      image: item.image ?? undefined,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })),
    isShort: invoice.isShort ?? false,
    subtotal: invoice.subtotal,
    discount: invoice.discount,
    total: invoice.total,
    paymentMethod: invoice.paymentMethod,
    paymentStatus: invoice.paymentStatus,
    createdBy: invoice.createdBy,
    createdAt: invoice.createdAt.toISOString(),
  };
}

export async function getRevenueReport(query: RevenueReportQuery): Promise<RevenueReport> {
  await connectDB();
  const startMonth = query.type === "month" ? query.period - 1 : (query.period - 1) * 3;
  const monthCount = query.type === "month" ? 1 : 3;
  const vietnamOffset = 7 * 60 * 60 * 1000;
  const start = new Date(Date.UTC(query.year, startMonth, 1) - vietnamOffset);
  const end = new Date(Date.UTC(query.year, startMonth + monthCount, 1) - vietnamOffset);
  const invoices = (await Invoice.find({ createdAt: { $gte: start, $lt: end } })
    .sort({ createdAt: -1, _id: -1 })
    .lean()).map((invoice) => toInvoiceDTO(invoice as IInvoice));

  return {
    type: query.type,
    year: query.year,
    period: query.period,
    label: query.type === "month" ? `Tháng ${query.period}/${query.year}` : `Quý ${query.period}/${query.year}`,
    invoiceCount: invoices.length,
    paidRevenue: invoices.filter((invoice) => invoice.paymentStatus === "PAID").reduce((sum, invoice) => sum + invoice.total, 0),
    unpaidTotal: invoices.filter((invoice) => invoice.paymentStatus === "UNPAID").reduce((sum, invoice) => sum + invoice.total, 0),
    invoices,
  };
}
