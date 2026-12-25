import { z } from "zod";

export const auditLogQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  actorType: z.enum(["ADMIN", "EMPLOYEE", "CUSTOMER", "ANONYMOUS"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});
