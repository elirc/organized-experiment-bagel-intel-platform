import { adminDismissDuplicateAction, adminMergeDuplicateAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { getAdminDuplicates } from "@/lib/data";

export default async function AdminDuplicatesPage() {
  await requireAdmin();
  const duplicates = getAdminDuplicates() as Array<{
    id: string;
    confidence_score: number;
    reason_summary: string;
    status: "OPEN" | "MERGED" | "DISMISSED";
    city_name: string;
    shop_a_name: string;
    shop_a_address: string;
    shop_a_reviews: number;
    shop_a_score: number;
    shop_b_name: string;
    shop_b_address: string;
    shop_b_reviews: number;
    shop_b_score: number;
  }>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">Duplicate Resolution Queue</h1>
      <div className="space-y-3">
        {duplicates.map((candidate) => (
          <article key={candidate.id} className="rounded-xl border border-stone-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-stone-700">
                <span className="font-medium text-stone-900">{candidate.city_name}</span> · Confidence {Number(candidate.confidence_score).toFixed(2)}
              </p>
              <span className={`rounded px-2 py-0.5 text-xs ${candidate.status === "OPEN" ? "bg-amber-100 text-amber-900" : "bg-stone-200 text-stone-700"}`}>
                {candidate.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-stone-600">Reason: {candidate.reason_summary}</p>

            <div className="mt-3 grid gap-2 md:grid-cols-2">
              <div className="rounded border border-stone-200 p-3 text-sm">
                <p className="font-semibold text-stone-900">A: {candidate.shop_a_name}</p>
                <p className="text-xs text-stone-600">{candidate.shop_a_address}</p>
                <p className="text-xs text-stone-600">Reviews {candidate.shop_a_reviews} · Score {Number(candidate.shop_a_score).toFixed(1)}</p>
              </div>
              <div className="rounded border border-stone-200 p-3 text-sm">
                <p className="font-semibold text-stone-900">B: {candidate.shop_b_name}</p>
                <p className="text-xs text-stone-600">{candidate.shop_b_address}</p>
                <p className="text-xs text-stone-600">Reviews {candidate.shop_b_reviews} · Score {Number(candidate.shop_b_score).toFixed(1)}</p>
              </div>
            </div>

            {candidate.status === "OPEN" && (
              <div className="mt-3 flex gap-2">
                <form action={adminMergeDuplicateAction}>
                  <input type="hidden" name="candidateId" value={candidate.id} />
                  <button type="submit" className="rounded bg-amber-700 px-3 py-1 text-xs font-medium text-white hover:bg-amber-800">
                    Merge
                  </button>
                </form>
                <form action={adminDismissDuplicateAction}>
                  <input type="hidden" name="candidateId" value={candidate.id} />
                  <button type="submit" className="rounded border border-stone-300 px-3 py-1 text-xs hover:bg-stone-50">
                    Dismiss
                  </button>
                </form>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

