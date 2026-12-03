import { Pagination } from "@/components/product/Pagination";
import { getPosts } from "@/lib/api";
import { toPage } from "@/lib/utils";

import { PostCard } from "./PostCard";

type SP = Record<string, string | string[] | undefined>;

export async function PostList({ searchParams, basePath, category, tag, showFeatured = false }: {
  searchParams: Promise<SP>; basePath: string; category?: string; tag?: string; showFeatured?: boolean;
}) {
  const page = toPage((await searchParams).page);
  const data = await getPosts({ category, tag, page });
  const [lead, ...rest] = data.results;
  const featured = showFeatured && page === 1 && lead;
  return (
    <>
      {page > 1 && <meta name="robots" content="noindex, follow" />}
      {featured && <div className="mb-16"><PostCard post={lead} large /></div>}
      {data.results.length === 0 ? (
        <p className="rounded-3xl bg-zinc-50 p-16 text-center text-zinc-500">No articles yet — check back soon.</p>
      ) : (
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {(featured ? rest : data.results).map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      )}
      <Pagination page={data.page} totalPages={data.total_pages} basePath={basePath} />
    </>
  );
}
