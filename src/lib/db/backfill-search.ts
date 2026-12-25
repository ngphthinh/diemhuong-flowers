import type { Document } from "mongodb";
import { foldVi } from "@/lib/utils";
import { Product } from "@/features/products/model";
import { Invoice } from "@/features/invoices/model";
import { ContactRequest } from "@/features/contact-requests/model";

type SearchField = {
  target: string;
  source: string;
  normalize: (value: string) => string;
};

const searchFields: Array<{ collection: string; fields: SearchField[] }> = [
  {
    collection: Product.collection.name,
    fields: [{ target: "nameSearch", source: "name", normalize: foldVi }],
  },
  {
    collection: Invoice.collection.name,
    fields: [
      { target: "codeSearch", source: "code", normalize: foldVi },
      { target: "customerNameSearch", source: "customerName", normalize: foldVi },
      { target: "customerPhoneSearch", source: "customerPhone", normalize: (value) => value.replace(/\s/g, "") },
    ],
  },
  {
    collection: ContactRequest.collection.name,
    fields: [
      { target: "customerNameSearch", source: "customerName", normalize: foldVi },
      { target: "phoneSearch", source: "phone", normalize: (value) => value.replace(/\D/g, "") },
      { target: "emailSearch", source: "email", normalize: foldVi },
      { target: "messageSearch", source: "message", normalize: foldVi },
    ],
  },
];

/** Backfill normalized search values for documents created before these fields existed. */
export async function backfillSearchFields() {
  const db = Product.db.connection.db;
  if (!db) throw new Error("MongoDB connection is not ready");

  const batchSize = 500;
  let updated = 0;
  for (const spec of searchFields) {
    const collection = db.collection(spec.collection);
    const cursor = collection.find(
      { $or: spec.fields.map((field) => ({ [field.target]: { $exists: false } })) },
      { projection: { _id: 1, ...Object.fromEntries(spec.fields.map((field) => [field.source, 1])) } },
    );
    let operations: Array<{
      updateOne: {
        filter: { _id: unknown };
        update: { $set: Record<string, string> };
      };
    }> = [];

    for await (const doc of cursor) {
      const set: Record<string, string> = {};
      for (const field of spec.fields) {
        set[field.target] = field.normalize(String((doc as Document)[field.source] ?? ""));
      }
      operations.push({ updateOne: { filter: { _id: doc._id }, update: { $set: set } } });

      if (operations.length === batchSize) {
        await collection.bulkWrite(operations as Parameters<typeof collection.bulkWrite>[0], { ordered: false });
        updated += operations.length;
        operations = [];
      }
    }

    if (operations.length) {
      await collection.bulkWrite(operations as Parameters<typeof collection.bulkWrite>[0], { ordered: false });
      updated += operations.length;
    }
  }
  return updated;
}
