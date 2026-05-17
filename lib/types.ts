export type Lead = {
  id: number;
  batch_id: number | null;
  reddit_post_id: string;
  source: string;
  post_url: string;
  title: string;
  body: string | null;
  author: string;
  post_score: number | null;
  num_comments: number | null;
  upvote_ratio: number | null;
  flair: string | null;
  external_link: string | null;
  cross_posted_subs: string | null;
  posted_at: string;
  fetched_at: string;
  classification: "end_user" | "agent" | "unclear" | null;
  classification_confidence: number | null;
  classification_reason: string | null;
  quality_score: number | null;
  intent: string | null;
  budget_min: number | null;
  budget_max: number | null;
  budget_text: string | null;
  locality: string | null;
  property_type: string | null;
  bhk: string | null;
  status: "new" | "contacted" | "skip" | "done";
  comment: string | null;
  comment_by: string | null;
  comment_at: string | null;
};

export type HourlyBatch = {
  id: number;
  run_at: string;
  total_posts: number;
  source_counts: Record<string, number> | null;
};

export type UserProfile = {
  author: string;
  profile_url: string | null;
  account_age_days: number | null;
  total_karma: number | null;
  link_karma: number | null;
  comment_karma: number | null;
  posts_90d: number | null;
  comments_90d: number | null;
  subs_diversity: number | null;
  re_activity_pct: number | null;
  promo_hits: number | null;
  top_subreddits: Array<{ sub: string; count: number }> | null;
  latest_post_titles: string[] | null;
  latest_comment_snippets: string[] | null;
  classification: string | null;
  classification_confidence: number | null;
  reasoning: string | null;
  red_flags: string | null;
  supporting_signals: string | null;
  enriched_at: string;
  enrich_status: string;
};
// Add these to lib/types.ts (append to existing file)

export type Tweet = {
  id: number;
  tweet_id: string;
  batch_id: number | null;
  handle: string;
  author_name: string | null;
  author_avatar_url: string | null;
  text: string;
  lang: string | null;
  url: string;
  created_at: string;
  fetched_at: string;
  retweet_count: number | null;
  like_count: number | null;
  reply_count: number | null;
  quote_count: number | null;
  view_count: number | null;
  is_retweet: boolean;
  is_quote: boolean;
  in_reply_to: string | null;
  media_urls: string[] | null;
  external_urls: string[] | null;
  classification:
    | "project_launch"
    | "news"
    | "listing"
    | "opinion"
    | "market_intel"
    | "spam"
    | "other"
    | null;
  classification_confidence: number | null;
  classification_reason: string | null;
  locality: string | null;
  price_text: string | null;
  property_type: string | null;
  builder_name: string | null;
  is_high_signal: boolean;
  claude_skipped: boolean;
  comment: string | null;
  comment_by: string | null;
  comment_at: string | null;
};

export type TrackedHandle = {
  handle: string;
  category: "builder" | "broker" | "news" | "influencer" | "other";
  active: boolean;
  notes: string | null;
  last_tweeted_at: string | null;
  last_fetched_at: string | null;
  added_at: string;
};