import type { Metadata } from "next";
import { InvoiceForm } from "@/components/admin/invoice-form";
import { PageHeader } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Tạo hóa đơn" };

export default async function CreateInvoicePage() {
  await requireAdminPage("canCreateInvoice");
  return (
    <>
      <PageHeader
        title="Tạo hóa đơn"
        crumbs={[
          { label: "Hóa đơn", href: "/admin/invoices" },
          { label: "Tạo mới" },
        ]}
      />
      <InvoiceForm />
    </>
  );
}
