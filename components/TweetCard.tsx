"use client";

import { useState } from "react";
import { Tweet } from "@/lib/types";
import { formatRelative } from "@/lib/format";
import { TweetEmbed } from "@/components/TweetEmbed";

type Props = {
  tweet: Tweet;
  onUpdate: (id: number, patch: Partial<Tweet>) => void;
  /** If false, defer loading the embed iframe */
  loadEmbed?: boolean;
};

const CLASSIF_META: Record<
  NonNullable<Tweet["classification"]>,
  { label: string; cls: string; border: string; icon: string }
> = {
  project_launch: { label: "Project launch", cls: "bg-rose-100 text-rose-800",     border: "border-l-rose-500",   icon: "🚀" },
  listing:        { label: "Listing",        cls: "bg-orange-100 text-orange-800", border: "border-l-orange-500", icon: "🏷️" },
  news:           { label: "News",           cls: "bg-sky-100 text-sky-800",       border: "border-l-sky-500",    icon: "📰" },
  market_intel:   { label: "Market intel",   cls: "bg-indigo-100 text-indigo-800", border: "border-l-indigo-500", icon: "📊" },
  opinion:        { label: "Opinion",        cls: "bg-stone-100 text-stone-700",   border: "border-l-stone-400",  icon: "💭" },
  spam:           { label: "Spam",           cls: "bg-stone-200 text-stone-500",   border: "border-l-stone-300",  icon: "🗑️" },
  other:          { label: "Other",          cls: "bg-stone-100 text-stone-600",   border: "border-l-stone-300",  icon: "📡" },
};

export function TweetCard({ tweet, onUpdate, loadEmbed = true }: Props) {
  const [commentDraft, setCommentDraft] = useState(tweet.comment ?? "");
  const [commentSaving, setCommentSaving] = useState(false);

  const meta = tweet.classification ? CLASSIF_META[tweet.classification] : null;
  const border = meta?.border ?? "border-l-stone-300";

  const opacity =
    tweet.classification === "spam"
      ? "opacity-60 hover:opacity-100 transition-opacity"
      : "";

  const high = tweet.is_high_signal;

  const saveComment = async () => {
    if (commentDraft === (tweet.comment ?? "")) return;
    setCommentSaving(true);
    await onUpdate(tweet.id, {
      comment: commentDraft || null,
      comment_by: commentDraft ? "Ashwin" : null,
      comment_at: commentDraft ? new Date().toISOString() : null,
    });
    setCommentSaving(false);
  };

  return (
    <div
      className={`relative bg-white border-l-4 ${border} border-y border-r border-stone-200 rounded-lg p-4 mb-3 ${opacity}`}
    >
      {high && (
        <span className="absolute top-2 right-2 text-[11px] font-bold uppercase tracking-wide bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md">
          🔥 high signal
        </span>
      )}

      {/* Header: classification badge + handle + time */}
      <div className="flex items-center gap-2 flex-wrap mb-2">
        {meta && (
          <span className={`text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md ${meta.cls}`}>
            {meta.icon} {meta.label}
          </span>
        )}
        {tweet.claude_skipped && (
          <span className="text-[10px] text-stone-400 italic">unclassified</span>
        )}
        <span className="text-xs text-stone-500">
          @{tweet.handle}
          {" · "}
          {formatRelative(tweet.created_at)}
        </span>
      </div>

      {/* Structured chips (above embed for context) */}
      {(tweet.locality || tweet.builder_name || tweet.price_text || tweet.property_type) && (
        <div className="flex gap-1.5 flex-wrap mb-2 text-[11px]">
          {tweet.locality && <Chip>📍 {tweet.locality}</Chip>}
          {tweet.builder_name && <Chip>🏗️ {tweet.builder_name}</Chip>}
          {tweet.price_text && <Chip>💰 {tweet.price_text}</Chip>}
          {tweet.property_type && <Chip>{tweet.property_type}</Chip>}
        </div>
      )}

      {/* Embedded tweet (or fallback) */}
      <TweetEmbed
        tweetId={tweet.tweet_id}
        handle={tweet.handle}
        fallbackText={tweet.text}
        fallbackUrl={tweet.url}
        load={loadEmbed}
      />

      {/* Existing comment */}
      {tweet.comment && (
        <div className="bg-amber-50 border border-amber-100 rounded-md p-2.5 mb-2 text-xs text-amber-900">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-medium">{tweet.comment_by ?? "Ashwin"}</span>
            <span className="text-amber-700/70">
              {tweet.comment_at ? formatRelative(tweet.comment_at) : ""}
            </span>
          </div>
          <p className="whitespace-pre-wrap">{tweet.comment}</p>
        </div>
      )}

      {/* Comment input */}
      <input
        type="text"
        value={commentDraft}
        onChange={(e) => setCommentDraft(e.target.value)}
        onBlur={saveComment}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        placeholder={tweet.comment ? "Edit note..." : "Add note..."}
        className="w-full text-xs px-2 py-1.5 border border-stone-200 rounded-md"
        disabled={commentSaving}
      />
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md">{children}</span>
  );
}
