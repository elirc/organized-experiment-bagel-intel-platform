import { adminTriggerImportAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { getImportJobsWithErrors } from "@/lib/data";

export default async function AdminImportsPage() {
  await requireAdmin();
  const data = getImportJobsWithErrors() as {
    jobs: Array<{
      id: string;
      source_name: string;
      status: string;
      started_at: string;
      total_records: number;
      processed_records: number;
      failed_records: number;
    }>;
    failedRecords: Array<{
      job_id: string;
      status: string;
      error_message: string | null;
      raw_data_json: string;
    }>;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-stone-900">Import & Ingestion History</h1>
        <form action={adminTriggerImportAction}>
          <button type="submit" className="rounded bg-amber-700 px-3 py-2 text-sm font-medium text-white hover:bg-amber-800">
            Run mock import
          </button>
        </form>
      </div>

      <section className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-stone-600">
              <th className="px-3 py-2">Started</th>
              <th className="px-3 py-2">Source</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Processed</th>
              <th className="px-3 py-2">Failed</th>
            </tr>
          </thead>
          <tbody>
            {data.jobs.map((job) => (
              <tr key={job.id} className="border-b border-stone-100">
                <td className="px-3 py-2">{new Date(job.started_at).toLocaleString()}</td>
                <td className="px-3 py-2">{job.source_name}</td>
                <td className="px-3 py-2">{job.status}</td>
                <td className="px-3 py-2">{job.processed_records} / {job.total_records}</td>
                <td className="px-3 py-2">{job.failed_records}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-stone-900">Recent Failed Records</h2>
        {data.failedRecords.length === 0 ? (
          <p className="mt-2 text-sm text-stone-600">No failures recorded.</p>
        ) : (
          <div className="mt-3 space-y-2 text-xs">
            {data.failedRecords.map((record, idx) => (
              <pre key={`${record.job_id}-${idx}`} className="overflow-x-auto rounded bg-stone-900 p-3 text-stone-100">
                {JSON.stringify(record, null, 2)}
              </pre>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

