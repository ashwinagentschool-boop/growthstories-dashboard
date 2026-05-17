"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Tweet, TrackedHandle } from "@/lib/types";
import { dayKey, formatDayHeading, formatRelative } from "@/lib/format";
import { TweetCard } from "@/components/TweetCard";

type DayGroup = { dayKey: string; date: Date; tweets: Tweet[] };

const PILLS: Array<{
  value: "" | NonNullable<Tweet["classification"]>;
  label: string;
  cls: string;
}> = [
  { value: "",                label: "All",            cls: "bg-stone-900 text-white" },
  { value: "project_launch",  label: "🚀 Launches",    cls: "bg-rose-100 text-rose-800" },
  { value: "listing",         label: "🏷️ Listings",    cls: "bg-orange-100 text-orange-800" },
  { value: "news",            label: "📰 News",        cls: "bg-sky-100 text-sky-800" },
  { value: "market_intel",    label: "📊 Intel",       cls: "bg-indigo-100 text-indigo-800" },
  { value: "opinion",         label: "💭 Opinion",     cls: "bg-stone-100 text-stone-700" },
];

const OLDER_LOAD_INCREMENT = 30;

// Return today's dayKey in IST
function todayKey(): string {
  return dayKey(new Date().toISOString());
}

export default function TweetsPage() {
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [handles, setHandles] = useState<TrackedHandle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // "today only" mode is the default. Click "Show older" to reveal previous days.
  const [showOlder, setShowOlder] = useState(false);
  const [olderLimit, setOlderLimit] = useState(OLDER_LOAD_INCREMENT);
  const [collapsedDays, setCollapsedDays] = useState<Set<string>>(new Set());

  const [filters, setFilters] = useState({
    search: "",
    handle: "",
    classification: "" as "" | NonNullable<Tweet["classification"]>,
    onlyHighSignal: false,
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [tweetsRes, handlesRes] = await Promise.all([
        supabase
          .from("tweets")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(500),
        supabase.from("tracked_handles").select("*").eq("active", true),
      ]);
      if (tweetsRes.error) throw tweetsRes.error;
      if (handlesRes.error) throw handlesRes.error;
      setTweets(tweetsRes.data ?? []);
      setHandles(handlesRes.data ?? []);
    } catch (e: any) {
      setError(e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  async function updateTweet(id: number, patch: Partial<Tweet>) {
    setTweets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    const { error } = await supabase.from("tweets").update(patch).eq("id", id);
    if (error) {
      console.error("Tweet update failed:", error);
      alert("Update failed: " + error.message);
      loadData();
    }
  }

  const filteredTweets = useMemo(() => {
    const s = filters.search.toLowerCase().trim();
    return tweets.filter((t) => {
      if (filters.handle && t.handle !== filters.handle) return false;
      if (filters.classification && t.classification !== filters.classification) return false;
      if (filters.onlyHighSignal && !t.is_high_signal) return false;
      if (s) {
        const hay = [
          t.text,
          t.handle,
          t.author_name ?? "",
          t.locality ?? "",
          t.builder_name ?? "",
          t.comment ?? "",
        ].join(" ").toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
  }, [tweets, filters]);

  // Split filtered tweets into today vs older buckets
  const { todayTweets, olderTweets } = useMemo(() => {
    const today = todayKey();
    const todayArr: Tweet[] = [];
    const olderArr: Tweet[] = [];
    for (const t of filteredTweets) {
      if (dayKey(t.created_at) === today) todayArr.push(t);
      else olderArr.push(t);
    }
    return { todayTweets: todayArr, olderTweets: olderArr };
  }, [filteredTweets]);

  // Group older tweets by day, then apply the lazy-load limit
  const olderDayGroups: DayGroup[] = useMemo(() => {
    const visible = olderTweets.slice(0, olderLimit);
    const days = new Map<string, DayGroup>();
    for (const t of visible) {
      const k = dayKey(t.created_at);
      if (!days.has(k)) {
        days.set(k, { dayKey: k, date: new Date(t.created_at), tweets: [] });
      }
      days.get(k)!.tweets.push(t);
    }
    return Array.from(days.values()).sort((a, b) => b.dayKey.localeCompare(a.dayKey));
  }, [olderTweets, olderLimit]);

  const stats = useMemo(() => {
    const total = filteredTweets.length;
    const todayCount = todayTweets.length;
    const todayHigh = todayTweets.filter((t) => t.is_high_signal).length;
    const lastFetched = handles
      .map((h) => h.last_fetched_at)
      .filter(Boolean)
      .sort()
      .reverse()[0];
    return { total, todayCount, todayHigh, lastFetched };
  }, [filteredTweets, todayTweets, handles]);

  // Reset limit + collapse state when filters change
  useEffect(() => {
    setOlderLimit(OLDER_LOAD_INCREMENT);
  }, [filters]);

  function toggleDay(k: string) {
    setCollapsedDays((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  }

  const hasMoreOlder = olderTweets.length > olderLimit;

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="border-b border-stone-200 pb-4 mb-5">
        <h1 className="text-[22px] font-medium">📡 Twitter Feed</h1>
        <p className="text-sm text-stone-500 mt-1">
          {stats.todayCount} today
          {stats.todayHigh > 0 && <> · {stats.todayHigh} high-signal</>}
          {" · "}
          {stats.total} total
          {stats.lastFetched && <> · fetched {formatRelative(stats.lastFetched)}</>}
          {" · "}
          <button
            onClick={loadData}
            className="text-sky-600 hover:underline"
            disabled={loading}
          >
            {loading ? "Loading…" : "Refresh"}
          </button>
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-3 mb-4 text-sm">
          Error: {error}
        </div>
      )}

      {/* Pill filters */}
      <div className="flex gap-1.5 flex-wrap mb-3">
        {PILLS.map((p) => {
          const active = filters.classification === p.value;
          return (
            <button
              key={p.value}
              onClick={() => setFilters({ ...filters, classification: p.value })}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all border ${
                active
                  ? `${p.cls} border-transparent shadow-sm scale-105`
                  : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
              }`}
            >
              {p.label}
            </button>
          );
        })}
        <button
          onClick={() =>
            setFilters({ ...filters, onlyHighSignal: !filters.onlyHighSignal })
          }
          className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all border ${
            filters.onlyHighSignal
              ? "bg-rose-600 text-white border-transparent shadow-sm scale-105"
              : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
          }`}
        >
          🔥 High signal
        </button>
      </div>

      {/* Search + handle filter */}
      <div className="flex gap-2 items-center flex-wrap mb-6">
        <input
          type="text"
          placeholder="Search tweets, handles, localities..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="flex-1 min-w-[220px] px-3 py-1.5 border border-stone-200 rounded-md text-sm bg-white"
        />
        <select
          value={filters.handle}
          onChange={(e) => setFilters({ ...filters, handle: e.target.value })}
          className="px-3 py-1.5 border border-stone-200 rounded-md text-sm bg-white"
        >
          <option value="">All handles</option>
          {handles.map((h) => (
            <option key={h.handle} value={h.handle}>
              @{h.handle}
            </option>
          ))}
        </select>
      </div>

      {loading && tweets.length === 0 && (
        <p className="text-stone-500 text-sm">Loading tweets…</p>
      )}

      {/* TODAY — always visible */}
      {!loading && (
        <section className="mb-6">
          <div className="flex items-baseline gap-3 mb-3">
            <h2 className="text-base font-medium">Today · {formatDayHeading(new Date())}</h2>
            <span className="text-xs text-stone-500">
              {todayTweets.length} tweet{todayTweets.length === 1 ? "" : "s"}
            </span>
          </div>

          {todayTweets.length === 0 && (
            <div className="bg-stone-50 border border-stone-200 rounded-md p-6 text-center">
              <p className="text-stone-500 text-sm">
                No tweets today yet.
              </p>
              <p className="text-stone-400 text-xs mt-1">
                {tweets.length === 0
                  ? "Run fetch_tweets.py to pull tweets."
                  : olderTweets.length > 0
                  ? `${olderTweets.length} tweets from earlier — click "Show older" below.`
                  : "Try clearing filters."}
              </p>
            </div>
          )}

          {todayTweets.map((tweet) => (
            <TweetCard key={tweet.id} tweet={tweet} onUpdate={updateTweet} loadEmbed />
          ))}
        </section>
      )}

      {/* OLDER — hidden by default */}
      {!loading && olderTweets.length > 0 && (
        <section className="mt-8 pt-4 border-t border-stone-200">
          {!showOlder ? (
            <button
              onClick={() => setShowOlder(true)}
              className="w-full py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-medium rounded-md transition-colors"
            >
              Show {olderTweets.length} older tweets
            </button>
          ) : (
            <>
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="text-sm font-medium text-stone-600">
                  Older tweets
                </h2>
                <button
                  onClick={() => {
                    setShowOlder(false);
                    setOlderLimit(OLDER_LOAD_INCREMENT);
                  }}
                  className="text-xs text-stone-500 hover:underline"
                >
                  Hide
                </button>
              </div>

              {olderDayGroups.map((day) => {
                const collapsed = collapsedDays.has(day.dayKey);
                const high = day.tweets.filter((t) => t.is_high_signal).length;
                return (
                  <div key={day.dayKey} className="mb-6">
                    <button
                      onClick={() => toggleDay(day.dayKey)}
                      className="flex items-baseline gap-3 mb-3 text-left w-full hover:bg-stone-50 rounded-md p-1"
                    >
                      <span className="text-[10px] text-stone-400">{collapsed ? "▸" : "▾"}</span>
                      <h3 className="text-base font-medium">{formatDayHeading(day.date)}</h3>
                      <span className="text-xs text-stone-500">
                        {day.tweets.length} tweets{high > 0 && <> · {high} high-signal</>}
                      </span>
                    </button>
                    {!collapsed &&
                      day.tweets.map((tweet) => (
                        <TweetCard key={tweet.id} tweet={tweet} onUpdate={updateTweet} loadEmbed />
                      ))}
                  </div>
                );
              })}

              {hasMoreOlder && (
                <div className="text-center py-4">
                  <button
                    onClick={() => setOlderLimit(olderLimit + OLDER_LOAD_INCREMENT)}
                    className="px-4 py-2 bg-stone-900 text-white text-sm rounded-md hover:bg-stone-700"
                  >
                    Load {Math.min(OLDER_LOAD_INCREMENT, olderTweets.length - olderLimit)} more
                  </button>
                  <p className="text-xs text-stone-400 mt-2">
                    Showing {olderLimit} of {olderTweets.length} older
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </main>
  );
}
