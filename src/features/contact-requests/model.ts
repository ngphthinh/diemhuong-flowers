import { Schema, model, models, type Model, type Types } from "mongoose";
import { foldVi } from "@/lib/utils";

import { CONTACT_STATUS, type ContactStatus } from "./constants";

export { CONTACT_STATUS, type ContactStatus };

export interface IContactRequest {
  _id: Types.ObjectId;
  customerName: string;
  customerNameSearch?: string;
  phone: string;
  phoneSearch?: string;
  email?: string;
  emailSearch?: string;
  productId?: Types.ObjectId;
  message: string;
  messageSearch?: string;
  status: ContactStatus;
  createdAt: Date;
}

const ContactRequestSchema = new Schema<IContactRequest>(
  {
    customerName: { type: String, required: true, trim: true },
    customerNameSearch: { type: String, default: "", select: false },
    phone: { type: String, required: true, trim: true },
    phoneSearch: { type: String, default: "", select: false },
    email: { type: String, trim: true, lowercase: true },
    emailSearch: { type: String, default: "", select: false },
    productId: { type: Schema.Types.ObjectId, ref: "Product" },
    message: { type: String, required: true, trim: true },
    messageSearch: { type: String, default: "", select: false },
    status: { type: String, enum: CONTACT_STATUS, default: "PENDING" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

ContactRequestSchema.pre("validate", function () {
  this.customerNameSearch = foldVi(this.customerName ?? "");
  this.phoneSearch = (this.phone ?? "").replace(/\D/g, "");
  this.emailSearch = foldVi(this.email ?? "");
  this.messageSearch = foldVi(this.message ?? "");
});

ContactRequestSchema.index({ status: 1, createdAt: -1 });
ContactRequestSchema.index({ productId: 1 });

export const ContactRequest: Model<IContactRequest> =
  (models.ContactRequest as Model<IContactRequest>) ||
  model<IContactRequest>("ContactRequest", ContactRequestSchema, "contact_requests");
