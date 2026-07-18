import Link from "next/link";
import { getCityShopResults, type ShopFilter } from "@/lib/data";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function parseBool(value: string | string[] | undefined) {
  if (!value) return false;
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "1" || raw === "true";
}

export default async function CityPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;

  const filter: ShopFilter = {
    q: typeof query.q === "string" ? query.q : undefined,
    minRating: typeof query.minRating === "string" ? Number(query.minRating) : undefined,
    priceRange: typeof query.priceRange === "string" ? query.priceRange : undefined,
    openNow: parseBool(query.openNow),
    delivery: parseBool(query.delivery),
    takeout: parseBool(query.takeout),
    featured: parseBool(query.featured),
    bagelStyle: typeof query.bagelStyle === "string" ? query.bagelStyle : undefined,
    specialty: typeof query.specialty === "string" ? query.specialty : undefined,
    sortBy: typeof query.sortBy === "string" ? (query.sortBy as ShopFilter["sortBy"]) : "best",
  };

  const result = getCityShopResults(slug, filter);
  if (!result) {
    return <div className="rounded border border-rose-200 bg-rose-50 p-4 text-rose-800">City not found.</div>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <h1 className="text-3xl font-bold text-amber-900">{result.city.name}</h1>
        <p className="mt-1 text-sm text-amber-800">{result.city.description}</p>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <form className="grid gap-3 md:grid-cols-4">
          <input name="q" defaultValue={filter.q ?? ""} placeholder="Search name, neighborhood, tag" className="rounded border border-stone-300 px-3 py-2 text-sm" />
          <select name="sortBy" defaultValue={filter.sortBy ?? "best"} className="rounded border border-stone-300 px-3 py-2 text-sm">
            <option value="best">Best overall</option>
            <option value="rating">Highest rated</option>
            <option value="most-reviewed">Most reviewed</option>
            <option value="trending">Trending</option>
            <option value="newest">Newest</option>
          </select>
          <select name="minRating" defaultValue={filter.minRating ? String(filter.minRating) : ""} className="rounded border border-stone-300 px-3 py-2 text-sm">
            <option value="">Any rating</option>
            <option value="4">4.0+</option>
            <option value="4.3">4.3+</option>
            <option value="4.6">4.6+</option>
          </select>
          <select name="priceRange" defaultValue={filter.priceRange ?? ""} className="rounded border border-stone-300 px-3 py-2 text-sm">
            <option value="">Any price</option>
            <option value="$">$</option>
            <option value="$$">$$</option>
            <option value="$$$">$$$</option>
          </select>
          <input name="bagelStyle" defaultValue={filter.bagelStyle ?? ""} placeholder="Bagel style" className="rounded border border-stone-300 px-3 py-2 text-sm" />
          <input name="specialty" defaultValue={filter.specialty ?? ""} placeholder="Specialty" className="rounded border border-stone-300 px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 rounded border border-stone-200 px-3 py-2 text-sm">
            <input type="checkbox" name="openNow" value="1" defaultChecked={filter.openNow} /> Open now
          </label>
          <div className="flex items-center gap-2">
            <button className="rounded bg-amber-700 px-4 py-2 text-sm font-medium text-white hover:bg-amber-800" type="submit">
              Apply
            </button>
            <Link className="rounded border border-stone-300 px-4 py-2 text-sm" href={`/cities/${slug}`}>
              Reset
            </Link>
          </div>
        </form>
      </section>

      <section>
        <div className="mb-3 text-sm text-stone-600">{result.shops.length} matching shops</div>
        <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-3">
            {result.shops.map((shop) => (
              <article key={shop.id} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold text-stone-900">
                      <Link href={`/shops/${shop.slug}`} className="hover:underline">
                        {shop.name}
                      </Link>
                    </h2>
                    <p className="text-sm text-stone-600">
                      {shop.neighborhood ?? "Neighborhood unknown"} � {shop.address_line1}
                    </p>
                  </div>
                  <span className="rounded bg-stone-100 px-2 py-1 text-xs">Score {shop.overall_score.toFixed(1)}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-stone-700">
                  <span className="rounded bg-stone-100 px-2 py-1">{shop.avg_rating.toFixed(2)} / 5</span>
                  <span className="rounded bg-stone-100 px-2 py-1">{shop.review_count} reviews</span>
                  <span className="rounded bg-stone-100 px-2 py-1">Trend {shop.trending_score.toFixed(1)}</span>
                  {shop.price_range && <span className="rounded bg-stone-100 px-2 py-1">{shop.price_range}</span>}
                  <span className={`rounded px-2 py-1 ${shop.open_now ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                    {shop.open_now ? "Open" : "Closed"}
                  </span>
                  {shop.editorial_featured && <span className="rounded bg-amber-100 px-2 py-1 text-amber-800">Featured</span>}
                </div>

                <div className="mt-3 flex flex-wrap gap-1 text-xs text-stone-600">
                  {shop.bagel_styles.slice(0, 3).map((style) => (
                    <span key={style} className="rounded bg-amber-50 px-2 py-0.5 text-amber-800">
                      {style}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <aside className="rounded-xl border border-stone-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-stone-900">Map Preview (List-Synced)</h3>
            <div className="space-y-2 text-xs">
              {result.shops.slice(0, 12).map((shop) => (
                <div key={shop.id} className="rounded border border-stone-200 p-2">
                  <p className="font-medium text-stone-900">{shop.name}</p>
                  <p className="text-stone-600">
                    {shop.latitude?.toFixed(4)}, {shop.longitude?.toFixed(4)}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
