"use client";

import { useState } from "react";
import { Lead, UserProfile } from "@/lib/types";
import { formatPostTime, formatRelative, formatBudget } from "@/lib/format";

type Props = {
  lead: Lead;
  profile: UserProfile | null;
  onUpdate: (id: number, patch: Partial<Lead>) => void;
};

const STATUS_OPTIONS: Lead["status"][] = ["new", "contacted", "skip", "done"];

const STATUS_STYLE: Record<Lead["status"], string> = {
  new: "bg-blue-50 text-blue-700",
  contacted: "bg-amber-50 text-amber-700",
  skip: "bg-stone-100 text-stone-600",
  done: "bg-emerald-50 text-emerald-700",
};

// Card-level border color by classification
function classifBorder(c: Lead["classification"]): string {
  if (c === "end_user") return "border-l-4 border-l-emerald-500 border-y border-r border-stone-200";
  if (c === "agent") return "border-l-4 border-l-stone-500 border-y border-r border-stone-200";
  if (c === "unclear") return "border-l-4 border-l-amber-500 border-y border-r border-stone-200";
  return "border border-stone-200";
}

export function LeadCard({ lead, profile, onUpdate }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [commentDraft, setCommentDraft] = useState(lead.comment ?? "");
  const [commentSaving, setCommentSaving] = useState(false);

  const isAgent = lead.classification === "agent";
  const opacity = isAgent ? "opacity-60 hover:opacity-100 transition-opacity" : "";

  const classifBadge =
    lead.classification === "end_user"
      ? { label: "end-user", cls: "bg-emerald-100 text-emerald-800" }
      : lead.classification === "agent"
      ? { label: "agent", cls: "bg-stone-200 text-stone-700" }
      : { label: "unclear", cls: "bg-amber-100 text-amber-800" };

  const quality = lead.quality_score;
  const qualityBadge = quality
    ? {
        label: `quality ${quality}`,
        cls:
          quality >= 7
            ? "bg-amber-100 text-amber-800"
            : quality >= 4
            ? "bg-stone-100 text-stone-700"
            : "bg-stone-100 text-stone-500",
      }
    : null;

  const budget = formatBudget(lead.budget_min, lead.budget_max, lead.budget_text);
  const postedAt = formatPostTime(new Date(lead.posted_at));

  const saveComment = async () => {
    if (commentDraft === (lead.comment ?? "")) return;
    setCommentSaving(true);
    await onUpdate(lead.id, {
      comment: commentDraft || null,
      comment_by: commentDraft ? "Ashwin" : null,
      comment_at: commentDraft ? new Date().toISOString() : null,
    });
    setCommentSaving(false);
  };

  const setStatus = (status: Lead["status"]) => {
    onUpdate(lead.id, { status });
  };

  return (
    <div className={`bg-white ${classifBorder(lead.classification)} rounded-lg p-4 mb-2 ${opacity}`}>
      {/* Header line: badges + author + time */}
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className={`text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md ${classifBadge.cls}`}>
          {classifBadge.label}
        </span>
        {qualityBadge && (
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${qualityBadge.cls}`}>
            {qualityBadge.label}
          </span>
        )}
        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${STATUS_STYLE[lead.status]}`}>
          {lead.status}
        </span>
        {lead.flair && (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">
            {lead.flair}
          </span>
        )}
        <span className="text-xs text-stone-500">
          r/{lead.source} · u/{lead.author} · {postedAt}
        </span>
      </div>

      {/* Title */}
      <p
        className="text-[15px] font-medium mb-1.5 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {lead.title}
      </p>

      {/* Body preview / full */}
      {lead.body && (
        <p
          className={`text-sm text-stone-600 mb-2.5 whitespace-pre-wrap ${
            expanded ? "" : "line-clamp-2"
          }`}
        >
          {lead.body}
        </p>
      )}

      {/* Structured tags */}
      <div className="flex gap-1.5 flex-wrap mb-3 text-[11px]">
        {lead.intent && <Chip>{lead.intent}</Chip>}
        {lead.locality && <Chip>📍 {lead.locality}</Chip>}
        {lead.bhk && <Chip>{lead.bhk}</Chip>}
        {lead.property_type && lead.property_type !== "others" && <Chip>{lead.property_type}</Chip>}
        {budget && <Chip>₹{budget}</Chip>}
        {typeof lead.upvote_ratio === "number" && (
          <Chip>👍 {Math.round(lead.upvote_ratio * 100)}%</Chip>
        )}
        {typeof lead.num_comments === "number" && lead.num_comments > 0 && (
          <Chip>💬 {lead.num_comments}</Chip>
        )}
      </div>

      {/* Existing comment as a soft note */}
      {lead.comment && (
        <div className="bg-amber-50 border border-amber-100 rounded-md p-2.5 mb-2 text-xs text-amber-900">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-medium">{lead.comment_by ?? "Ashwin"}</span>
            <span className="text-amber-700/70">
              {lead.comment_at ? formatRelative(lead.comment_at) : ""}
            </span>
          </div>
          <p className="whitespace-pre-wrap">{lead.comment}</p>
        </div>
      )}

      {/* Controls row */}
      <div className="flex gap-2 items-center flex-wrap">
        <select
          value={lead.status}
          onChange={(e) => setStatus(e.target.value as Lead["status"])}
          className="text-xs px-2 py-1 border border-stone-200 rounded-md bg-white"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={commentDraft}
          onChange={(e) => setCommentDraft(e.target.value)}
          onBlur={saveComment}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              (e.target as HTMLInputElement).blur();
            }
          }}
          placeholder={lead.comment ? "Edit note..." : "Add note..."}
          className="flex-1 min-w-[180px] text-xs px-2 py-1 border border-stone-200 rounded-md"
          disabled={commentSaving}
        />

        <a
          href={lead.post_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-sky-600 hover:underline whitespace-nowrap"
        >
          ↗ Reddit
        </a>
      </div>

      {/* Expanded section — Claude reasoning + user profile */}
      {expanded && (
        <div className="mt-3 pt-3 border-t border-stone-100 text-xs space-y-2 text-stone-600">
          {lead.classification_reason && (
            <div>
              <span className="font-medium text-stone-700">Why this classification:</span>{" "}
              {lead.classification_reason}
            </div>
          )}
          {profile && (
            <div className="bg-stone-50 rounded-md p-2.5">
              <div className="font-medium text-stone-700 mb-1">
                u/{profile.author} ·{" "}
                <span
                  className={
                    profile.classification === "end_user"
                      ? "text-emerald-700"
                      : profile.classification === "agent"
                      ? "text-stone-600"
                      : "text-amber-700"
                  }
                >
                  {profile.classification ?? "unknown"}
                </span>{" "}
                <span className="text-stone-400">
                  ({profile.classification_confidence ?? "?"}% confidence)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] mb-1.5">
                <div>Account age: {profile.account_age_days ?? "?"}d</div>
                <div>Total karma: {profile.total_karma ?? "?"}</div>
                <div>Posts 90d: {profile.posts_90d ?? 0}</div>
                <div>Comments 90d: {profile.comments_90d ?? 0}</div>
                <div>Subs diversity: {profile.subs_diversity ?? 0}</div>
                <div>RE activity: {profile.re_activity_pct ?? 0}%</div>
              </div>
              {profile.reasoning && (
                <p className="mb-1">
                  <span className="font-medium">Reasoning:</span> {profile.reasoning}
                </p>
              )}
              {profile.red_flags && (
                <p className="mb-1">
                  <span className="font-medium text-red-700">Red flags:</span> {profile.red_flags}
                </p>
              )}
              {profile.supporting_signals && (
                <p>
                  <span className="font-medium text-emerald-700">Supporting:</span>{" "}
                  {profile.supporting_signals}
                </p>
              )}
            </div>
          )}
          {!profile && lead.classification === "end_user" && (
            <div className="text-stone-400">User profile not yet enriched.</div>
          )}
        </div>
      )}
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md">{children}</span>
  );
}
