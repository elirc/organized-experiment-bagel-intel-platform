import Link from "next/link";
import { flagReviewAction, submitReviewAction, toggleFavoriteAction } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth";
import { getMyReview, getShopBySlug } from "@/lib/data";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ShopDetailPage({ params }: Props) {
  const { slug } = await params;
  const shop = getShopBySlug(slug);
  const user = await getCurrentUser();

  if (!shop) {
    return <div className="rounded border border-rose-200 bg-rose-50 p-4 text-rose-800">Shop not found.</div>;
  }

  const myReview = user ? getMyReview(shop.id, user.id) : null;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-stone-900">{shop.name}</h1>
            <p className="mt-1 text-sm text-stone-600">
              {shop.city_name} � {shop.neighborhood ?? "Neighborhood unknown"} � {shop.address_line1}
            </p>
            <p className="mt-3 max-w-3xl text-sm text-stone-700">{shop.description_long ?? shop.description_short}</p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
            <p className="font-semibold text-amber-900">Overall Rank Score</p>
            <p className="text-2xl font-bold text-amber-900">{shop.overall_score.toFixed(2)}</p>
            <p className="text-xs text-amber-800">Rating {shop.avg_rating.toFixed(2)} � {shop.review_count} reviews</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className={`rounded px-2 py-1 ${shop.open_now ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
            {shop.open_now ? "Open now" : "Closed now"}
          </span>
          {shop.takeout && <span className="rounded bg-stone-100 px-2 py-1">Takeout</span>}
          {shop.delivery && <span className="rounded bg-stone-100 px-2 py-1">Delivery</span>}
          {shop.price_range && <span className="rounded bg-stone-100 px-2 py-1">{shop.price_range}</span>}
          {shop.editorial_featured && <span className="rounded bg-amber-100 px-2 py-1 text-amber-800">Editorial Featured</span>}
          {shop.duplicate_flag && <span className="rounded bg-rose-100 px-2 py-1 text-rose-800">Potential Duplicate</span>}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-700">
          {shop.bagel_styles.map((style) => (
            <span key={style} className="rounded bg-stone-100 px-2 py-1">{style}</span>
          ))}
          {shop.specialties.map((specialty) => (
            <span key={specialty} className="rounded bg-amber-100 px-2 py-1 text-amber-900">{specialty}</span>
          ))}
        </div>

        {user && (
          <div className="mt-5 flex gap-2">
            <form action={toggleFavoriteAction}>
              <input type="hidden" name="shopId" value={shop.id} />
              <input type="hidden" name="shopSlug" value={shop.slug} />
              <input type="hidden" name="type" value="FAVORITE" />
              <button type="submit" className="rounded border border-stone-300 px-3 py-2 text-sm hover:bg-stone-50">
                Toggle Favorite
              </button>
            </form>
            <form action={toggleFavoriteAction}>
              <input type="hidden" name="shopId" value={shop.id} />
              <input type="hidden" name="shopSlug" value={shop.slug} />
              <input type="hidden" name="type" value="WANT_TO_TRY" />
              <button type="submit" className="rounded border border-stone-300 px-3 py-2 text-sm hover:bg-stone-50">
                Toggle Want-To-Try
              </button>
            </form>
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <h2 className="text-lg font-semibold text-stone-900">Ranking Transparency</h2>
          <div className="mt-3 grid gap-2 text-sm">
            <div className="flex items-center justify-between border-b border-stone-100 pb-1"><span>Editorial score</span><span>{shop.editorial_score.toFixed(2)}</span></div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-1"><span>Popularity score</span><span>{shop.popularity_score.toFixed(2)}</span></div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-1"><span>Recency score</span><span>{shop.recency_score.toFixed(2)}</span></div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-1"><span>Source confidence</span><span>{(shop.source_confidence * 100).toFixed(0)}%</span></div>
          </div>

          {shop.ranking_breakdown && (
            <pre className="mt-3 overflow-x-auto rounded bg-stone-900 p-3 text-xs text-stone-100">
              {JSON.stringify(shop.ranking_breakdown, null, 2)}
            </pre>
          )}
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <h2 className="text-lg font-semibold text-stone-900">Write or Update Your Review</h2>
          {!user ? (
            <p className="mt-2 text-sm text-stone-600">
              <Link href="/login" className="underline">Log in</Link> to post a review.
            </p>
          ) : (
            <form action={submitReviewAction} className="mt-3 space-y-2">
              <input type="hidden" name="shopId" value={shop.id} />
              <input type="hidden" name="shopSlug" value={shop.slug} />
              <input type="hidden" name="citySlug" value={shop.city_slug} />
              <select name="rating" defaultValue={String(myReview?.rating ?? 5)} className="w-full rounded border border-stone-300 px-3 py-2 text-sm">
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Great</option>
                <option value="3">3 - Good</option>
                <option value="2">2 - Fair</option>
                <option value="1">1 - Poor</option>
              </select>
              <input name="title" defaultValue={myReview?.title ?? ""} placeholder="Review title" className="w-full rounded border border-stone-300 px-3 py-2 text-sm" />
              <textarea name="body" defaultValue={myReview?.body ?? ""} placeholder="Tell others what stood out" rows={4} className="w-full rounded border border-stone-300 px-3 py-2 text-sm" />
              <input name="visitDate" type="date" defaultValue={myReview?.visit_date ? myReview.visit_date.slice(0, 10) : ""} className="w-full rounded border border-stone-300 px-3 py-2 text-sm" />
              <button type="submit" className="rounded bg-amber-700 px-3 py-2 text-sm font-medium text-white hover:bg-amber-800">
                Save Review
              </button>
            </form>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-stone-900">Community Reviews</h2>
        <div className="mt-3 space-y-3">
          {shop.reviews.map((review) => (
            <article key={review.id} className="rounded border border-stone-200 p-3">
              <div className="flex items-center justify-between gap-2 text-sm">
                <p className="font-semibold text-stone-900">{review.title}</p>
                <span className="rounded bg-stone-100 px-2 py-0.5 text-xs">{review.rating}/5</span>
              </div>
              <p className="mt-1 text-xs text-stone-600">By {review.user_name} � {new Date(review.created_at).toLocaleDateString()}</p>
              <p className="mt-2 text-sm text-stone-700">{review.body}</p>
              <div className="mt-2 flex items-center gap-3 text-xs text-stone-600">
                <span>{review.helpful_count} helpful</span>
                {review.active_flags > 0 && <span className="text-rose-700">{review.active_flags} active flags</span>}
                {user && (
                  <form action={flagReviewAction}>
                    <input type="hidden" name="reviewId" value={review.id} />
                    <input type="hidden" name="reason" value="Suspicious or offensive content" />
                    <input type="hidden" name="shopSlug" value={shop.slug} />
                    <button type="submit" className="underline">
                      Report review
                    </button>
                  </form>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-stone-900">Nearby Related Shops</h2>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {shop.related.map((related) => (
            <Link key={related.id} href={`/shops/${related.slug}`} className="rounded border border-stone-200 p-3 hover:bg-stone-50">
              <p className="font-medium text-stone-900">{related.name}</p>
              <p className="text-xs text-stone-600">Score {related.overall_score.toFixed(1)} � {related.avg_rating.toFixed(2)} ({related.review_count})</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
