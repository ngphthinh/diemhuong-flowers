import { Schema, model, models, type Model, type Types } from "mongoose";

export type AuditActorType = "ADMIN" | "EMPLOYEE" | "CUSTOMER" | "ANONYMOUS";

export interface IAuditLog {
  _id: Types.ObjectId;
  actorType: AuditActorType;
  actorId?: string;
  actorName?: string;
  actorEmail?: string;
  action: string;
  method: string;
  path: string;
  status: number;
  success: boolean;
  ip: string;
  userAgent: string;
  createdAt: Date;
  expiresAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>({
  actorType: { type: String, enum: ["ADMIN", "EMPLOYEE", "CUSTOMER", "ANONYMOUS"], required: true },
  actorId: { type: String },
  actorName: { type: String },
  actorEmail: { type: String },
  action: { type: String, required: true, maxlength: 160 },
  method: { type: String, required: true, maxlength: 10 },
  path: { type: String, required: true, maxlength: 300 },
  status: { type: Number, required: true },
  success: { type: Boolean, required: true },
  ip: { type: String, required: true, maxlength: 80 },
  userAgent: { type: String, required: true, maxlength: 512 },
  expiresAt: { type: Date, required: true },
}, { timestamps: { createdAt: true, updatedAt: false } });

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ actorEmail: 1, createdAt: -1 });
AuditLogSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "audit_log_expiry_ttl" });

export const AuditLog: Model<IAuditLog> = (models.AuditLog as Model<IAuditLog>) || model<IAuditLog>("AuditLog", AuditLogSchema, "audit_logs");
