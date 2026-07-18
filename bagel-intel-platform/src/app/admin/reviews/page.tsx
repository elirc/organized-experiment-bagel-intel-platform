import { adminModerateReviewAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { getAdminReviewQueue } from "@/lib/data";

export default async function AdminReviewsPage() {
  await requireAdmin();
  const reviews = getAdminReviewQueue() as Array<{
    id: string;
    title: string;
    body: string;
    rating: number;
    is_hidden: number;
    user_name: string;
    shop_name: string;
    city_name: string;
    active_flags: number;
  }>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">Review Moderation</h1>
      <div className="space-y-3">
        {reviews.map((review) => (
          <article key={review.id} className="rounded-xl border border-stone-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-stone-900">{review.title}</p>
                <p className="text-xs text-stone-600">{review.shop_name} · {review.city_name} · by {review.user_name}</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded bg-stone-100 px-2 py-1">{review.rating}/5</span>
                {review.active_flags > 0 && <span className="rounded bg-rose-100 px-2 py-1 text-rose-700">{review.active_flags} flags</span>}
                {review.is_hidden ? <span className="rounded bg-stone-200 px-2 py-1">Hidden</span> : null}
              </div>
            </div>

            <p className="mt-2 text-sm text-stone-700">{review.body}</p>

            <div className="mt-3 flex gap-2">
              <form action={adminModerateReviewAction}>
                <input type="hidden" name="reviewId" value={review.id} />
                <input type="hidden" name="hide" value={review.is_hidden ? "false" : "true"} />
                <button type="submit" className="rounded border border-stone-300 px-2 py-1 text-xs hover:bg-stone-50">
                  {review.is_hidden ? "Restore" : "Hide"}
                </button>
              </form>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

