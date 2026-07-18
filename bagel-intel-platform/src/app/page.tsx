import Link from "next/link";
import { demoAdminLoginAction } from "@/app/actions";
import { ShopCard } from "@/components/shop-card";
import { getCities, getRecentActivity, getTopShops } from "@/lib/data";

export default function HomePage() {
  const cities = getCities();
  const topShops = getTopShops(18);
  const activity = getRecentActivity();

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-100 to-orange-100 p-6 shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight text-amber-900">Multi-City Bagel Intelligence Platform</h1>
        <p className="mt-2 max-w-3xl text-sm text-amber-800">
          Discover top bagel shops across cities, inspect explainable rankings, and operate ingestion plus data-quality workflows like an internal Yelp-style ops tool.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-xs text-amber-900">
          <span className="rounded bg-white/80 px-2 py-1">Messy Source Normalization</span>
          <span className="rounded bg-white/80 px-2 py-1">Duplicate Resolution Queue</span>
          <span className="rounded bg-white/80 px-2 py-1">Weighted Ranking Engine</span>
          <span className="rounded bg-white/80 px-2 py-1">Review Moderation Controls</span>
        </div>
        <form action={demoAdminLoginAction} className="mt-5">
          <button type="submit" className="rounded bg-amber-700 px-3 py-2 text-sm font-medium text-white hover:bg-amber-800">
            Demo Admin Login
          </button>
        </form>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-stone-900">Cities</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map((city) => (
            <Link
              key={city.id}
              href={`/cities/${city.slug}`}
              className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm hover:border-amber-300"
            >
              <h3 className="font-semibold text-stone-900">{city.name}</h3>
              <p className="mt-1 text-sm text-stone-600">{city.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-stone-900">Top Ranked Shops</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {topShops.map((shop) => (
            <ShopCard key={shop.id} shop={{ ...shop, open_now: undefined, trending_score: undefined, editorial_featured: false }} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-stone-900">Recent Platform Activity</h2>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <ul className="space-y-2 text-sm">
            {activity.map((item, idx) => (
              <li key={`${item.kind}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2 last:border-b-0 last:pb-0">
                <span>
                  <strong className="capitalize text-stone-900">{item.kind}</strong>: {item.label}
                  <span className="ml-2 text-stone-500">{item.detail}</span>
                </span>
                <span className="text-xs text-stone-500">{item.ago}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

