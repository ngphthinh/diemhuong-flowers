import { buildWorkbook, type CellValue } from "@/lib/xlsx/write";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "./constants";
import type { RevenueReport } from "./admin-types";

const vnDate = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  dateStyle: "short",
  timeStyle: "short",
});

export function buildRevenueWorkbook(report: RevenueReport): Buffer {
  const summary: CellValue[][] = [
    ["Báo cáo doanh thu", report.label],
    ["Số hóa đơn", report.invoiceCount],
    ["Doanh thu đã thanh toán (₫)", report.paidRevenue],
    ["Tổng chưa thanh toán (₫)", report.unpaidTotal],
  ];
  const invoices: CellValue[][] = [
    ["Mã hóa đơn", "Ngày tạo", "Khách hàng", "Điện thoại", "Trạng thái", "Phương thức", "Loại hóa đơn", "Tạm tính (₫)", "Giảm giá (₫)", "Tổng cộng (₫)"],
    ...report.invoices.map((invoice) => [
      invoice.code,
      vnDate.format(new Date(invoice.createdAt)),
      invoice.customerName,
      invoice.customerPhone ?? "",
      PAYMENT_STATUS_LABEL[invoice.paymentStatus],
      PAYMENT_METHOD_LABEL[invoice.paymentMethod],
      invoice.isShort ? "Ngắn gọn" : "Đầy đủ",
      invoice.subtotal,
      invoice.discount,
      invoice.total,
    ]),
  ];
  return buildWorkbook([
    { name: "Tổng quan", rows: summary, columns: [{ width: 34 }, { width: 28, numberFormat: "integer" }] },
    {
      name: "Hóa đơn",
      rows: invoices,
      columns: [{ width: 18, text: true }, { width: 20 }, { width: 28 }, { width: 18, text: true }, { width: 20 }, { width: 20 }, { width: 18 }, { width: 18, numberFormat: "integer" }, { width: 18, numberFormat: "integer" }, { width: 18, numberFormat: "integer" }],
      freezeHeader: true,
    },
  ]);
}
