import "server-only";
import bcrypt from "bcryptjs";
import { ConflictError } from "@/lib/errors";
import { Admin } from "./model";
import { findAdminByEmailWithPassword } from "./repository";
import type { EmployeeCreateInput } from "./schema";

export interface AuthedAdmin {
  id: string;
  email: string;
  fullName: string;
  role: "ADMIN" | "EMPLOYEE";
  permissions: { canCreateInvoice: boolean; canAddProduct: boolean };
}

// Hash dùng khi email không tồn tại, để thời gian phản hồi không lộ email nào có thật.
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 10);

export async function verifyAdminCredentials(email: string, password: string): Promise<AuthedAdmin | null> {
  const normalized = email.trim().toLowerCase();


  const admin = await findAdminByEmailWithPassword(normalized);
  const ok = await bcrypt.compare(password, admin?.password ?? DUMMY_HASH);
  if (!admin || !ok) return null;
  return {
    id: String(admin._id), email: admin.email, fullName: admin.fullName, role: admin.role,
    permissions: {
      canCreateInvoice: admin.role === "ADMIN" || admin.permissions?.canCreateInvoice === true,
      canAddProduct: admin.role === "ADMIN" || admin.permissions?.canAddProduct === true,
    },
  };
}

export async function adminListEmployees() {
  const employees = await Admin.find({ role: "EMPLOYEE" }).sort({ createdAt: -1 }).lean();
  return employees.map((employee) => ({
    id: String(employee._id), email: employee.email, fullName: employee.fullName,
    canCreateInvoice: employee.permissions?.canCreateInvoice ?? false,
    canAddProduct: employee.permissions?.canAddProduct ?? false,
    createdAt: employee.createdAt.toISOString(),
  }));
}

export async function adminCreateEmployee(input: EmployeeCreateInput) {
  const email = input.email.trim().toLowerCase();
  if (await Admin.exists({ email })) throw new ConflictError("Email này đã được sử dụng", "email");
  const employee = await Admin.create({
    email,
    fullName: input.fullName.trim(),
    password: await bcrypt.hash(input.password, 12),
    role: "EMPLOYEE",
    permissions: { canCreateInvoice: input.canCreateInvoice, canAddProduct: input.canAddProduct },
  });
  return {
    id: String(employee._id), email: employee.email, fullName: employee.fullName,
    canCreateInvoice: employee.permissions.canCreateInvoice, canAddProduct: employee.permissions.canAddProduct,
    createdAt: employee.createdAt.toISOString(),
  };
}

export async function adminUpdateEmployeePermissions(id: string, permissions: { canCreateInvoice: boolean; canAddProduct: boolean }) {
  const employee = await Admin.findOneAndUpdate({ _id: id, role: "EMPLOYEE" }, { $set: { permissions } }, { new: true }).lean();
  return employee ? {
    id: String(employee._id), email: employee.email, fullName: employee.fullName,
    canCreateInvoice: employee.permissions?.canCreateInvoice ?? false,
    canAddProduct: employee.permissions?.canAddProduct ?? false,
    createdAt: employee.createdAt.toISOString(),
  } : null;
}
