"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Lead, HourlyBatch, UserProfile } from "@/lib/types";
import {
  formatBatchTime,
  formatDayHeading,
  dayKey,
} from "@/lib/format";
import { LeadCard } from "@/components/LeadCard";
import { FilterBar, Filters, applyFilters } from "@/components/FilterBar";
import { StatsStrip } from "@/components/StatsStrip";
import { TwitterSection } from "@/components/TwitterSection";

type BatchGroup = {
  batchId: number | null;     // null = "no batch" bucket
  runAt: string | null;
  leads: Lead[];
};

type DayGroup = {
  dayKey: string;
  date: Date;
  batches: BatchGroup[];
};

export default function HomePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [batches, setBatches] = useState<HourlyBatch[]>([]);
  const [profiles, setProfiles] = useState<Map<string, UserProfile>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [collapsedDays, setCollapsedDays] = useState<Set<string>>(new Set());

  const [filters, setFilters] = useState<Filters>({
    search: "",
    source: "",
    status: "",
    classification: "",
    minQuality: 1,
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [leadsRes, batchesRes, profilesRes] = await Promise.all([
        supabase
          .from("leads")
          .select("*")
          .order("posted_at", { ascending: false })
          .limit(500),
        supabase.from("hourly_batches").select("*").order("run_at", { ascending: false }).limit(100),
        supabase.from("user_profiles").select("*").limit(500),
      ]);

      if (leadsRes.error) throw leadsRes.error;
      if (batchesRes.error) throw batchesRes.error;
      if (profilesRes.error) throw profilesRes.error;

      setLeads(leadsRes.data ?? []);
      setBatches(batchesRes.data ?? []);
      const pmap = new Map<string, UserProfile>();
      for (const p of profilesRes.data ?? []) pmap.set(p.author, p);
      setProfiles(pmap);

      // Auto-collapse all but the most recent day
      const days = new Set<string>();
      for (const l of leadsRes.data ?? []) days.add(dayKey(l.posted_at));
      const sortedDays = Array.from(days).sort().reverse();
      const collapse = new Set(sortedDays.slice(1));
      setCollapsedDays(collapse);
    } catch (e: any) {
      setError(e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  // ─── Group leads by day → batch ──────────────────────────
  const allSources = useMemo(() => {
    const set = new Set<string>();
    for (const l of leads) set.add(l.source);
    return Array.from(set).sort();
  }, [leads]);

  const filteredLeads = useMemo(() => applyFilters(leads, filters), [leads, filters]);

  const dayGroups: DayGroup[] = useMemo(() => {
    const batchMap = new Map<number, HourlyBatch>();
    for (const b of batches) batchMap.set(b.id, b);

    const days = new Map<string, DayGroup>();

    for (const l of filteredLeads) {
      const k = dayKey(l.posted_at);
      if (!days.has(k)) {
        days.set(k, {
          dayKey: k,
          date: new Date(l.posted_at),
          batches: [],
        });
      }
      const day = days.get(k)!;
      const bId = l.batch_id;
      let bg = day.batches.find((b) => b.batchId === bId);
      if (!bg) {
        const batch = bId !== null ? batchMap.get(bId) : null;
        bg = {
          batchId: bId,
          runAt: batch?.run_at ?? null,
          leads: [],
        };
        day.batches.push(bg);
      }
      bg.leads.push(l);
    }

    // Sort: days desc, batches within day desc by runAt
    const result = Array.from(days.values()).sort((a, b) => b.dayKey.localeCompare(a.dayKey));
    for (const d of result) {
      d.batches.sort((a, b) => {
        if (!a.runAt) return 1;
        if (!b.runAt) return -1;
        return b.runAt.localeCompare(a.runAt);
      });
    }
    return result;
  }, [filteredLeads, batches]);

  // ─── Mutations ───────────────────────────────────────────
  async function updateLead(id: number, patch: Partial<Lead>) {
    // Optimistic
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

    const { error } = await supabase.from("leads").update(patch).eq("id", id);
    if (error) {
      console.error("Update failed:", error);
      alert("Update failed: " + error.message);
      // Reload to revert
      loadData();
    }
  }

  function toggleDay(k: string) {
    setCollapsedDays((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  }

  // ─── Render ──────────────────────────────────────────────
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Title */}
      <div className="border-b border-stone-200 pb-4 mb-6">
        <h1 className="text-[22px] font-medium">Growth Stories — Channel Partner Lead Sheet</h1>
        <div className="flex items-baseline gap-3 mt-1">
          <p className="text-sm text-stone-500">Ashwin</p>
          <button
            onClick={loadData}
            className="text-xs text-sky-600 hover:underline"
            disabled={loading}
          >
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-3 mb-4 text-sm">
          Error: {error}
        </div>
      )}

      <StatsStrip leads={filteredLeads} />

      <FilterBar filters={filters} setFilters={setFilters} allSources={allSources} />

      {loading && leads.length === 0 && (
        <p className="text-stone-500 text-sm">Loading leads…</p>
      )}

      {!loading && filteredLeads.length === 0 && (
        <p className="text-stone-500 text-sm">No leads match the current filters.</p>
      )}

      {dayGroups.map((day) => {
        const collapsed = collapsedDays.has(day.dayKey);
        const dayLeadCount = day.batches.reduce((acc, b) => acc + b.leads.length, 0);
        const newCount = day.batches.reduce(
          (acc, b) => acc + b.leads.filter((l) => l.status === "new").length,
          0
        );
        return (
          <div key={day.dayKey} className="mb-6">
            <button
              onClick={() => toggleDay(day.dayKey)}
              className="flex items-baseline gap-3 mb-3 text-left w-full hover:bg-stone-50 rounded-md p-1"
            >
              <span className="text-[10px] text-stone-400">{collapsed ? "▸" : "▾"}</span>
              <h2 className="text-lg font-medium">{formatDayHeading(day.date)}</h2>
              <span className="text-xs text-stone-500">
                {dayLeadCount} leads · {newCount} new
              </span>
            </button>

            {!collapsed &&
              day.batches.map((batch) => (
                <div key={batch.batchId ?? "no-batch"} className="mb-4">
                  <div className="text-xs text-stone-500 mb-2 pl-1">
                    ▾{" "}
                    {batch.runAt
                      ? `${formatBatchTime(new Date(batch.runAt))} run — ${batch.leads.length} leads`
                      : `Unbatched — ${batch.leads.length} leads`}
                  </div>
                  {batch.leads.map((lead) => (
                    <LeadCard
                      key={lead.id}
                      lead={lead}
                      profile={profiles.get(lead.author) ?? null}
                      onUpdate={updateLead}
                    />
                  ))}
                </div>
              ))}
          </div>
        );
      })}
	  <TwitterSection />          {/* ← NEW */}
    </main>
  );
}
