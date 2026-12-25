"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, NativeSelect } from "@/components/ui/input";

export function RevenueReportFilters({ type, year, period }: { type: "month" | "quarter"; year: number; period: number }) {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState(type);
  const [selectedPeriod, setSelectedPeriod] = useState(String(period));
  const [selectedYear, setSelectedYear] = useState(String(year));
  const count = selectedType === "month" ? 12 : 4;

  function changeType(next: "month" | "quarter") {
    setSelectedType(next);
    if (Number(selectedPeriod) > (next === "month" ? 12 : 4)) setSelectedPeriod("1");
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    router.push(`/admin/reports/revenue?type=${selectedType}&year=${encodeURIComponent(selectedYear)}&period=${selectedPeriod}`);
  }

  return (
    <form onSubmit={submit} className="mb-5 grid gap-3 rounded-2xl border border-border bg-white p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
      <div>
        <Label htmlFor="report-type">Loại kỳ</Label>
        <NativeSelect id="report-type" value={selectedType} onChange={(e) => changeType(e.target.value as "month" | "quarter")}>
          <option value="month">Theo tháng</option>
          <option value="quarter">Theo quý</option>
        </NativeSelect>
      </div>
      <div>
        <Label htmlFor="report-period">{selectedType === "month" ? "Tháng" : "Quý"}</Label>
        <NativeSelect id="report-period" value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}>
          {Array.from({ length: count }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{selectedType === "month" ? `Tháng ${n}` : `Quý ${n}`}</option>)}
        </NativeSelect>
      </div>
      <div>
        <Label htmlFor="report-year">Năm</Label>
        <Input id="report-year" type="number" min={2000} max={2100} value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} />
      </div>
      <Button type="submit">Xem báo cáo</Button>
    </form>
  );
}
