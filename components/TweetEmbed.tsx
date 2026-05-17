"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    twttr?: {
      widgets: {
        load: (element?: HTMLElement) => void;
        createTweet: (
          tweetId: string,
          target: HTMLElement,
          options?: Record<string, any>
        ) => Promise<HTMLElement | undefined>;
      };
      _e?: Array<() => void>;
    };
  }
}

// Track that we've started loading the script
let scriptInjected = false;

function ensureTwitterScript(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return;
    if (window.twttr?.widgets) return resolve();

    if (!scriptInjected) {
      scriptInjected = true;
      const s = document.createElement("script");
      s.src = "https://platform.twitter.com/widgets.js";
      s.async = true;
      s.charset = "utf-8";
      s.onload = () => resolve();
      document.head.appendChild(s);
    } else {
      // Poll briefly until window.twttr is available
      const poll = setInterval(() => {
        if (window.twttr?.widgets) {
          clearInterval(poll);
          resolve();
        }
      }, 80);
    }
  });
}

type Props = {
  tweetId: string;
  handle: string;
  fallbackText: string;
  fallbackUrl: string;
  /** If false, we don't try to load the embed (used by parent for lazy-load gating) */
  load?: boolean;
};

export function TweetEmbed({ tweetId, handle, fallbackText, fallbackUrl, load = true }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!load || rendered) return;
    let cancelled = false;

    (async () => {
      await ensureTwitterScript();
      if (cancelled || !containerRef.current) return;

      try {
        const el = await window.twttr!.widgets.createTweet(
          tweetId,
          containerRef.current,
          { align: "center", conversation: "none", dnt: true }
        );
        if (!cancelled) {
          if (el) setRendered(true);
          else setFailed(true);
        }
      } catch (e) {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [load, rendered, tweetId]);

  return (
    <div className="my-2">
      {/* Embed target */}
      <div ref={containerRef} className="min-h-[60px]" />

      {/* Fallback: shown while loading and if embed fails */}
      {!rendered && (
        <div className="bg-stone-50 border border-stone-200 rounded-md p-3 text-sm">
          {failed ? (
            <p className="text-stone-500 mb-1 italic">
              Tweet unavailable — showing saved text below.
            </p>
          ) : load ? (
            <p className="text-stone-400 text-xs mb-2">Loading tweet…</p>
          ) : (
            <p className="text-stone-400 text-xs mb-2">Scroll to load…</p>
          )}
          <p className="text-stone-700 whitespace-pre-wrap leading-snug">
            {fallbackText}
          </p>
          <a
            href={fallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-sky-600 hover:underline mt-1 inline-block"
          >
            ↗ View on X (@{handle})
          </a>
        </div>
      )}
    </div>
  );
}
