import { ImageResponse } from "next/og";
import { formatCost } from "@/lib/format";
import { loadReport } from "@/lib/report/load";
import { percentSaved, verdictFor } from "@/lib/report/summary";

export const alt = "TokenTrim savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await loadReport(id);
  const r = report?.result;

  const headline = !r
    ? "See how much you're overpaying for AI"
    : verdictFor(r) === "already-efficient"
      ? "Already running efficiently"
      : `Save ${formatCost(r.monthlySaving)} a month`;
  const detail = r
    ? `${formatCost(r.currentCost)} → ${formatCost(r.optimisedCost)} per month · ${percentSaved(r.currentCost, r.optimisedCost)} less · ${formatCost(r.annualSaving)} a year`
    : "Free LLM cost optimizer";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#ecfdf5",
        color: "#18181b",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ fontSize: 32, fontWeight: 700, color: "#047857", letterSpacing: 2 }}>
        TOKENTRIM
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>{headline}</div>
        <div style={{ fontSize: 36, color: "#3f3f46" }}>{detail}</div>
      </div>
      <div style={{ fontSize: 28, color: "#52525b" }}>
        LLM API savings report · list prices, deterministic maths
      </div>
    </div>,
    size,
  );
}
