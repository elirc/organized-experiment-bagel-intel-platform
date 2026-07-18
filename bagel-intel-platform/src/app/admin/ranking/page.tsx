import { adminRecalculateRankingAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { getRankingInsights } from "@/lib/data";

export default async function AdminRankingPage() {
  await requireAdmin();
  const insights = getRankingInsights() as {
    rows: Array<{
      id: string;
      name: string;
      city_name: string;
      overall_score: number;
      avg_rating: number;
      review_count: number;
      editorial_score: number;
      popularity_score: number;
      recency_score: number;
      source_confidence: number;
    }>;
    snapshots: Array<{
      shop_id: string;
      shop_name: string;
      captured_at: string;
      score_breakdown: Record<string, unknown>;
    }>;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-stone-900">Ranking Insights & Controls</h1>
        <form action={adminRecalculateRankingAction}>
          <button type="submit" className="rounded bg-amber-700 px-3 py-2 text-sm font-medium text-white hover:bg-amber-800">
            Recalculate rankings
          </button>
        </form>
      </div>

      <section className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-stone-600">
              <th className="px-3 py-2">Shop</th>
              <th className="px-3 py-2">City</th>
              <th className="px-3 py-2">Overall</th>
              <th className="px-3 py-2">Rating</th>
              <th className="px-3 py-2">Reviews</th>
              <th className="px-3 py-2">Editorial</th>
              <th className="px-3 py-2">Popularity</th>
              <th className="px-3 py-2">Recency</th>
              <th className="px-3 py-2">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {insights.rows.map((row) => (
              <tr key={row.id} className="border-b border-stone-100">
                <td className="px-3 py-2">{row.name}</td>
                <td className="px-3 py-2">{row.city_name}</td>
                <td className="px-3 py-2">{Number(row.overall_score).toFixed(1)}</td>
                <td className="px-3 py-2">{Number(row.avg_rating).toFixed(2)}</td>
                <td className="px-3 py-2">{row.review_count}</td>
                <td className="px-3 py-2">{Number(row.editorial_score).toFixed(1)}</td>
                <td className="px-3 py-2">{Number(row.popularity_score).toFixed(1)}</td>
                <td className="px-3 py-2">{Number(row.recency_score).toFixed(1)}</td>
                <td className="px-3 py-2">{Math.round(Number(row.source_confidence) * 100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-stone-900">Recent Snapshot Breakdown</h2>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {insights.snapshots.map((snapshot) => (
            <article key={`${snapshot.shop_id}-${snapshot.captured_at}`} className="rounded border border-stone-200 p-3">
              <p className="text-sm font-semibold text-stone-900">{snapshot.shop_name}</p>
              <p className="text-xs text-stone-600">{new Date(snapshot.captured_at).toLocaleString()}</p>
              <pre className="mt-2 overflow-x-auto rounded bg-stone-900 p-3 text-xs text-stone-100">
                {JSON.stringify(snapshot.score_breakdown, null, 2)}
              </pre>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

