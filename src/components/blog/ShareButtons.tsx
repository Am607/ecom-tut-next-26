"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const links = [
    { label: "X", href: `https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
  ];
  const cls = "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold ring-1 ring-zinc-200 transition hover:bg-zinc-50 hover:ring-zinc-300";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">Share</span>
      {links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={cls}>{l.label}</a>)}
      <button
        className={cls}
        onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      >
        {copied ? <Check className="size-3.5 text-emerald-600" /> : <Link2 className="size-3.5" />}{copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
