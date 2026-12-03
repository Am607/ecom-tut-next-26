import Image from "next/image";
import Link from "next/link";

import type { PostCard as Post } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

export function PostCard({ post, large = false }: { post: Post; large?: boolean }) {
  return (
    <article className={cn("group relative flex flex-col", large && "lg:flex-row lg:items-center lg:gap-12")}>
      <div className={cn("relative overflow-hidden rounded-3xl bg-zinc-100", large ? "aspect-[16/10] lg:w-3/5" : "aspect-[16/10]")}>
        {post.cover_image && <Image src={post.cover_image} alt={post.cover_alt || post.title} fill sizes={large ? "(min-width:1024px) 60vw, 100vw" : "(min-width:1024px) 33vw, 100vw"} preload={large} className="object-cover transition duration-700 group-hover:scale-105" />}
      </div>
      <div className={cn("mt-5 flex flex-col", large && "lg:mt-0 lg:w-2/5")}>
        <div className="flex items-center gap-3 text-xs font-medium text-zinc-500">
          {post.category && <span className="rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand-700">{post.category.name}</span>}
          <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
          <span>·</span><span>{post.reading_time} min read</span>
        </div>
        <h3 className={cn("mt-3 font-display font-medium tracking-tight text-zinc-900", large ? "text-3xl sm:text-4xl" : "text-xl")}>
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
        </h3>
        <p className={cn("mt-3 line-clamp-3 text-zinc-600", large ? "text-base" : "text-sm")}>{post.excerpt}</p>
        {post.author && <p className="mt-4 text-sm font-medium text-zinc-900">By {post.author.name}</p>}
      </div>
    </article>
  );
}
