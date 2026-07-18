import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getUserFavorites } from "@/lib/data";

export default async function FavoritesPage() {
  const user = await requireUser();
  const favorites = getUserFavorites(user.id);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">Your saved shops</h1>
      <p className="text-sm text-stone-600">Favorites and want-to-try lists are grouped together for quick revisit planning.</p>

      {favorites.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-600">
          You have no saved shops yet. Browse a city and use “Toggle Favorite” or “Toggle Want-To-Try”.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {favorites.map((item) => (
            <article key={`${item.id}-${item.type}`} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-stone-900">
                  <Link href={`/shops/${item.slug}`} className="hover:underline">
                    {item.name}
                  </Link>
                </h2>
                <span className={`rounded px-2 py-0.5 text-xs ${item.type === "FAVORITE" ? "bg-amber-100 text-amber-900" : "bg-sky-100 text-sky-900"}`}>
                  {item.type === "FAVORITE" ? "Favorite" : "Want to try"}
                </span>
              </div>
              <p className="mt-1 text-xs text-stone-600">{item.city_name}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-stone-700">
                <span className="rounded bg-stone-100 px-2 py-1">Score {item.overall_score.toFixed(1)}</span>
                <span className="rounded bg-stone-100 px-2 py-1">{item.avg_rating.toFixed(2)} / 5</span>
                <span className="rounded bg-stone-100 px-2 py-1">{item.review_count} reviews</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

