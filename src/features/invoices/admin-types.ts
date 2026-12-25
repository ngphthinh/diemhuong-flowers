import type { PaymentMethod, PaymentStatus } from "./constants";

export interface AdminInvoiceItemDTO {
  productId?: string;
  code: string;
  name: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface AdminInvoiceDTO {
  id: string;
  code: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  note?: string;
  items: AdminInvoiceItemDTO[];
  isShort: boolean;
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdBy: string;
  createdAt: string;
}

export interface AdminInvoiceList {
  items: AdminInvoiceDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface RevenueReport {
  type: "month" | "quarter";
  year: number;
  period: number;
  label: string;
  invoiceCount: number;
  paidRevenue: number;
  unpaidTotal: number;
  invoices: AdminInvoiceDTO[];
}
