"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TopNav() {
  const pathname = usePathname();

  const tabs = [
    { href: "/", label: "Leads", icon: "📋" },
    { href: "/tweets", label: "Tweets", icon: "📡" },
  ];

  return (
    <nav className="sticky top-0 z-30 bg-white/85 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-12 flex items-center gap-1">
        {tabs.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                active
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              <span className="mr-1.5">{t.icon}</span>
              {t.label}
            </Link>
          );
        })}
        <span className="ml-auto text-xs text-stone-400">
          Growth Stories · Ashwin
        </span>
      </div>
    </nav>
  );
}
