"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { EmployeeDTO } from "@/features/admins/types";
import { apiRequest } from "@/lib/client-api";

type Permission = "canCreateInvoice" | "canAddProduct";
const labels: Record<Permission, string> = { canCreateInvoice: "Tạo hóa đơn", canAddProduct: "Thêm sản phẩm" };

export function StaffManager({ initialEmployees }: { initialEmployees: EmployeeDTO[] }) {
  const [employees, setEmployees] = useState(initialEmployees);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [permissions, setPermissions] = useState({ canCreateInvoice: false, canAddProduct: false });
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function createEmployee(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    const result = await apiRequest<EmployeeDTO>("/api/admin/staff", "POST", { fullName, email, password, ...permissions });
    setCreating(false);
    if (!result.ok || !result.data) return void toast.error(result.error ?? "Không tạo được tài khoản");
    setEmployees((current) => [result.data!, ...current]);
    setFullName(""); setEmail(""); setPassword("");
    setPermissions({ canCreateInvoice: false, canAddProduct: false });
    toast.success("Đã tạo tài khoản nhân viên");
  }

  async function savePermission(employee: EmployeeDTO, permission: Permission, value: boolean) {
    if (savingId) return;
    const next = { canCreateInvoice: employee.canCreateInvoice, canAddProduct: employee.canAddProduct, [permission]: value };
    setSavingId(employee.id);
    const result = await apiRequest<EmployeeDTO>(`/api/admin/staff/${employee.id}`, "PATCH", next);
    setSavingId(null);
    if (!result.ok || !result.data) return void toast.error(result.error ?? "Không lưu được quyền");
    setEmployees((current) => current.map((row) => row.id === employee.id ? result.data! : row));
    toast.success("Đã cập nhật quyền nhân viên");
  }

  return <div className="space-y-6">
    <Card>
      <h2 className="mb-4 font-serif text-xl font-semibold">Tạo tài khoản nhân viên</h2>
      <form onSubmit={createEmployee} className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="staff-name">Họ tên</Label><Input id="staff-name" required minLength={2} maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
        <div><Label htmlFor="staff-email">Email đăng nhập</Label><Input id="staff-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><Label htmlFor="staff-password">Mật khẩu ban đầu</Label><Input id="staff-password" type="password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} /><p className="mt-1 text-xs text-muted-foreground">Ít nhất 10 ký tự, gồm chữ hoa, chữ thường và số.</p></div>
        <div className="flex flex-wrap items-end gap-x-5 gap-y-2 pb-2">
          {(Object.keys(labels) as Permission[]).map((permission) => <label key={permission} className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-rose" checked={permissions[permission]} onChange={(e) => setPermissions((current) => ({ ...current, [permission]: e.target.checked }))} />{labels[permission]}</label>)}
        </div>
        <div className="sm:col-span-2"><Button type="submit" disabled={creating}>{creating ? "Đang tạo..." : "Tạo tài khoản"}</Button></div>
      </form>
    </Card>

    <section>
      <h2 className="mb-3 font-serif text-xl font-semibold">Tài khoản nhân viên</h2>
      {employees.length === 0 ? <Card><p className="text-sm text-muted-foreground">Chưa có tài khoản nhân viên.</p></Card> : <div className="space-y-3">{employees.map((employee) => <Card key={employee.id}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="font-semibold">{employee.fullName}</p><p className="text-sm text-muted-foreground">{employee.email}</p></div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {(Object.keys(labels) as Permission[]).map((permission) => <label key={permission} className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-rose" checked={employee[permission]} disabled={savingId === employee.id} onChange={(e) => savePermission(employee, permission, e.target.checked)} />{labels[permission]}</label>)}
          </div>
        </div>
      </Card>)}</div>}
    </section>
  </div>;
}
