import Link from "next/link";
import { signupAction } from "@/app/actions";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const errorMap: Record<string, string> = {
  "invalid-input": "Please check your inputs and try again.",
  "email-in-use": "That email is already registered.",
};

export default async function SignupPage({ searchParams }: Props) {
  const params = await searchParams;
  const errorKey = typeof params.error === "string" ? params.error : "";

  return (
    <div className="mx-auto max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-stone-900">Create account</h1>
      <p className="mt-1 text-sm text-stone-600">Sign up to review shops, save favorites, and report bad data.</p>

      {errorMap[errorKey] && <p className="mt-3 rounded bg-rose-50 px-3 py-2 text-sm text-rose-700">{errorMap[errorKey]}</p>}

      <form action={signupAction} className="mt-4 space-y-3">
        <input name="name" required placeholder="Your name" className="w-full rounded border border-stone-300 px-3 py-2 text-sm" />
        <input name="email" type="email" required placeholder="email@example.com" className="w-full rounded border border-stone-300 px-3 py-2 text-sm" />
        <input name="password" type="password" required minLength={8} placeholder="At least 8 characters" className="w-full rounded border border-stone-300 px-3 py-2 text-sm" />
        <button type="submit" className="w-full rounded bg-amber-700 px-3 py-2 text-sm font-medium text-white hover:bg-amber-800">
          Create account
        </button>
      </form>

      <p className="mt-4 text-sm text-stone-600">
        Already have an account? <Link href="/login" className="underline">Log in</Link>
      </p>
    </div>
  );
}

