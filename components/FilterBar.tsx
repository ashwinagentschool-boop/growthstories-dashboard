"use client";

import { Lead } from "@/lib/types";

export type Filters = {
  search: string;
  source: string;
  status: string;
  classification: string;
  minQuality: number;
};

type Props = {
  filters: Filters;
  setFilters: (f: Filters) => void;
  allSources: string[];
};

export function FilterBar({ filters, setFilters, allSources }: Props) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) =>
    setFilters({ ...filters, [k]: v });

  return (
    <div className="flex gap-2 items-center flex-wrap mb-6">
      <input
        type="text"
        placeholder="Search title, body, locality, author..."
        value={filters.search}
        onChange={(e) => set("search", e.target.value)}
        className="flex-1 min-w-[220px] px-3 py-1.5 border border-stone-200 rounded-md text-sm bg-white"
      />
      <select
        value={filters.source}
        onChange={(e) => set("source", e.target.value)}
        className="px-3 py-1.5 border border-stone-200 rounded-md text-sm bg-white"
      >
        <option value="">All sources</option>
        {allSources.map((s) => (
          <option key={s} value={s}>
            r/{s}
          </option>
        ))}
      </select>
      <select
        value={filters.status}
        onChange={(e) => set("status", e.target.value)}
        className="px-3 py-1.5 border border-stone-200 rounded-md text-sm bg-white"
      >
        <option value="">All status</option>
        <option value="new">New</option>
        <option value="contacted">Contacted</option>
        <option value="skip">Skip</option>
        <option value="done">Done</option>
      </select>
      <select
        value={filters.classification}
        onChange={(e) => set("classification", e.target.value)}
        className="px-3 py-1.5 border border-stone-200 rounded-md text-sm bg-white"
      >
        <option value="">All types</option>
        <option value="end_user">End-users only</option>
        <option value="agent">Agents only</option>
        <option value="unclear">Unclear only</option>
      </select>
      <select
        value={filters.minQuality}
        onChange={(e) => set("minQuality", parseInt(e.target.value))}
        className="px-3 py-1.5 border border-stone-200 rounded-md text-sm bg-white"
      >
        <option value="1">Quality ≥ 1</option>
        <option value="4">Quality ≥ 4</option>
        <option value="6">Quality ≥ 6</option>
        <option value="8">Quality ≥ 8</option>
      </select>
    </div>
  );
}

export function applyFilters(leads: Lead[], filters: Filters): Lead[] {
  const s = filters.search.toLowerCase().trim();
  return leads.filter((l) => {
    if (filters.source && l.source !== filters.source) return false;
    if (filters.status && l.status !== filters.status) return false;
    if (filters.classification && l.classification !== filters.classification) return false;
    if (filters.minQuality > 1 && (l.quality_score ?? 0) < filters.minQuality) return false;
    if (s) {
      const hay = [
        l.title,
        l.body ?? "",
        l.locality ?? "",
        l.author,
        l.comment ?? "",
      ].join(" ").toLowerCase();
      if (!hay.includes(s)) return false;
    }
    return true;
  });
}
