import type { Metadata } from "next";
import { connection } from "next/server";
import { StaffManager } from "@/components/admin/staff-manager";
import { PageHeader } from "@/components/admin/ui";
import { adminListEmployees } from "@/features/admins/service";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Nhân viên" };

export default async function StaffPage() {
  await connection();
  await requireAdminPage();
  const employees = await adminListEmployees();
  return <>
    <PageHeader title="Nhân viên" description="Tạo tài khoản và cấp quyền tạo hóa đơn hoặc thêm sản phẩm." />
    <StaffManager initialEmployees={employees} />
  </>;
}
