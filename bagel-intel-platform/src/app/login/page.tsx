import Link from "next/link";
import { loginAction } from "@/app/actions";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const errorMap: Record<string, string> = {
  "invalid-input": "Please provide a valid email and password.",
  "invalid-credentials": "Email/password combination is incorrect.",
  "no-demo-admin": "Demo admin user is not available.",
};

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const errorKey = typeof params.error === "string" ? params.error : "";

  return (
    <div className="mx-auto max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-stone-900">Log in</h1>
      <p className="mt-1 text-sm text-stone-600">Demo password for seeded users: `Password123!`</p>

      {errorMap[errorKey] && <p className="mt-3 rounded bg-rose-50 px-3 py-2 text-sm text-rose-700">{errorMap[errorKey]}</p>}

      <form action={loginAction} className="mt-4 space-y-3">
        <input name="email" type="email" required placeholder="email@example.com" className="w-full rounded border border-stone-300 px-3 py-2 text-sm" />
        <input name="password" type="password" required placeholder="Password" className="w-full rounded border border-stone-300 px-3 py-2 text-sm" />
        <button type="submit" className="w-full rounded bg-amber-700 px-3 py-2 text-sm font-medium text-white hover:bg-amber-800">
          Log in
        </button>
      </form>

      <p className="mt-4 text-sm text-stone-600">
        Need an account? <Link href="/signup" className="underline">Create one</Link>
      </p>
    </div>
  );
}

