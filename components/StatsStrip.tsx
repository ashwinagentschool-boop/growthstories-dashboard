"use client";

import { Lead } from "@/lib/types";

export function StatsStrip({ leads }: { leads: Lead[] }) {
  const total = leads.length;
  const endUsers = leads.filter((l) => l.classification === "end_user").length;
  const agents = leads.filter((l) => l.classification === "agent").length;
  const newCount = leads.filter((l) => l.status === "new").length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      <StatCard label="Total leads" value={total} color="slate" />
      <StatCard label="End-users" value={endUsers} color="emerald" />
      <StatCard label="Agents" value={agents} color="stone" />
      <StatCard label="New (unactioned)" value={newCount} color="sky" />
    </div>
  );
}

type ColorKey = "slate" | "emerald" | "stone" | "sky";

const COLORS: Record<ColorKey, { border: string; bg: string; label: string; value: string }> = {
  slate:   { border: "border-slate-500",   bg: "bg-slate-50",   label: "text-slate-700",   value: "text-slate-900" },
  emerald: { border: "border-emerald-500", bg: "bg-emerald-50", label: "text-emerald-700", value: "text-emerald-900" },
  stone:   { border: "border-stone-500",   bg: "bg-stone-50",   label: "text-stone-700",   value: "text-stone-900" },
  sky:     { border: "border-sky-500",     bg: "bg-sky-50",     label: "text-sky-700",     value: "text-sky-900" },
};

function StatCard({ label, value, color }: { label: string; value: number; color: ColorKey }) {
  const c = COLORS[color];
  return (
    <div className={`${c.bg} border-2 ${c.border} rounded-lg px-4 py-3.5`}>
      <p className={`text-xs font-bold uppercase tracking-wide ${c.label} mb-1`}>{label}</p>
      <p className={`text-3xl font-bold ${c.value} leading-none`}>{value}</p>
    </div>
  );
}
