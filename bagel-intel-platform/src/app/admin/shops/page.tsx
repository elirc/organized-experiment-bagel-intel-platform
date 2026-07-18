import { adminToggleFeaturedAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { getAdminShops } from "@/lib/data";

export default async function AdminShopsPage() {
  await requireAdmin();
  const shops = getAdminShops() as Array<{
    id: string;
    name: string;
    city_name: string;
    neighborhood: string | null;
    avg_rating: number;
    review_count: number;
    overall_score: number;
    source_confidence: number;
    editorial_featured: number;
    duplicate_flag: number;
  }>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">Shop Management</h1>
      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-stone-600">
              <th className="px-3 py-2">Shop</th>
              <th className="px-3 py-2">City</th>
              <th className="px-3 py-2">Rating</th>
              <th className="px-3 py-2">Score</th>
              <th className="px-3 py-2">Confidence</th>
              <th className="px-3 py-2">Flags</th>
              <th className="px-3 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {shops.map((shop) => (
              <tr key={shop.id} className="border-b border-stone-100">
                <td className="px-3 py-2">
                  <div className="font-medium text-stone-900">{shop.name}</div>
                  <div className="text-xs text-stone-500">{shop.neighborhood ?? "Unknown neighborhood"}</div>
                </td>
                <td className="px-3 py-2">{shop.city_name}</td>
                <td className="px-3 py-2">{Number(shop.avg_rating).toFixed(2)} ({shop.review_count})</td>
                <td className="px-3 py-2">{Number(shop.overall_score).toFixed(1)}</td>
                <td className="px-3 py-2">{Math.round(Number(shop.source_confidence) * 100)}%</td>
                <td className="px-3 py-2 text-xs">
                  {shop.editorial_featured ? <span className="mr-1 rounded bg-amber-100 px-2 py-0.5">Featured</span> : null}
                  {shop.duplicate_flag ? <span className="rounded bg-rose-100 px-2 py-0.5">Duplicate?</span> : null}
                </td>
                <td className="px-3 py-2">
                  <form action={adminToggleFeaturedAction}>
                    <input type="hidden" name="shopId" value={shop.id} />
                    <button type="submit" className="rounded border border-stone-300 px-2 py-1 text-xs hover:bg-stone-50">
                      Toggle featured
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

