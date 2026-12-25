import "./load-env";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db/mongoose";
import { syncAllIndexes } from "../src/lib/db/indexes";
import { backfillSearchFields } from "../src/lib/db/backfill-search";

async function main() {
  await connectDB();
  const collections = await syncAllIndexes();
  console.log("✅ Đã đồng bộ index cho:", collections.join(", "));
  const updated = await backfillSearchFields();
  console.log(`✅ Đã cập nhật trường tìm kiếm cho ${updated} bản ghi.`);
}

main()
  .catch((e) => {
    console.error("❌ Lỗi:", e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
