import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAdminDashboard } from "@/lib/data";

const adminLinks = [
  { href: "/admin/shops", label: "Shop management" },
  { href: "/admin/reviews", label: "Review moderation" },
  { href: "/admin/sources", label: "Editorial sources" },
  { href: "/admin/duplicates", label: "Duplicate queue" },
  { href: "/admin/imports", label: "Import jobs" },
  { href: "/admin/ranking", label: "Ranking insights" },
];

export default async function AdminHomePage() {
  await requireAdmin();
  const dashboard = getAdminDashboard() as {
    totals: {
      totalShops: number;
      unresolvedDuplicates: number;
      flaggedReviews: number;
      staleShops: number;
      lowConfidence: number;
    };
    cityMetrics: Array<{
      slug: string;
      name: string;
      shop_count: number;
      avg_rating: number | null;
      total_reviews: number | null;
    }>;
    topTrending: Array<{
      id: string;
      slug: string;
      name: string;
      city_name: string;
      trending_score: number;
    }>;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Admin Operations Console</h1>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard label="Total shops" value={dashboard.totals.totalShops} />
        <MetricCard label="Open duplicates" value={dashboard.totals.unresolvedDuplicates} />
        <MetricCard label="Flagged reviews" value={dashboard.totals.flaggedReviews} />
        <MetricCard label="Stale listings" value={dashboard.totals.staleShops} />
        <MetricCard label="Low-confidence" value={dashboard.totals.lowConfidence} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <h2 className="mb-3 text-lg font-semibold text-stone-900">Admin Modules</h2>
          <div className="space-y-2">
            {adminLinks.map((link) => (
              <Link key={link.href} href={link.href} className="block rounded border border-stone-200 px-3 py-2 text-sm hover:bg-stone-50">
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <h2 className="mb-3 text-lg font-semibold text-stone-900">City Metrics</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-stone-600">
                  <th className="py-2 pr-3">City</th>
                  <th className="py-2 pr-3">Shops</th>
                  <th className="py-2 pr-3">Avg rating</th>
                  <th className="py-2 pr-3">Reviews</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.cityMetrics.map((row) => (
                  <tr key={row.slug} className="border-b border-stone-100">
                    <td className="py-2 pr-3">{row.name}</td>
                    <td className="py-2 pr-3">{row.shop_count}</td>
                    <td className="py-2 pr-3">{row.avg_rating ?? "-"}</td>
                    <td className="py-2 pr-3">{row.total_reviews ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-3 text-lg font-semibold text-stone-900">Top Trending</h2>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {dashboard.topTrending.map((shop) => (
            <Link key={shop.id} href={`/shops/${shop.slug}`} className="rounded border border-stone-200 p-3 text-sm hover:bg-stone-50">
              <p className="font-medium text-stone-900">{shop.name}</p>
              <p className="text-xs text-stone-600">{shop.city_name}</p>
              <p className="text-xs text-stone-700">Trend {Number(shop.trending_score).toFixed(1)}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <article className="rounded-lg border border-stone-200 bg-white p-3">
      <p className="text-xs text-stone-600">{label}</p>
      <p className="mt-1 text-2xl font-bold text-stone-900">{value}</p>
    </article>
  );
}

