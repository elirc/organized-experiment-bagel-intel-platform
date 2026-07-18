import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAdminSources } from "@/lib/data";

export default async function AdminSourcesPage() {
  await requireAdmin();
  const sources = getAdminSources() as Array<{
    id: string;
    title: string;
    publication: string;
    url: string;
    credibility_weight: number;
    published_at: string;
    city_name: string;
    mention_count: number;
  }>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">Editorial Source Management</h1>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {sources.map((source) => (
          <article key={source.id} className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="text-xs text-stone-500">{new Date(source.published_at).toLocaleDateString()} · {source.city_name}</p>
            <h2 className="mt-1 font-semibold text-stone-900">{source.title}</h2>
            <p className="text-sm text-stone-600">{source.publication}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-stone-700">
              <span className="rounded bg-stone-100 px-2 py-1">Credibility {Number(source.credibility_weight).toFixed(2)}</span>
              <span className="rounded bg-stone-100 px-2 py-1">Mentions {source.mention_count}</span>
            </div>
            <Link href={source.url} target="_blank" className="mt-3 inline-block text-xs text-amber-700 underline">
              Source URL
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

