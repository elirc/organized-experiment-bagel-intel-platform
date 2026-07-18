import Link from "next/link";

type ShopCardProps = {
  shop: {
    slug: string;
    name: string;
    neighborhood: string | null;
    city_name?: string;
    avg_rating: number;
    review_count: number;
    overall_score: number;
    trending_score?: number;
    price_range: string | null;
    open_now?: boolean;
    editorial_featured?: boolean;
  };
};

export function ShopCard({ shop }: ShopCardProps) {
  return (
    <article className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-amber-900">
            <Link href={`/shops/${shop.slug}`} className="hover:underline">
              {shop.name}
            </Link>
          </h3>
          <p className="text-xs text-amber-700">
            {shop.city_name ? `${shop.city_name} · ` : ""}
            {shop.neighborhood ?? "Neighborhood unknown"}
          </p>
        </div>
        {shop.editorial_featured && (
          <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Featured</span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-xs text-stone-700">
        <span className="rounded bg-stone-100 px-2 py-1">Rating {shop.avg_rating.toFixed(2)} / 5</span>
        <span className="rounded bg-stone-100 px-2 py-1">{shop.review_count} reviews</span>
        <span className="rounded bg-stone-100 px-2 py-1">Score {shop.overall_score.toFixed(1)}</span>
        {shop.trending_score !== undefined && <span className="rounded bg-stone-100 px-2 py-1">Trend {shop.trending_score.toFixed(1)}</span>}
        {shop.price_range && <span className="rounded bg-stone-100 px-2 py-1">{shop.price_range}</span>}
        {shop.open_now !== undefined && (
          <span className={`rounded px-2 py-1 ${shop.open_now ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
            {shop.open_now ? "Open now" : "Closed now"}
          </span>
        )}
      </div>
    </article>
  );
}

