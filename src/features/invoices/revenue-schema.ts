import { z } from "zod";

export const revenueReportQuerySchema = z.object({
  type: z.enum(["month", "quarter"]).default("month"),
  year: z.coerce.number().int().min(2000).max(2100),
  period: z.coerce.number().int().min(1).max(12),
}).refine((query) => query.type !== "quarter" || query.period <= 4, {
  path: ["period"],
  message: "Quý phải nằm trong khoảng 1 đến 4",
});

export type RevenueReportQuery = z.infer<typeof revenueReportQuerySchema>;
