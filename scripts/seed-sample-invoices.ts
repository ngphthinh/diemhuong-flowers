import "./load-env";
import mongoose from "mongoose";
import { Invoice, type IInvoiceItem } from "../src/features/invoices/model";
import { generateInvoiceCode } from "../src/features/invoices/repository";
import { Product } from "../src/features/products/model";
import { connectDB } from "../src/lib/db/mongoose";
import { foldVi } from "../src/lib/utils";

async function seedSampleInvoices() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Sample invoices are only allowed outside production.");
  }

  await connectDB();
  await Promise.all([Invoice.init(), Product.init()]);
  if (await Invoice.exists({})) {
    console.log("Invoices already exist; sample data was not added.");
    return;
  }

  const products = await Product.find().sort({ createdAt: 1, _id: 1 }).lean();
  if (products.length === 0) throw new Error("Add product sample data before seeding invoices.");
  const now = new Date();
  const samples = Array.from({ length: 12 }, (_, index) => {
    const product = products[index % products.length];
    const quantity = (index % 3) + 1;
    const unitPrice = product.salePrice ?? product.price;
    const subtotal = unitPrice * quantity;
    const discount = index % 4 === 0 ? 50000 : 0;
    const createdAt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 12, 5));
    return {
      code: "",
      codeSearch: "",
      customerName: ["Nguyễn Thu Hà", "Trần Minh Khoa", "Lê Phương Anh", "Phạm Quốc Bảo"][index % 4],
      customerNameSearch: "",
      customerPhone: `09012345${String(index).padStart(2, "0")}`,
      customerPhoneSearch: "",
      customerAddress: "Địa chỉ mẫu",
      note: "Dữ liệu mẫu để xem báo cáo doanh thu",
      items: [{ productId: product._id, code: product.code, name: product.name, image: product.images[0], unitPrice, quantity, lineTotal: subtotal }] as IInvoiceItem[],
      isShort: false,
      subtotal,
      discount,
      total: subtotal - discount,
      paymentMethod: index % 2 === 0 ? "CASH" as const : "TRANSFER" as const,
      paymentStatus: index % 4 === 3 ? "UNPAID" as const : "PAID" as const,
      createdBy: "sample-data",
      createdAt,
      updatedAt: createdAt,
    };
  });

  const shortInvoiceDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 10, 5));
  samples.push({
    code: "",
    codeSearch: "",
    customerName: "Khách đặt hoa riêng",
    customerNameSearch: "",
    customerPhone: "0900000012",
    customerPhoneSearch: "",
    customerAddress: "Địa chỉ mẫu",
    note: "Hóa đơn mẫu ngắn gọn",
    items: [{ code: "SP-TN", name: "Bó hoa đặt riêng", unitPrice: 720000, quantity: 1, lineTotal: 720000 }],
    isShort: true,
    subtotal: 720000,
    discount: 0,
    total: 720000,
    paymentMethod: "CASH",
    paymentStatus: "PAID",
    createdBy: "sample-data",
    createdAt: shortInvoiceDate,
    updatedAt: shortInvoiceDate,
  });

  for (const sample of samples) {
    sample.code = await generateInvoiceCode();
    sample.codeSearch = foldVi(sample.code);
    sample.customerNameSearch = foldVi(sample.customerName);
    sample.customerPhoneSearch = (sample.customerPhone ?? "").replace(/\s/g, "");
  }
  await Invoice.insertMany(samples);
  console.log(`Added ${samples.length} sample invoices across the last 12 months.`);
}

seedSampleInvoices()
  .catch((error) => {
    console.error("Failed to seed sample invoices:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
