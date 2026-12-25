import "server-only";
import { cookies } from "next/headers";
import { Admin } from "@/features/admins/model";
import { connectDB } from "@/lib/db/mongoose";
import { SESSION_COOKIE, signSession, verifySession, type SessionPayload } from "./token";

const SHORT_TTL = 60 * 60 * 12; // 12 giờ (cookie phiên — mất khi đóng trình duyệt)
const REMEMBER_TTL = 60 * 60 * 24 * 7; // 7 ngày

export async function createSession(payload: SessionPayload, remember: boolean): Promise<void> {
  const ttl = remember ? REMEMBER_TTL : SHORT_TTL;
  const token = await signSession(payload, ttl);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: REMEMBER_TTL } : {}),
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export async function getSession(): Promise<SessionPayload | null> {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session || session.role === "ADMIN") return session;
  await connectDB();
  const employee = await Admin.findById(session.sub).select("role permissions fullName email").lean();
  if (!employee || employee.role !== "EMPLOYEE") return null;
  return {
    ...session,
    email: employee.email,
    fullName: employee.fullName,
    permissions: {
      canCreateInvoice: employee.permissions?.canCreateInvoice ?? false,
      canAddProduct: employee.permissions?.canAddProduct ?? false,
    },
  };
}
